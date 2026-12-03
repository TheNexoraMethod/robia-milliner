"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/FormParts";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-forest px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-forest-light disabled:opacity-60"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

/** Wraps any fields (passed as children) in a server-action form with feedback. */
export default function EditForm({
  action,
  children,
  submitLabel = "Save",
  resetOnSuccess = false,
  className = "space-y-5",
}: {
  action: Action;
  children: ReactNode;
  submitLabel?: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.success) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={ref} action={formAction} className={className}>
      <FormMessage error={state?.error} success={state?.success} />
      {children}
      <Save label={submitLabel} />
    </form>
  );
}
