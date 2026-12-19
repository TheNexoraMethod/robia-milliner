"use client";

import { useFormStatus } from "react-dom";
import type { InputHTMLAttributes } from "react";

export function Field({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] uppercase tracking-[0.22em] text-forest">
        {label}
      </span>
      <input
        {...input}
        className="block w-full rounded-2xl border border-forest/20 bg-cream px-5 py-4 text-base text-forest placeholder:text-stone/50 transition-colors focus:border-wood focus:outline-none focus:ring-2 focus:ring-wood/20"
      />
      {hint && <span className="mt-2 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

export function SubmitButton({
  children,
  pendingText = "Please wait…",
  variant = "forest",
}: {
  children: React.ReactNode;
  pendingText?: string;
  /** "wood" reads better on dark green backgrounds. */
  variant?: "forest" | "wood";
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`${variant === "wood" ? "btn-primary" : "btn-forest"} w-full disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-2xl px-5 py-4 text-sm leading-relaxed ${
        error ? "bg-wood/10 text-wood-dark" : "bg-forest/10 text-forest"
      }`}
    >
      {error ?? success}
    </p>
  );
}
