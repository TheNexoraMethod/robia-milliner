import { PHASES_CONTENT } from "@/lib/content";
import { formatPrice, type CourseModule } from "@/lib/modules";
import { startCheckout } from "@/app/(auth)/checkout/actions";
import { SubmitButton } from "@/components/auth/FormParts";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";
import MovementPath from "@/components/ui/MovementPath";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One stop on the path: a round marker on the line, with the content beside
 * it. Phones: marker on the left, content to its right. Desktop: marker in
 * the middle, content alternating left and right.
 */
function Stop({ index, marker, dashed = false, children }: {
  index: number;
  marker: string;
  dashed?: boolean;
  children: React.ReactNode;
}) {
  const onLeft = index % 2 === 0;
  return (
    <li className="grid grid-cols-[3.5rem_1fr] items-center gap-x-5 lg:grid-cols-[1fr_4.5rem_1fr] lg:gap-x-12">
      <span
        data-path-dot
        aria-hidden="true"
        className={`relative z-[1] col-start-1 row-start-1 flex h-14 w-14 items-center justify-center self-start rounded-full bg-forest-dark font-serif text-lg italic text-cream/60 transition-colors duration-700 data-[reached]:border-wood-light data-[reached]:bg-wood-light data-[reached]:text-forest-dark lg:col-start-2 lg:h-[4.5rem] lg:w-[4.5rem] lg:self-center lg:text-2xl ${
          dashed ? "border-2 border-dashed border-cream/30" : "border border-cream/25"
        }`}
      >
        {marker}
      </span>
      <Reveal
        className={`col-start-2 row-start-1 ${
          onLeft ? "lg:col-start-1 lg:text-right" : "lg:col-start-3"
        }`}
      >
        {children}
      </Reveal>
    </li>
  );
}

/** "Inside the Course": Robia's description + the modules as stops along a movement path. */
export default function ProgrammePhasesSection({ modules }: { modules: CourseModule[] }) {
  const addon = PHASES_CONTENT.addon;

  return (
    <section id="programme" className="grain relative bg-forest-dark py-24 text-cream lg:py-36">
      <div className="relative z-[2] mx-auto max-w-7xl px-5 sm:px-8">
        {/* Intro */}
        <Reveal className="mb-20 grid gap-8 lg:mb-28 lg:grid-cols-12 lg:gap-12">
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
          <p className="mx-auto max-w-xl text-center text-cream/70">{PHASES_CONTENT.comingSoon}</p>
        )}

        {/* The path */}
        <MovementPath className="mx-auto max-w-5xl py-10">
          <ol className="space-y-20 lg:space-y-28" aria-label="Course modules">
            {modules.map((m, i) => (
              <Stop key={m.id} index={i} marker={pad(i + 1)}>
                <p className="eyebrow mb-4 text-wood-light">
                  {PHASES_CONTENT.moduleLabel} {i + 1}
                </p>
                <h3 className="mb-4 font-serif text-3xl leading-tight text-cream sm:text-4xl">{m.name}</h3>
                {m.description && (
                  <p className="mb-7 whitespace-pre-line text-lg leading-relaxed text-cream/65">{m.description}</p>
                )}
                <div
                  className={`flex flex-wrap items-center gap-x-6 gap-y-4 ${i % 2 === 0 ? "lg:justify-end" : ""}`}
                >
                  <p className="font-serif text-3xl italic text-cream">{formatPrice(m.price_pence, m.currency)}</p>
                  <form action={startCheckout} className="w-full sm:w-60">
                    <input type="hidden" name="season_id" value={m.id} />
                    <SubmitButton pendingText="Opening checkout…" variant="wood">
                      {PHASES_CONTENT.buyButton} <span aria-hidden="true">→</span>
                    </SubmitButton>
                  </form>
                </div>
              </Stop>
            ))}

            {/* Optional extra: private sessions (not part of the course) */}
            <Stop index={modules.length} marker="1:1" dashed>
              <p className="eyebrow mb-4 text-wood-light">{addon.label}</p>
              <h3 className="mb-4 font-serif text-3xl leading-tight text-cream sm:text-4xl">{addon.title}</h3>
              <p className="mb-5 text-lg leading-relaxed text-cream/65">{addon.description}</p>
              <p className="mb-7 text-sm leading-relaxed text-cream/50">{addon.bullets.join(" · ")}</p>
              <a href="#private-sessions" className="btn-ghost-light">
                {addon.cta} <span aria-hidden="true">→</span>
              </a>
            </Stop>
          </ol>
        </MovementPath>
      </div>
    </section>
  );
}
