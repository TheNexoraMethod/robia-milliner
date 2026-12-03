import { ABOUT_CONTENT, IMAGES, SITE_CONFIG } from "@/lib/content";
import ArchPortrait from "@/components/ui/ArchPortrait";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";

export default function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden bg-cream py-24 lg:py-36">
      {/* Oversized background word */}
      <span
        className="pointer-events-none absolute -right-8 top-10 select-none font-serif text-[22vw] italic leading-none text-forest/[0.04] lg:text-[16rem]"
        aria-hidden="true"
      >
        Robia
      </span>

      <div className="relative mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Portrait column */}
        <Reveal className="relative lg:col-span-5">
          <div className="relative mx-auto max-w-sm lg:mx-0">
            <ArchPortrait
              src={IMAGES.about}
              alt={ABOUT_CONTENT.imageAlt}
              tone="wood"
              className="aspect-[3/4] w-full"
            />
            {/* Quote card overlapping the portrait */}
            <figure className="relative -mt-20 ml-auto w-[88%] bg-forest p-7 text-cream shadow-[0_30px_60px_-30px_rgba(30,51,32,0.6)] sm:-mr-12 sm:p-8">
              <span className="absolute -top-6 left-6 font-serif text-7xl leading-none text-wood-light" aria-hidden="true">
                &ldquo;
              </span>
              <blockquote className="font-serif text-xl italic leading-snug">
                {ABOUT_CONTENT.quote}
              </blockquote>
              <figcaption className="mt-4 text-xs uppercase tracking-[0.25em] text-cream/50">
                — Robia Milliner
              </figcaption>
            </figure>
          </div>
        </Reveal>

        {/* Bio column */}
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-8">
          <Reveal>
            <p className="eyebrow mb-6 text-wood">{ABOUT_CONTENT.eyebrow}</p>
            <h2 className="mb-10 font-serif text-5xl leading-[1.05] text-forest sm:text-6xl">
              <AccentHeading text={ABOUT_CONTENT.heading} />
            </h2>
          </Reveal>

          <div className="space-y-6">
            {ABOUT_CONTENT.bio.map((paragraph, i) => (
              <Reveal key={i} delay={i * 100}>
                <p
                  className={`leading-relaxed text-pretty ${
                    i === 0
                      ? "text-xl text-forest first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-wood"
                      : "text-lg text-stone"
                  }`}
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={150}>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-wood underline-offset-4 hover:underline"
            >
              {ABOUT_CONTENT.instagramLabel} · {SITE_CONFIG.instagramHandle} ↗
            </a>
          </Reveal>

          <Reveal delay={200}>
            <dl className="mt-14 grid grid-cols-3 border-t border-forest/15 pt-8">
              {ABOUT_CONTENT.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col pr-4">
                  <dt className="order-2 mt-2 text-[0.7rem] uppercase leading-snug tracking-[0.18em] text-stone">
                    {stat.label}
                  </dt>
                  <dd className="order-1 font-serif text-4xl text-forest sm:text-5xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
