import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import AccentHeading from "@/components/ui/AccentHeading";
import FeedbackForm from "@/components/dashboard/FeedbackForm";

export const metadata: Metadata = { title: "Feedback — Robia Milliner" };

export default async function FeedbackPage() {
  await requireUser("/dashboard/feedback");

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <header>
        <p className="eyebrow mb-5 text-wood">Your feedback</p>
        <h1 className="mb-4 font-serif text-4xl leading-tight text-forest sm:text-5xl">
          <AccentHeading text="Share your experience" />
        </h1>
        <p className="leading-relaxed text-stone">
          How did the course feel in your body? Your words help Robia shape every new season of videos.
        </p>
      </header>
      <FeedbackForm />
    </div>
  );
}
