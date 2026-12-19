import { COURSE_BUNDLE, PHOTO_QUOTES, PRICING_CONTENT } from "@/lib/content";
import PhotoQuote from "@/components/ui/PhotoQuote";
import { formatPrice, type CourseModule } from "@/lib/modules";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";
import { startBundleCheckout, startCheckout } from "@/app/(auth)/checkout/actions";
import { SubmitButton } from "@/components/auth/FormParts";

const Tick = () => (
  <svg className="mt-1 h-4 w-4 flex-shrink-0 text-wood" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
  </svg>
);

export default function PricingSection({ modules }: { modules: CourseModule[] }) {
  const card = PRICING_CONTENT.card;
  const separately = modules.reduce((sum, m) => sum + m.price_pence, 0);
  const saving = separately - COURSE_BUNDLE.pricePence;

  return (
    <section id="pricing" className="grain relative overflow-hidden bg-forest-dark py-24 lg:py-36">
      <div className="relative z-[2] mx-auto grid max-w-7xl items-start gap-16 px-5 sm:px-8 lg:grid-cols-12">
        {/* Intro copy */}
        <Reveal className="lg:col-span-5 lg:pt-10">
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

          <PhotoQuote
            item={PHOTO_QUOTES.pricing}
            onDark
            className="mt-16 hidden max-w-sm lg:block"
          />
        </Reveal>

        <div className="space-y-10 lg:col-span-6 lg:col-start-7">
          {/* Ticket: the bundle */}
          <Reveal delay={150}>
            <div className="mx-auto max-w-md -rotate-1 transition-transform duration-500 hover:rotate-0 lg:max-w-none">
              <div className="rounded-t-[1.75rem] bg-cream p-8 sm:p-10">
                <div className="mb-8 flex items-start justify-between gap-4">
                  <div>
                    {card.eyebrow && <p className="eyebrow mb-3 text-wood">{card.eyebrow}</p>}
                    <h3 className="font-serif text-2xl leading-snug text-forest">{card.title}</h3>
                  </div>
                  <span className="flex-shrink-0 rounded-full border border-forest/20 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-forest">
                    {card.tag}
                  </span>
                </div>

                <div className="mb-8 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <span className="font-serif text-7xl leading-none text-forest sm:text-8xl">{card.price}</span>
                  <span className="pb-2 text-sm text-stone">{card.period}</span>
                  {saving > 0 && (
                    <span className="mb-2 rounded-full bg-wood px-3 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-cream">
                      Save {formatPrice(saving)}
                    </span>
                  )}
                </div>

                <ul className="space-y-4" aria-label="What's included">
                  {modules.map((m) => (
                    <li key={m.id} className="flex items-start gap-3 text-stone">
                      <Tick />
                      {m.name}
                    </li>
                  ))}
                  {card.extras.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-forest">
                      <Tick />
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
                <p className="mb-6 text-sm leading-relaxed text-stone">{card.note}</p>
                <form action={startBundleCheckout}>
                  <SubmitButton pendingText="Opening secure checkout…">
                    {card.cta} — {card.price}
                    <span aria-hidden="true">→</span>
                  </SubmitButton>
                </form>
              </div>
            </div>
          </Reveal>

          {/* Single modules */}
          {modules.length > 0 && (
            <Reveal delay={200}>
              <h3 className="eyebrow mb-4 text-wood-light">{card.singlesHeading}</h3>
              <ul className="divide-y divide-cream/10 border-y border-cream/10">
                {modules.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-4 py-4 text-cream">
                    <span className="font-serif text-lg">{m.name}</span>
                    <form action={startCheckout} className="flex flex-shrink-0 items-center gap-4">
                      <input type="hidden" name="season_id" value={m.id} />
                      <span className="text-cream/70">{formatPrice(m.price_pence, m.currency)}</span>
                      <button
                        type="submit"
                        className="rounded-full border border-cream/30 px-4 py-2 text-xs uppercase tracking-[0.18em] text-cream transition-colors hover:border-cream hover:bg-cream/10"
                      >
                        Unlock
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
