"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/(auth)/actions";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function Button({ children, variant }: { children: ReactNode; variant: "primary" | "ghost" | "danger" }) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "bg-forest text-cream hover:bg-forest-light",
    ghost: "border border-forest/25 text-forest hover:border-forest hover:bg-forest/5",
    danger: "border border-wood/40 text-wood-dark hover:bg-wood hover:text-cream",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] transition-colors disabled:opacity-60 ${styles}`}
    >
      {pending ? "…" : children}
    </button>
  );
}

/**
 * A one-button form that calls a server action with hidden fields,
 * optionally asks "are you sure?", and shows the result inline.
 */
export default function ActionForm({
  action,
  fields,
  label,
  confirm,
  variant = "ghost",
  className = "",
}: {
  action: Action;
  fields: Record<string, string>;
  label: ReactNode;
  confirm?: string;
  variant?: "primary" | "ghost" | "danger";
  className?: string;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form
      action={formAction}
      className={`inline-flex flex-col items-start gap-1.5 ${className}`}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button variant={variant}>{label}</Button>
      {state?.error && <span role="alert" className="text-xs text-wood-dark">{state.error}</span>}
      {state?.success && <span role="status" className="text-xs text-forest">{state.success}</span>}
    </form>
  );
}
