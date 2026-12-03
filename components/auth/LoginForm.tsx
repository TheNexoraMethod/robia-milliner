"use client";

import { useActionState } from "react";
import { sendLoginLink } from "@/app/(auth)/actions";
import { Field, FormMessage, SubmitButton } from "./FormParts";

export default function LoginForm({ notice }: { notice?: string }) {
  const [state, action] = useActionState(sendLoginLink, null);

  if (state?.success) {
    return (
      <div className="space-y-6 text-center">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest text-2xl text-cream"
          aria-hidden="true"
        >
          ✉
        </div>
        <FormMessage success={state.success} />
        <p className="text-sm text-stone">
          Sent to <strong className="text-forest">{state.values?.email}</strong>.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <FormMessage error={state?.error ?? notice} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email}
        hint="Use the email address you enrolled with. We’ll send you a one-time login link — no password needed."
      />
      <SubmitButton pendingText="Sending…">Email me a login link</SubmitButton>
    </form>
  );
}
