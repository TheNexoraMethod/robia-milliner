import { PRICING_CONTENT, PROGRAMME_CONFIG, SITE_CONFIG } from "@/lib/content";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";
import { startCheckout } from "@/app/(auth)/checkout/actions";
import { SubmitButton } from "@/components/auth/FormParts";

type PricingSectionProps = {
  /** Live values from the open season in the database (fall back to content.ts). */
  placesTaken?: number;
  capacity?: number;
  seasonName?: string;
};

export default function PricingSection({
  placesTaken = 0,
  capacity = PROGRAMME_CONFIG.seasonalCap,
  seasonName = PROGRAMME_CONFIG.currentSeasonName,
}: PricingSectionProps) {
  const cap = capacity;
  const remaining = Math.max(cap - placesTaken, 0);

  return (
    <section id="pricing" className="grain relative overflow-hidden bg-forest-dark py-24 lg:py-36">
      <div className="relative z-[2] mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-12">
        {/* Intro copy */}
        <Reveal className="lg:col-span-5">
          <p className="eyebrow mb-6 text-wood-light">{PRICING_CONTENT.eyebrow}</p>
          <h2 className="mb-6 font-serif text-5xl leading-[1.05] text-cream sm:text-6xl">
            <AccentHeading text={PRICING_CONTENT.heading} accentClassName="text-wood-light" />
          </h2>
          <p className="mb-10 max-w-md text-lg leading-relaxed text-cream/65">
            {PRICING_CONTENT.subheading} {PRICING_CONTENT.intro}
          </p>

          <ul className="space-y-4 text-cream/80">
            {PRICING_CONTENT.highlights.map((item) => (
              <li key={item} className="flex items-center gap-4 text-sm uppercase tracking-[0.18em]">
                <span className="h-px w-6 bg-wood-light" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Ticket */}
        <Reveal delay={150} className="lg:col-span-6 lg:col-start-7">
          <div className="mx-auto max-w-md -rotate-1 transition-transform duration-500 hover:rotate-0 lg:max-w-none">
            {/* Main body */}
            <div className="rounded-t-[1.75rem] bg-cream p-8 sm:p-10">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow mb-3 text-wood">{PRICING_CONTENT.card.eyebrow}</p>
                  <h3 className="font-serif text-2xl leading-snug text-forest">
                    {PRICING_CONTENT.card.title}
                  </h3>
                </div>
                <span className="flex-shrink-0 rounded-full border border-forest/20 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-forest">
                  {seasonName}
                </span>
              </div>

              <div className="mb-8 flex items-end gap-3">
                <span className="font-serif text-7xl leading-none text-forest sm:text-8xl">
                  {PRICING_CONTENT.card.price}
                </span>
                <span className="pb-2 text-sm text-stone">{PRICING_CONTENT.card.period}</span>
              </div>

              <ul className="space-y-4" aria-label="What's included">
                {PRICING_CONTENT.card.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-stone">
                    <svg className="mt-1 h-4 w-4 flex-shrink-0 text-wood" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Perforation */}
            <div className="relative h-0 bg-cream" aria-hidden="true">
              <div className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-forest-dark" />
              <div className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-forest-dark" />
              <div className="absolute left-6 right-6 top-0 border-t-2 border-dashed border-cream-darker" />
            </div>

            {/* Stub */}
            <div className="rounded-b-[1.75rem] bg-cream-dark p-8 sm:p-10">
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-forest">{PRICING_CONTENT.card.cap}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-wood">
                  {remaining} left
                </p>
              </div>

              <div
                className="mb-8 grid grid-cols-10 gap-1.5"
                role="img"
                aria-label={`${remaining} of ${cap} places remaining`}
              >
                {Array.from({ length: cap }).map((_, i) => (
                  <span
                    key={i}
                    className={`aspect-square rounded-full ${
                      i < placesTaken ? "bg-forest" : "border border-forest/30"
                    }`}
                  />
                ))}
              </div>

              {remaining > 0 ? (
                <form action={startCheckout}>
                  <SubmitButton pendingText="Opening secure checkout…">
                    {PRICING_CONTENT.card.cta}
                    <span aria-hidden="true">→</span>
                  </SubmitButton>
                </form>
              ) : (
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`Waiting list — ${seasonName}`)}`}
                  className="btn-ghost-dark w-full"
                >
                  {PRICING_CONTENT.card.fullCta}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
