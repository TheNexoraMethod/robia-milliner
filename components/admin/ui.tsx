import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const controlClass =
  "block w-full rounded-xl border border-forest/20 bg-cream px-4 py-3 text-sm text-forest placeholder:text-stone/50 focus:border-wood focus:outline-none focus:ring-2 focus:ring-wood/20";

function Label({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.68rem] uppercase tracking-[0.2em] text-forest">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

export function Input({ label, hint, ...props }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Label label={label} hint={hint}>
      <input {...props} className={controlClass} />
    </Label>
  );
}

export function Select({
  label,
  hint,
  options,
  ...props
}: {
  label: string;
  hint?: string;
  options: { value: string; label: string }[];
} & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Label label={label} hint={hint}>
      <select {...props} className={controlClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Label>
  );
}

export function Textarea({ label, hint, ...props }: { label: string; hint?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Label label={label} hint={hint}>
      <textarea rows={3} {...props} className={controlClass} />
    </Label>
  );
}

export function Checkbox({ label, hint, ...props }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" {...props} className="mt-0.5 h-4 w-4 rounded border-forest/30 accent-forest" />
      <span className="text-sm text-forest">
        {label}
        {hint && <span className="mt-0.5 block text-xs text-stone">{hint}</span>}
      </span>
    </label>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-forest/10 bg-white/60 p-6 sm:p-8 ${className}`}>
      {(title || action) && (
        <div className="mb-6 flex items-center justify-between gap-4">
          {title && <h2 className="font-serif text-2xl text-forest">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-4 text-wood">{eyebrow}</p>}
        <h1 className="font-serif text-4xl leading-tight text-forest sm:text-5xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}

const BADGE_STYLES: Record<string, string> = {
  paid: "bg-forest text-cream",
  open: "bg-forest text-cream",
  pending: "bg-cream-darker text-forest",
  draft: "bg-cream-darker text-forest",
  closed: "bg-wood text-cream",
  refunded: "bg-wood/15 text-wood-dark",
  cancelled: "bg-wood/15 text-wood-dark",
  archived: "bg-stone/15 text-stone",
  published: "bg-forest/10 text-forest",
  hidden: "bg-stone/15 text-stone",
};

export function Badge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.15em] ${BADGE_STYLES[status] ?? "bg-cream-darker text-forest"}`}>
      {label ?? status}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-cream-dark px-5 py-6 text-sm text-stone">{children}</p>;
}

export function formatPence(pence: number | null | undefined, currency = "gbp") {
  if (pence == null) return "—";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(pence / 100);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}
