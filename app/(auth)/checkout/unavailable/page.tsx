import type { Metadata } from "next";
import Link from "next/link";
import AuthHeading from "@/components/auth/AuthHeading";
import { SITE_CONFIG } from "@/lib/content";

export const metadata: Metadata = { title: "Checkout — Robia Milliner", robots: { index: false } };

const MESSAGES: Record<string, { title: string; intro: string }> = {
  full: {
    title: "The course is full",
    intro: "All places have been taken. Join the waiting list and you’ll be the first to hear when places open up.",
  },
  closed: {
    title: "Enrolment is closed",
    intro: "The course isn’t open for sign-ups right now. Get in touch to hear when it reopens.",
  },
  setup: {
    title: "Payments coming soon",
    intro: "Online payment isn’t switched on yet. Please get in touch to book your place.",
  },
  error: {
    title: "Something went wrong",
    intro: "We couldn’t start the payment. Please try again in a moment.",
  },
};

export default async function CheckoutUnavailablePage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason = "error" } = await searchParams;
  const msg = MESSAGES[reason] ?? MESSAGES.error;

  return (
    <>
      <AuthHeading eyebrow="Checkout" title={msg.title} intro={msg.intro} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(reason === "full" ? "Waiting list" : "Booking a place")}`}
          className="btn-forest flex-1"
        >
          {reason === "full" ? "Join waiting list" : "Get in touch"}
        </a>
        <Link href="/" className="btn-ghost-dark flex-1">
          Back to site
        </Link>
      </div>
    </>
  );
}
