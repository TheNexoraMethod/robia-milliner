import { PHASES_CONTENT } from "@/lib/content";

export default function ProgrammePhasesSection() {
  return (
    <section id="programme" className="bg-cream-dark py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-2xl mb-16 lg:mb-20">
          <p className="text-wood text-xs tracking-[0.25em] uppercase font-sans mb-6">
            Programme structure
          </p>
          <h2 className="font-serif text-forest text-4xl sm:text-5xl mb-6 leading-tight">
            {PHASES_CONTENT.heading}
          </h2>
          <p className="text-stone text-lg leading-relaxed">
            {PHASES_CONTENT.subheading}
          </p>
        </div>

        {/* Phase cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {PHASES_CONTENT.phases.map((phase) => (
            <article
              key={phase.number}
              className="bg-cream border-t-4 border-forest p-8 lg:p-10 flex flex-col relative overflow-hidden"
            >
              {/* Decorative number watermark */}
              <span
                className="absolute -top-3 -right-1 font-serif text-[9rem] leading-none text-forest/5 select-none pointer-events-none"
                aria-hidden="true"
              >
                {phase.number}
              </span>

              <div className="relative z-10 flex flex-col flex-1">
                <p className="text-wood text-xs tracking-[0.2em] uppercase font-sans mb-4">
                  {phase.label}
                </p>
                <h3 className="font-serif text-forest text-2xl lg:text-3xl mb-5 leading-snug">
                  {phase.title}
                </h3>
                <p className="text-stone text-base leading-relaxed mb-8">
                  {phase.description}
                </p>
                <ul className="mt-auto space-y-3">
                  {phase.bullets.map((bullet, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-stone"
                    >
                      <span
                        className="text-wood mt-px flex-shrink-0 font-sans"
                        aria-hidden="true"
                      >
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
