import { PRICING_CONTENT, SITE_CONFIG } from "@/lib/content";

export default function PricingSection() {
  return (
    <section id="pricing" className="bg-forest-dark py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-16">
          <p className="text-wood-light text-xs tracking-[0.25em] uppercase font-sans mb-6">
            Join the current season
          </p>
          <h2 className="font-serif text-cream text-4xl sm:text-5xl mb-4 leading-tight">
            {PRICING_CONTENT.heading}
          </h2>
          <p className="text-cream/60 text-lg">
            {PRICING_CONTENT.subheading}
          </p>
        </div>

        {/* Pricing card */}
        <div className="max-w-md mx-auto">
          <div className="bg-cream p-10 sm:p-12">
            {/* Card header */}
            <h3 className="font-serif text-forest text-xl leading-snug mb-8">
              {PRICING_CONTENT.card.title}
            </h3>

            {/* Price */}
            <div className="mb-2">
              <span className="font-serif text-forest text-6xl leading-none">
                {PRICING_CONTENT.card.price}
              </span>
            </div>
            <p className="text-stone text-sm mb-10">
              {PRICING_CONTENT.card.period}
            </p>

            {/* Includes list */}
            <ul className="space-y-4 mb-10" aria-label="What's included">
              {PRICING_CONTENT.card.includes.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-stone text-sm">
                  <svg
                    className="w-4 h-4 text-forest mt-0.5 flex-shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Cohort cap notice */}
            <div className="border-t border-cream-darker pt-8 mb-10">
              <p className="text-forest text-sm font-sans font-medium text-center tracking-wide">
                {PRICING_CONTENT.card.cap}
              </p>
            </div>

            {/* CTA */}
            <a
              href={SITE_CONFIG.paymentUrl}
              className="block w-full bg-forest text-cream text-sm font-sans font-medium tracking-widest uppercase px-6 py-4 hover:bg-forest-light transition-colors text-center"
            >
              {PRICING_CONTENT.card.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
