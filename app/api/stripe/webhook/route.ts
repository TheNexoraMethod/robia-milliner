import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { countPaidPlaces, emailLoginLink, findOrCreateUser } from "@/lib/enrollments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe → our site. This is the ONLY place access is granted after payment.
 * The signature check proves the request really came from Stripe.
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
        if (session.payment_status === "paid") await grantAccess(session);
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
    // 500 tells Stripe to retry later.
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function grantAccess(session: Stripe.Checkout.Session) {
  const seasonId = session.metadata?.season_id;
  const email = session.customer_details?.email ?? session.customer_email;
  if (!seasonId || !email) throw new Error(`Session ${session.id} missing season or email`);

  const db = createAdminClient();

  // Already processed? (Stripe can deliver the same event more than once.)
  const { data: done } = await db
    .from("enrollments")
    .select("id")
    .eq("stripe_checkout_session_id", session.id)
    .eq("status", "paid")
    .maybeSingle();
  if (done) return;

  const fullName =
    session.customer_details?.individual_name ?? session.customer_details?.name ?? null;
  const { userId } = await findOrCreateUser(db, email, fullName);

  const { data: season } = await db.from("seasons").select("capacity").eq("id", seasonId).maybeSingle();
  const overCapacity = season ? (await countPaidPlaces(db, seasonId)) >= season.capacity : false;

  const paymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;

  const { error } = await db.from("enrollments").upsert(
    {
      user_id: userId,
      season_id: seasonId,
      status: "paid",
      source: "stripe",
      amount_pence: session.amount_total,
      currency: session.currency,
      stripe_checkout_session_id: session.id,
      stripe_payment_intent_id: paymentIntentId,
      stripe_customer_id: customerId,
      paid_at: new Date().toISOString(),
      // Two people paying for the last place at the same moment is rare;
      // they both get in, and Robia sees a flag on the client's page.
      admin_note: overCapacity ? "⚠ Paid when the season was already full — check capacity." : null,
    },
    { onConflict: "user_id,season_id" }
  );
  if (error) throw error;

  const mailError = await emailLoginLink(email);
  if (mailError) console.warn(`[stripe webhook] login email to client failed: ${mailError.message}`);

  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

async function markRefunded(charge: Stripe.Charge) {
  const paymentIntentId =
    typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntentId) return;

  const db = createAdminClient();
  const { error } = await db
    .from("enrollments")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent_id", paymentIntentId);
  if (error) throw error;

  revalidatePath("/");
  revalidatePath("/admin", "layout");
}
