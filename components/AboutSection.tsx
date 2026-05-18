import { ABOUT_CONTENT } from "@/lib/content";

export default function AboutSection() {
  return (
    <section id="about" className="bg-cream py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Portrait placeholder */}
          <div className="order-2 lg:order-1">
            <div
              className="aspect-[3/4] bg-gradient-to-b from-forest/15 to-forest-dark/25 border border-forest/15 flex items-end p-8 max-w-sm mx-auto lg:mx-0"
              role="img"
              aria-label={ABOUT_CONTENT.imageAlt}
            >
              <span className="text-forest/40 text-xs font-sans tracking-[0.2em] uppercase">
                {ABOUT_CONTENT.imageAlt}
              </span>
            </div>
          </div>

          {/* Bio text */}
          <div className="order-1 lg:order-2">
            <p className="text-wood text-xs tracking-[0.25em] uppercase font-sans mb-6">
              Choreographer
            </p>
            <h2 className="font-serif text-forest text-4xl sm:text-5xl mb-10 leading-tight">
              {ABOUT_CONTENT.heading}
            </h2>
            <div className="space-y-6">
              {ABOUT_CONTENT.bio.map((paragraph, i) => (
                <p key={i} className="text-stone text-lg leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
