import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { countPaidPlaces, emailLoginLink, findOrCreateUser } from "@/lib/enrollments";
import { getPackage } from "@/lib/sessions";
import { notifyAdmin } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe → our site. This is the ONLY place access/credits are granted after
 * payment. The signature check proves the request really came from Stripe.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  const body = await request.text(); // raw body, required for the signature check
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status !== "paid") break;
        if (session.metadata?.type === "sessions") await grantSessionCredits(session);
        else if (session.metadata?.type === "bundle") await grantBundle(session);
        else if (session.metadata?.season_id) await grantCourseAccess(session);
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        if (charge.refunded) await markRefunded(charge); // full refunds only
        break;
      }
    }
  } catch (err) {
    console.error(`[stripe webhook] ${event.type} failed:`, err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 }); // Stripe retries
  }

  return NextResponse.json({ received: true });
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function buyerDetails(session: Stripe.Checkout.Session) {
  const email = session.customer_details?.email ?? session.customer_email;
  if (!email) throw new Error(`Session ${session.id} has no email`);
  const fullName =
    session.customer_details?.individual_name ?? session.customer_details?.name ?? null;
  return { email, fullName };
}

function idOf(value: string | { id: string } | null | undefined) {
  return typeof value === "string" ? value : value?.id ?? null;
}

