import { PRIVATE_SESSIONS, PRIVATE_SESSIONS_CONTENT } from "@/lib/content";
import { startSessionCheckout } from "@/app/(auth)/checkout/actions";
import { SubmitButton } from "@/components/auth/FormParts";

/** The three private-session options, each with its own "Buy" button. */
export default function PackageCards({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {PRIVATE_SESSIONS.packages.map((pkg, i) => {
        const featured = i === 1;
        return (
          <article
            key={pkg.id}
            className={`relative flex flex-col rounded-[1.75rem] p-7 sm:p-8 ${
              featured
                ? "bg-forest text-cream md:-translate-y-3"
                : dark
                  ? "bg-cream text-forest"
                  : "border border-forest/15 bg-cream text-forest"
            }`}
          >
            {pkg.badge && (
              <span className="absolute -top-3 right-6 rounded-full bg-wood px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-cream">
                {pkg.badge}
              </span>
            )}
            <p className={`eyebrow mb-4 ${featured ? "text-wood-light" : "text-wood"}`}>{pkg.unit}</p>
            <h3 className="mb-2 font-serif text-2xl">{pkg.name}</h3>
            <p className="mb-5 font-serif text-5xl">{pkg.priceLabel}</p>
            <p className={`mb-8 flex-1 text-sm leading-relaxed ${featured ? "text-cream/75" : "text-stone"}`}>
              {pkg.description}
            </p>
            <form action={startSessionCheckout}>
              <input type="hidden" name="package" value={pkg.id} />
              {featured ? (
                <button
                  type="submit"
                  className="btn w-full bg-cream text-forest hover:bg-cream-dark"
                >
                  {PRIVATE_SESSIONS_CONTENT.buyButton} — {pkg.priceLabel}
                </button>
              ) : (
                <SubmitButton pendingText="Opening checkout…">
                  {PRIVATE_SESSIONS_CONTENT.buyButton} — {pkg.priceLabel}
                </SubmitButton>
              )}
            </form>
          </article>
        );
      })}
    </div>
  );
}
