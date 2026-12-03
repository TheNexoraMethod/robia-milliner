"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/env";
import { countPaidPlaces } from "@/lib/enrollments";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { PRIVATE_SESSIONS } from "@/lib/content";

const CHECKOUT_TTL_SECONDS = 30 * 60;

/**
 * "Pay & join the course" → Stripe Checkout for the open course.
 * Price (and optional capacity) always come from the database.
 */
export async function startCheckout() {
  if (!isStripeConfigured()) redirect("/checkout/unavailable?reason=setup");

  const db = createAdminClient();
  const { data: course } = await db
    .from("seasons")
    .select("id, name, theme, price_pence, currency, capacity")
    .eq("status", "open")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!course) redirect("/checkout/unavailable?reason=closed");
  if (course.capacity != null && (await countPaidPlaces(db, course.id)) >= course.capacity) {
    redirect("/checkout/unavailable?reason=full");
  }

  // Already a student? Don't let them pay twice.
  const user = await getCurrentUser();
  if (user) {
    const { data: already } = await db
      .from("enrollments")
      .select("status")
      .eq("user_id", user.id)
      .eq("season_id", course.id)
      .eq("status", "paid")
      .maybeSingle();
    if (already) redirect("/dashboard");
  }

  const site = getSiteUrl();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: course.currency,
          unit_amount: course.price_pence,
          product_data: {
            name: course.name,
            description: course.theme ?? "Two pre-recorded video phases with Robia Milliner",
          },
        },
      },
    ],
    name_collection: { individual: { enabled: true } },
    customer_email: user?.email,
    customer_creation: "always",
    client_reference_id: user?.id,
    metadata: { type: "course", season_id: course.id },
    payment_intent_data: { metadata: { type: "course", season_id: course.id } },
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
