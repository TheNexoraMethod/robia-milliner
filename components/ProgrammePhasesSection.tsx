import { PHASES_CONTENT } from "@/lib/content";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";

const CARD_STYLES = [
  { card: "bg-cream text-forest", muted: "text-stone", accent: "text-wood", rule: "border-forest/15" },
  { card: "bg-cream-dark text-forest", muted: "text-stone", accent: "text-wood", rule: "border-forest/15" },
  { card: "bg-wood text-cream", muted: "text-cream/75", accent: "text-cream/60", rule: "border-cream/20" },
];

export default function ProgrammePhasesSection() {
  return (
    <section id="programme" className="grain relative bg-forest-dark py-24 lg:py-36">
      <div className="relative z-[2] mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Sticky intro */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="eyebrow mb-6 text-wood-light">{PHASES_CONTENT.eyebrow}</p>
              <h2 className="mb-6 font-serif text-5xl leading-[1.05] text-cream sm:text-6xl">
                <AccentHeading text={PHASES_CONTENT.heading} accentClassName="text-wood-light" />
              </h2>
              <div className="max-w-md space-y-4 text-lg leading-relaxed text-cream/65 text-pretty">
                {PHASES_CONTENT.intro.map((paragraph, i) => (
                  <p key={i} className={i === 0 ? "text-cream/90" : undefined}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            {/* Phase index — desktop only */}
            <ol className="mt-12 hidden space-y-3 lg:block">
              {PHASES_CONTENT.phases.map((p) => (
                <li key={p.number} className="flex items-center gap-4 text-sm text-cream/50">
                  <span className="font-serif text-wood-light">{p.number}</span>
                  <span className="h-px w-8 bg-cream/20" aria-hidden="true" />
                  {p.title}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Stacking cards */}
        <div className="space-y-6 lg:col-span-7 lg:space-y-10">
          {PHASES_CONTENT.phases.map((phase, i) => {
            const s = CARD_STYLES[i % CARD_STYLES.length];
            return (
              <article
                key={phase.number}
                className={`relative overflow-hidden rounded-[2rem] p-8 shadow-[0_-20px_50px_-30px_rgba(0,0,0,0.6)] sm:p-12 lg:sticky lg:top-[var(--stick)] ${s.card}`}
                style={{ "--stick": `${8 + i * 1.5}rem` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between gap-6">
                  <p className={`eyebrow ${s.accent}`}>{phase.label}</p>
                  <span className="font-serif text-7xl italic leading-none opacity-20 sm:text-8xl" aria-hidden="true">
                    {phase.number}
                  </span>
                </div>

                <h3 className="mb-5 mt-4 max-w-md font-serif text-3xl leading-tight sm:text-4xl">
                  {phase.title}
                </h3>
                {phase.description && (
                  <p className={`mb-8 max-w-lg text-lg leading-relaxed ${s.muted}`}>{phase.description}</p>
                )}

                {phase.bullets.length > 0 && (
                <ul className={`grid gap-x-8 gap-y-3 border-t pt-6 sm:grid-cols-2 ${s.rule}`}>
                  {phase.bullets.map((bullet) => (
                    <li key={bullet} className={`flex items-start gap-3 text-sm ${s.muted}`}>
                      <span className={`mt-[0.45rem] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-current ${s.accent}`} aria-hidden="true" />
                      {bullet}
                    </li>
                  ))}
                </ul>
                )}
              </article>
            );
          })}

          {/* Optional extra: private sessions (not part of the course) */}
          {(() => {
            const a = PHASES_CONTENT.addon;
            const i = PHASES_CONTENT.phases.length;
            return (
              <article
                className="relative overflow-hidden rounded-[2rem] border-2 border-dashed border-cream/25 bg-wood p-8 text-cream shadow-[0_-20px_50px_-30px_rgba(0,0,0,0.6)] sm:p-12 lg:sticky lg:top-[var(--stick)]"
                style={{ "--stick": `${8 + i * 1.5}rem` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between gap-6">
                  <p className="eyebrow text-cream/70">{a.label}</p>
                  <span className="font-serif text-7xl italic leading-none opacity-20 sm:text-8xl" aria-hidden="true">
                    1:1
                  </span>
                </div>
                <h3 className="mb-5 mt-4 max-w-md font-serif text-3xl leading-tight sm:text-4xl">{a.title}</h3>
                <p className="mb-8 max-w-lg text-lg leading-relaxed text-cream/80">{a.description}</p>
                <ul className="mb-8 grid gap-x-8 gap-y-3 border-t border-cream/20 pt-6 sm:grid-cols-2">
                  {a.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 text-sm text-cream/80">
                      <span className="mt-[0.45rem] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-current text-cream/60" aria-hidden="true" />
                      {bullet}
                    </li>
                  ))}
                </ul>
                <a href="#private-sessions" className="btn-ghost-light">
                  {a.cta} <span aria-hidden="true">→</span>
                </a>
              </article>
            );
          })()}
        </div>
      </div>
    </section>
  );
}
