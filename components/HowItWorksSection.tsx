import { HOW_IT_WORKS_CONTENT } from "@/lib/content";

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-cream py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-xl mb-16 lg:mb-20">
          <p className="text-wood text-xs tracking-[0.25em] uppercase font-sans mb-6">
            The seasonal sequence
          </p>
          <h2 className="font-serif text-forest text-4xl sm:text-5xl mb-6 leading-tight">
            {HOW_IT_WORKS_CONTENT.heading}
          </h2>
          <p className="text-stone text-lg leading-relaxed">
            {HOW_IT_WORKS_CONTENT.subheading}
          </p>
        </div>

        {/* Steps */}
        <div className="max-w-2xl">
          <ol aria-label="How the programme works">
            {HOW_IT_WORKS_CONTENT.steps.map((step, index) => {
              const isLast = index === HOW_IT_WORKS_CONTENT.steps.length - 1;
              return (
                <li key={step.number} className="flex gap-8 pb-12 last:pb-0 relative">
                  {/* Connecting line */}
                  {!isLast && (
                    <div
                      className="absolute left-5 top-10 bottom-0 w-px bg-forest/20"
                      aria-hidden="true"
                    />
                  )}

                  {/* Step badge */}
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-forest flex items-center justify-center z-10"
                    aria-hidden="true"
                  >
                    <span className="text-cream text-sm font-serif">
                      {step.number}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="pt-1.5">
                    <h3 className="font-serif text-forest text-xl mb-2">
                      {step.title}
                    </h3>
                    <p className="text-stone leading-relaxed">{step.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
