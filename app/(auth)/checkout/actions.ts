"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/env";
import { countPaidPlaces } from "@/lib/enrollments";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

/**
 * "Apply and pay" button → creates a Stripe Checkout page for the currently
 * open season and sends the visitor there. Price and capacity always come from
 * the database, never from the browser.
 */
export async function startCheckout() {
  if (!isStripeConfigured()) redirect("/checkout/unavailable?reason=setup");

  const db = createAdminClient();
  const { data: season } = await db
    .from("seasons")
    .select("id, name, theme, price_pence, currency, capacity")
    .eq("status", "open")
    .order("starts_on", { ascending: true, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  if (!season) redirect("/checkout/unavailable?reason=closed");
  if ((await countPaidPlaces(db, season.id)) >= season.capacity) {
    redirect("/checkout/unavailable?reason=full");
  }

  // If they're already logged in, pre-fill their email and stop double-buying.
  const user = await getCurrentUser();
  if (user) {
    const { data: already } = await db
      .from("enrollments")
      .select("status")
      .eq("user_id", user.id)
      .eq("season_id", season.id)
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
          currency: season.currency,
          unit_amount: season.price_pence,
          product_data: {
            name: `${season.name} — Seasonal Three-Phase Programme`,
            description: season.theme ?? "Two video phases + one live 1:1 session with Robia",
          },
        },
      },
    ],
    name_collection: { individual: { enabled: true } },
    customer_email: user?.email,
    customer_creation: "always",
    client_reference_id: user?.id,
    metadata: { season_id: season.id },
    payment_intent_data: { metadata: { season_id: season.id } },
    // Short-lived so an abandoned checkout doesn't hold the last place for long.
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    success_url: `${site}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/#pricing`,
  });

  if (!session.url) redirect("/checkout/unavailable?reason=error");
  redirect(session.url);
}