function money(cents: number | null, currency: string | null) {
  if (cents == null || !currency) return "";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

// ─── Course purchase ────────────────────────────────────────────────────────

async function grantCourseAccess(session: Stripe.Checkout.Session) {
  const seasonId = session.metadata!.season_id!;
  const db = createAdminClient();

  const { data: done } = await db
    .from("enrollments")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .eq("status", "paid")
    .maybeSingle();
  if (done) return; // Stripe can deliver the same event twice

  const { email, fullName } = buyerDetails(session);
  const { userId } = await findOrCreateUser(db, email, fullName);

  const { data: course } = await db.from("seasons").select("name, capacity").eq("id", seasonId).maybeSingle();
  const overCapacity =
    course?.capacity != null ? (await countPaidPlaces(db, seasonId)) >= course.capacity : false;

  const { error } = await db.from("enrollments").upsert(
    {
      user_id: userId,
      season_id: seasonId,
      status: "paid",
      source: "stripe",
      amount_pence: session.amount_total,
      currency: session.currency,
      stripe_checkout_session_id: session.id,
      stripe_payment_intent_id: idOf(session.payment_intent),
      stripe_customer_id: idOf(session.customer),
      paid_at: new Date().toISOString(),
      admin_note: overCapacity ? "⚠ Paid after the course limit was reached — check capacity." : null,
    },
    { onConflict: "user_id,season_id" }
  );
  if (error) throw error;

  const mailError = await emailLoginLink(email);
  if (mailError) console.warn(`[stripe webhook] login email failed: ${mailError.message}`);

  await notifyAdmin(`New student: ${fullName ?? email}`, [
    `${fullName ?? "Someone"} (${email}) just bought ${course?.name ?? "the course"}.`,
    `Paid: ${money(session.amount_total, session.currency)}`,
  ]);

  revalidatePath("/admin", "layout");
}

// ─── Bundle: all open modules + a 20-minute consultation ────────────────────

async function grantBundle(session: Stripe.Checkout.Session) {
  const db = createAdminClient();

  // The consultation credit is recorded last, so its presence means "all done".
  const { data: done } = await db
    .from("session_purchases")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .maybeSingle();
  if (done) return;

  const { email, fullName } = buyerDetails(session);
  const { userId } = await findOrCreateUser(db, email, fullName);

  const [{ data: modules, error: modulesError }, { data: owned }] = await Promise.all([
    db.from("seasons").select("id, name").eq("status", "open").order("position"),
    db.from("enrollments").select("season_id").eq("user_id", userId).eq("status", "paid"),
  ]);
  if (modulesError) throw modulesError;
  const ownedIds = new Set((owned ?? []).map((r) => r.season_id as string));
  const toGrant = (modules ?? []).filter((m) => !ownedIds.has(m.id));

  // Split the payment across the modules for the admin's records.
  const total = session.amount_total ?? 0;
  const share = toGrant.length ? Math.floor(total / toGrant.length) : 0;
  const now = new Date().toISOString();

  if (toGrant.length) {
    const { error } = await db.from("enrollments").upsert(
      toGrant.map((m, i) => ({
        user_id: userId,
        season_id: m.id,
        status: "paid",
        source: "stripe",
        amount_pence: i === 0 ? total - share * (toGrant.length - 1) : share,
        currency: session.currency,
        stripe_checkout_session_id: session.id,
        stripe_payment_intent_id: idOf(session.payment_intent),
        stripe_customer_id: idOf(session.customer),
        paid_at: now,
        admin_note: "Bought as part of the all-four bundle.",
      })),
      { onConflict: "user_id,season_id" }
    );
    if (error) throw error;
  }

  const { error: creditError } = await db.from("session_purchases").insert({
    user_id: userId,
    package: "course_bundle",
    credit_kind: "bundle_consultation",
    credits_total: 1,
    source: "stripe",
    amount_cents: 0, // included in the bundle price (recorded on the modules)
    currency: session.currency,
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: idOf(session.payment_intent),
  });
  if (creditError && creditError.code !== "23505") throw creditError;

  const mailError = await emailLoginLink(email);
  if (mailError) console.warn(`[stripe webhook] login email failed: ${mailError.message}`);

  await notifyAdmin(`New student (all four): ${fullName ?? email}`, [
    `${fullName ?? "Someone"} (${email}) just bought the all-four bundle.`,
    `Paid: ${money(session.amount_total, session.currency)}`,
    "They also have a 20-minute consultation to book from your availability.",
  ]);

  revalidatePath("/admin", "layout");
}

// ─── Private-session purchase ───────────────────────────────────────────────

async function grantSessionCredits(session: Stripe.Checkout.Session) {
  const pkg = getPackage(session.metadata?.package);
  if (!pkg) throw new Error(`Session ${session.id} has unknown package ${session.metadata?.package}`);

  const db = createAdminClient();
  const { data: done } = await db
    .from("session_purchases")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .maybeSingle();
  if (done) return;

  const { email, fullName } = buyerDetails(session);
  const { userId } = await findOrCreateUser(db, email, fullName);

  const { error } = await db.from("session_purchases").insert({
    user_id: userId,
    package: pkg.id,
    credit_kind: pkg.creditKind,
    credits_total: pkg.credits,
    source: "stripe",
    amount_cents: session.amount_total,
    currency: session.currency,
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: idOf(session.payment_intent),
  });
  if (error && error.code !== "23505") throw error; // 23505 = already recorded

  const mailError = await emailLoginLink(email);
  if (mailError) console.warn(`[stripe webhook] login email failed: ${mailError.message}`);

  await notifyAdmin(`New 1:1 purchase: ${pkg.name}`, [
    `${fullName ?? "Someone"} (${email}) bought: ${pkg.name} (${pkg.unit}).`,
    `Paid: ${money(session.amount_total, session.currency)}`,
    "They'll now pick a time from your availability.",
  ]);

  revalidatePath("/admin", "layout");
}

// ─── Refunds ────────────────────────────────────────────────────────────────

async function markRefunded(charge: Stripe.Charge) {
  const paymentIntentId = idOf(charge.payment_intent);
  if (!paymentIntentId) return;

  const db = createAdminClient();
  const [{ error: e1 }, { data: purchases, error: e2 }] = await Promise.all([
    db.from("enrollments").update({ status: "refunded" }).eq("stripe_payment_intent_id", paymentIntentId),
    db
      .from("session_purchases")
      .update({ status: "refunded" })
      .eq("stripe_payment_intent_id", paymentIntentId)
      .select("id"),
  ]);
  if (e1) throw e1;
  if (e2) throw e2;

  // Free up any upcoming slots booked with refunded credits.
  if (purchases?.length) {
    await db
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .in("purchase_id", purchases.map((p) => p.id))
      .eq("status", "booked");
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/private-sessions");
}
