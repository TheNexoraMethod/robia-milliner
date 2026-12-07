"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/env";
import { countPaidPlaces } from "@/lib/enrollments";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { COURSE_BUNDLE, PRIVATE_SESSIONS } from "@/lib/content";

const CHECKOUT_TTL_SECONDS = 30 * 60;
const UUID_RE = /^[0-9a-f-]{36}$/i;

/** Module ids the signed-in user already has a paid place in. */
async function ownedModuleIds(userId: string) {
  const { data } = await createAdminClient()
    .from("enrollments")
    .select("season_id")
    .eq("user_id", userId)
    .eq("status", "paid");
  return new Set((data ?? []).map((r) => r.season_id as string));
}

/**
 * "Unlock this module" → Stripe Checkout for ONE module.
 * Only the module id comes from the browser; the price comes from the database.
 */
export async function startCheckout(formData: FormData) {
  if (!isStripeConfigured()) redirect("/checkout/unavailable?reason=setup");

  const seasonId = String(formData.get("season_id") ?? "");
  if (!UUID_RE.test(seasonId)) redirect("/checkout/unavailable?reason=closed");

  const db = createAdminClient();
  const { data: module } = await db
    .from("seasons")
    .select("id, name, theme, price_pence, currency, capacity")
    .eq("id", seasonId)
    .eq("status", "open")
    .maybeSingle();

  if (!module) redirect("/checkout/unavailable?reason=closed");
  if (module.capacity != null && (await countPaidPlaces(db, module.id)) >= module.capacity) {
    redirect("/checkout/unavailable?reason=full");
  }

  // Already have it? Don't let them pay twice.
  const user = await getCurrentUser();
  if (user && (await ownedModuleIds(user.id)).has(module.id)) redirect("/dashboard");

  const site = getSiteUrl();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: module.currency,
          unit_amount: module.price_pence,
          product_data: {
            name: `${COURSE_BUNDLE.courseName}: ${module.name}`,
            description: module.theme ?? "Online movement course module with Robia Milliner",
          },
        },
      },
    ],
    name_collection: { individual: { enabled: true } },
    customer_email: user?.email,
    customer_creation: "always",
    client_reference_id: user?.id,
    metadata: { type: "course", season_id: module.id },
    payment_intent_data: { metadata: { type: "course", season_id: module.id } },
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
    success_url: `${site}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/#programme`,
  });

  if (!session.url) redirect("/checkout/unavailable?reason=error");
  redirect(session.url);
}

/**
 * "Unlock all four" → Stripe Checkout for the bundle: every open module plus a
 * 20-minute consultation credit. The price comes from COURSE_BUNDLE (server-side).
 */
export async function startBundleCheckout() {
  if (!isStripeConfigured()) redirect("/checkout/unavailable?reason=setup");

  const { data: modules } = await createAdminClient()
    .from("seasons")
    .select("id")
    .eq("status", "open");
  if (!modules?.length) redirect("/checkout/unavailable?reason=closed");

  const user = await getCurrentUser();
  if (user) {
    const owned = await ownedModuleIds(user.id);
    if (modules.every((m) => owned.has(m.id))) redirect("/dashboard");
  }

  const site = getSiteUrl();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: COURSE_BUNDLE.currency,
          unit_amount: COURSE_BUNDLE.pricePence,
          product_data: {
            name: `${COURSE_BUNDLE.courseName}: ${COURSE_BUNDLE.name}`,
            description: `All ${modules.length} modules + a ${COURSE_BUNDLE.consultationMinutes}-minute 1:1 consultation with Robia Milliner`,
          },
        },
      },
    ],
    name_collection: { individual: { enabled: true } },
    customer_email: user?.email,
    customer_creation: "always",
    client_reference_id: user?.id,
    metadata: { type: "bundle" },
    payment_intent_data: { metadata: { type: "bundle" } },
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
    success_url: `${site}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/#pricing`,
  });

  if (!session.url) redirect("/checkout/unavailable?reason=error");
  redirect(session.url);
}

/**
 * Buy a private-session package (consultation / single / bundle).
 * Only the package id comes from the browser; the price comes from lib/content.ts.
 */
export async function startSessionCheckout(formData: FormData) {
  if (!isStripeConfigured()) redirect("/checkout/unavailable?reason=setup");

  const pkg = PRIVATE_SESSIONS.packages.find((p) => p.id === formData.get("package"));
  if (!pkg) redirect("/checkout/unavailable?reason=error");

  const user = await getCurrentUser();
  const site = getSiteUrl();

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PRIVATE_SESSIONS.currency,
          unit_amount: pkg.priceCents,
          product_data: {
            name: `Private ${pkg.name} with Robia Milliner`,
            description: `${pkg.unit} · online`,
          },
        },
      },
    ],
    name_collection: { individual: { enabled: true } },
    customer_email: user?.email,
    customer_creation: "always",
    client_reference_id: user?.id,
    metadata: { type: "sessions", package: pkg.id },
    payment_intent_data: { metadata: { type: "sessions", package: pkg.id } },
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
    success_url: `${site}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/private-sessions`,
  });

  if (!session.url) redirect("/checkout/unavailable?reason=error");
  redirect(session.url);
}
