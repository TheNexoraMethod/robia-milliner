"use client";

import { useActionState } from "react";
import { submitFeedback } from "@/app/dashboard/feedback/actions";
import { FormMessage, SubmitButton } from "@/components/auth/FormParts";

const RATING_LABELS = ["", "Not for me", "Okay", "Good", "Really good", "Loved it"];

export default function FeedbackForm() {
  const [state, action] = useActionState(submitFeedback, null);

  if (state?.success) {
    return (
      <div className="rounded-[2rem] bg-forest p-8 text-center text-cream sm:p-12">
        <p className="font-serif text-3xl">Thank you ✦</p>
        <p className="mt-3 text-cream/70">{state.success}</p>
      </div>
    );
  }

  const v = state?.values ?? {};

  return (
    <form action={action} className="space-y-8 rounded-[2rem] border border-forest/15 bg-cream p-6 sm:p-10">
      <FormMessage error={state?.error} />

      <fieldset>
        <legend className="mb-4 text-[0.7rem] uppercase tracking-[0.22em] text-forest">
          How was the course for you?
        </legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={n}
                defaultChecked={v.rating === String(n)}
                required
                className="peer sr-only"
              />
              <span className="flex flex-col items-center rounded-2xl border border-forest/20 px-4 py-3 text-forest transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-cream peer-focus-visible:ring-2 peer-focus-visible:ring-wood">
                <span className="font-serif text-2xl">{n}</span>
                <span className="text-[0.65rem] uppercase tracking-[0.12em] opacity-70">{RATING_LABELS[n]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <TextBox name="moved_you" label="What moved you?" defaultValue={v.moved_you} />
      <TextBox name="could_be_better" label="What could be better?" defaultValue={v.could_be_better} />

      <label className="flex items-start gap-3">
        <input type="checkbox" name="can_share" className="mt-1 h-4 w-4 accent-forest" />
        <span className="text-sm text-forest">
          Robia can share this as a testimonial
          <span className="block text-xs text-stone">Only your first name would be shown.</span>
        </span>
      </label>

      <div className="max-w-xs">
        <SubmitButton pendingText="Sending…">Send feedback</SubmitButton>
      </div>
    </form>
  );
}

function TextBox({ name, label, defaultValue }: { name: string; label: string; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] uppercase tracking-[0.22em] text-forest">
        {label} <span className="normal-case tracking-normal text-stone">(optional)</span>
      </span>
      <textarea
        name={name}
        rows={4}
        maxLength={2000}
        defaultValue={defaultValue}
        className="block w-full rounded-2xl border border-forest/20 bg-cream px-5 py-4 text-base text-forest placeholder:text-stone/50 focus:border-wood focus:outline-none focus:ring-2 focus:ring-wood/20"
      />
    </label>
  );
}
