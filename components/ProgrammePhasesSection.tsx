import { PHASES_CONTENT } from "@/lib/content";
import { formatPrice, type CourseModule } from "@/lib/modules";
import { startCheckout } from "@/app/(auth)/checkout/actions";
import { SubmitButton } from "@/components/auth/FormParts";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";
import ModuleStory from "@/components/ui/ModuleStory";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Inside the Course": Robia's description, then the modules.
 * Desktop: a pinned scroll story (each module takes its turn in one spot).
 * Phones: a simple list that fades in as you scroll.
 */
export default function ProgrammePhasesSection({ modules }: { modules: CourseModule[] }) {
  const addon = PHASES_CONTENT.addon;

  const panels = [
    ...modules.map((m, i) => (
      <article key={m.id}>
        <p className="eyebrow mb-5 text-wood-light">
          {PHASES_CONTENT.moduleLabel} {i + 1}
        </p>
        <h3 className="mb-5 font-serif text-4xl leading-tight text-cream lg:text-5xl">{m.name}</h3>
        {m.description && (
          <p className="mb-8 max-w-lg whitespace-pre-line text-lg leading-relaxed text-cream/65">{m.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <p className="font-serif text-4xl italic text-cream">{formatPrice(m.price_pence, m.currency)}</p>
          <form action={startCheckout} className="w-full sm:w-60">
            <input type="hidden" name="season_id" value={m.id} />
            <SubmitButton pendingText="Opening checkout…" variant="wood">
              {PHASES_CONTENT.buyButton} <span aria-hidden="true">→</span>
            </SubmitButton>
          </form>
        </div>
      </article>
    )),
    // Optional extra: private sessions (not part of the course)
    <article key="addon">
      <p className="eyebrow mb-5 text-wood-light">{addon.label}</p>
      <h3 className="mb-5 font-serif text-4xl leading-tight text-cream lg:text-5xl">{addon.title}</h3>
      <p className="mb-5 max-w-lg text-lg leading-relaxed text-cream/65">{addon.description}</p>
      <p className="mb-8 text-sm leading-relaxed text-cream/50">{addon.bullets.join(" · ")}</p>
      <a href="#private-sessions" className="btn-ghost-light">
        {addon.cta} <span aria-hidden="true">→</span>
      </a>
    </article>,
  ];
  const markers = [...modules.map((_, i) => pad(i + 1)), "1:1"];

  return (
    <section id="programme" className="grain relative bg-forest-dark pt-24 text-cream lg:pt-36">
      <div className="relative z-[2] mx-auto max-w-7xl px-5 sm:px-8">
        {/* Intro */}
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-6 text-wood-light">{PHASES_CONTENT.eyebrow}</p>
            <h2 className="font-serif text-5xl leading-[1.05] text-cream sm:text-6xl">
              <AccentHeading text={PHASES_CONTENT.heading} accentClassName="text-wood-light" />
            </h2>
          </div>
          <div className="max-w-xl space-y-4 text-lg leading-relaxed text-cream/65 text-pretty lg:col-span-6 lg:col-start-7 lg:pt-14">
            {PHASES_CONTENT.intro.map((paragraph, i) => (
              <p key={i} className={i === 0 ? "text-cream/90" : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        {modules.length === 0 && (
          <p className="mx-auto mt-16 max-w-xl text-center text-cream/70">{PHASES_CONTENT.comingSoon}</p>
        )}

        {/* Phones: simple list */}
        <ol className="mt-16 space-y-14 pb-24 lg:hidden" aria-label="Course modules">
          {panels.map((panel, i) => (
            <Reveal as="li" key={i} className="flex gap-5 border-t border-cream/15 pt-8">
              <span className="font-serif text-xl italic text-wood-light" aria-hidden="true">
                {markers[i]}
              </span>
              <div className="min-w-0 flex-1">{panel}</div>
            </Reveal>
          ))}
        </ol>

        {/* Desktop: pinned scroll story */}
        <div className="hidden lg:block">
          <ModuleStory panels={panels} markers={markers} />
        </div>
      </div>
    </section>
  );
}
