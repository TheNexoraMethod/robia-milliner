import type { Metadata } from "next";
import Link from "next/link";
import AuthHeading from "@/components/auth/AuthHeading";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { SITE_CONFIG } from "@/lib/content";

export const metadata: Metadata = {
  title: "Payment received — Robia Milliner",
  robots: { index: false },
};

async function getPaidSession(id: string | undefined) {
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id) || !isStripeConfigured()) return null;
  try {
    const session = await getStripe().checkout.sessions.retrieve(id);
    return session.payment_status === "paid" ? session : null;
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  const session = await getPaidSession(session_id);
  const email = session?.customer_details?.email;
  const isSessions = session?.metadata?.type === "sessions";
  const isBundle = session?.metadata?.type === "bundle";

  if (!session) {
    return (
      <>
        <AuthHeading
          eyebrow="Checkout"
          title="Payment processing"
          intro="If your payment went through, you’ll receive an email with your login link in a few minutes."
        />
        <p className="text-sm text-stone">
          Any problems? Email{" "}
          <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-wood underline underline-offset-4">
            {SITE_CONFIG.contactEmail}
          </a>
          .
        </p>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        eyebrow="Payment received"
        title="You’re in. Welcome"
        intro={
          isSessions
            ? "Thank you — your private session is paid for and your receipt is on its way."
            : isBundle
              ? "Thank you — all four modules are unlocked, plus your 20-minute consultation with Robia to book. Your receipt is on its way."
              : "Thank you — your module is unlocked and your receipt is on its way."
        }
      />
      <div className="space-y-6 rounded-3xl bg-cream-dark p-7">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-forest text-cream" aria-hidden="true">✉</span>
          <p className="leading-relaxed text-forest">
            We’ve emailed a <strong>login link</strong> to{" "}
            <strong className="break-all">{email}</strong>.{" "}
            {isSessions
              ? "Click it, then choose “1:1s” to pick a time from Robia’s calendar."
              : "Click it to open your course area — no password needed."}
          </p>
        </div>
        <p className="text-sm text-stone">
          It can take a minute or two to arrive. Check your spam folder too.
        </p>
      </div>
      <p className="mt-8 text-center text-sm text-stone">
        No email after 5 minutes?{" "}
        <Link href="/login" className="text-wood underline underline-offset-4">
          Request a new login link
        </Link>
      </p>
    </>
  );
}
