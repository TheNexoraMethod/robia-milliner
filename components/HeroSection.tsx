import {
  HERO_CONTENT,
  IMAGES,
  MARQUEE_WORDS,
} from "@/lib/content";
import ArchPortrait from "@/components/ui/ArchPortrait";
import MovementLine from "@/components/ui/MovementLine";

function CourseBadge() {
  return (
    <div className="relative h-28 w-28 sm:h-32 sm:w-32">
      <svg viewBox="0 0 100 100" className="h-full w-full animate-spin-slow" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <circle cx="50" cy="50" r="49" fill="#7A5C3F" />
        <text fill="#FAF7F0" fontSize="8.2" letterSpacing="1.6" style={{ textTransform: "uppercase" }}>
          {/* textLength spreads any text evenly around the full circle. */}
          <textPath href="#badge-circle" textLength="236" lengthAdjust="spacing">
            {HERO_CONTENT.badgeText}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl text-cream" aria-hidden="true">
        ✦
      </span>
      <span className="sr-only">{HERO_CONTENT.badgeText}</span>
    </div>
  );
}

function Marquee() {
  const words = [...MARQUEE_WORDS, ...MARQUEE_WORDS];
  return (
    <div className="relative overflow-hidden border-y border-cream/10 bg-wood py-5" aria-hidden="true">
      <div className="flex w-max animate-marquee">
        {words.map((word, i) => (
          <span key={i} className="flex items-center font-serif text-2xl text-cream sm:text-3xl">
            <span className={i % 2 ? "italic text-cream/70" : ""}>{word}</span>
            <span className="mx-8 text-base text-cream/40">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <>
      <section
        id="top"
        aria-label="Introduction"
        className="grain relative overflow-hidden bg-forest-dark pt-28 sm:pt-32"
      >
        {/* Soft light pools */}
        <div
          className="pointer-events-none absolute -left-40 top-20 h-[36rem] w-[36rem] rounded-full bg-forest-lighter/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-wood/20 blur-3xl"
          aria-hidden="true"
        />

        <MovementLine className="pointer-events-none absolute inset-x-0 top-1/3 h-[60%] w-full opacity-50" />

        <div className="relative z-[2] mx-auto grid max-w-7xl items-end gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-24">
          {/* Copy */}
          <div className="lg:col-span-7 lg:pb-10">
            <p className="eyebrow mb-8 text-wood-light">{HERO_CONTENT.eyebrow}</p>

            <h1 className="mb-8 font-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.95] tracking-tight text-cream">
              {HERO_CONTENT.headlineLines.map((line) => (
                <span
                  key={line.text}
                  className={`block ${line.italic ? "italic text-wood-light sm:pl-[8%]" : ""}`}
                >
                  {line.text.split("-").map((part, j) => (
                    <span key={j}>
                      {j > 0 && <span className="text-white">-</span>}
                      {part}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p className="mb-10 max-w-xl text-lg leading-relaxed text-cream/70 text-pretty">
              {HERO_CONTENT.subheading}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#pricing" className="btn-primary">
                {HERO_CONTENT.primaryCta}
                <span aria-hidden="true">→</span>
              </a>
              <a href="#programme" className="btn-ghost-light">
                {HERO_CONTENT.secondaryCta}
              </a>
            </div>
          </div>

          {/* Portrait + badge */}
          <div className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
            <div className="relative ml-auto w-[85%] lg:w-full">
              {/* Offset outline arch for depth */}
              <div
                className="absolute -left-4 -top-4 h-full w-full rounded-arch border border-wood-light/40"
                aria-hidden="true"
              />
              <ArchPortrait
                src={IMAGES.hero}
                alt={IMAGES.heroAlt}
                priority
                className="aspect-[3/4] w-full"
              />
            </div>
            <div className="absolute -left-2 bottom-10 sm:left-0 lg:-left-12">
              <CourseBadge />
            </div>
          </div>
        </div>
      </section>
      <Marquee />
    </>
  );
}
