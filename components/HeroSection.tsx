import { HERO_CONTENT } from "@/lib/content";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative bg-forest-dark min-h-[92vh] flex items-center"
      aria-label="Introduction"
    >
      {/* Depth gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-forest-dark via-forest to-forest-light/80 pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle texture overlay */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #FAF7F0 0, #FAF7F0 1px, transparent 0, transparent 50%)",
          backgroundSize: "12px 12px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="max-w-3xl">
          <p className="text-wood-light text-xs tracking-[0.25em] uppercase mb-8 font-sans">
            {HERO_CONTENT.eyebrow}
          </p>

          <h1 className="font-serif text-cream text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[1.05] mb-8 whitespace-pre-line text-balance">
            {HERO_CONTENT.headline}
          </h1>

          <p className="text-cream/70 text-lg sm:text-xl leading-relaxed mb-12 max-w-lg">
            {HERO_CONTENT.subheading}
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#pricing"
              className="inline-block bg-wood text-cream text-sm font-sans font-medium tracking-widest uppercase px-8 py-4 hover:bg-wood-light transition-colors text-center"
            >
              {HERO_CONTENT.primaryCta}
            </a>
            <a
              href="#programme"
              className="inline-block border border-cream/40 text-cream text-sm font-sans font-medium tracking-widest uppercase px-8 py-4 hover:bg-cream/10 hover:border-cream/60 transition-colors text-center"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40"
        aria-hidden="true"
      >
        <div className="w-px h-12 bg-cream/60" />
      </div>
    </section>
  );
}
