import Image from "next/image";
import { HOW_IT_WORKS_CONTENT, IMAGES, PHOTO_QUOTES } from "@/lib/content";
import PhotoQuote from "@/components/ui/PhotoQuote";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";

export default function HowItWorksSection() {
  const steps = HOW_IT_WORKS_CONTENT.steps;

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-cream py-24 lg:py-36">
      {IMAGES.howItWorks && (
        <div className="absolute inset-0" aria-hidden="true">
          <Image src={IMAGES.howItWorks} alt="" fill sizes="100vw" className="object-cover" />
          {/* Cream wash keeps the text readable and the colours on-brand. */}
          <div className="absolute inset-0 bg-cream/[0.88]" />
        </div>
      )}
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-16 grid gap-6 lg:mb-24 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 text-wood">{HOW_IT_WORKS_CONTENT.eyebrow}</p>
            <h2 className="font-serif text-5xl leading-[1.05] text-forest sm:text-6xl">
              <AccentHeading text={HOW_IT_WORKS_CONTENT.heading} />
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-stone text-pretty lg:col-span-5">
            {HOW_IT_WORKS_CONTENT.subheading}
          </p>
        </Reveal>

        <ol
          aria-label="How the programme works"
          className="relative grid gap-0 lg:grid-cols-5 lg:gap-6"
        >
          {/* Horizontal rule behind the badges — desktop */}
          <div
            className="absolute left-0 right-0 top-7 hidden h-px bg-[image:repeating-linear-gradient(90deg,#7A5C3F_0_6px,transparent_6px_14px)] opacity-50 lg:block"
            aria-hidden="true"
          />

          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.number}
              delay={i * 90}
              className="relative flex gap-6 pb-12 last:pb-0 lg:flex-col lg:gap-8 lg:pb-0"
            >
              {/* Vertical connector — mobile */}
              {i < steps.length - 1 && (
                <div
                  className="absolute bottom-0 left-7 top-14 w-px bg-forest/15 lg:hidden"
                  aria-hidden="true"
                />
              )}

              <div
                className={`relative z-10 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full font-serif text-xl ${
                  i === steps.length - 1
                    ? "bg-wood text-cream"
                    : "border border-forest/20 bg-cream text-forest"
                }`}
                aria-hidden="true"
              >
                {step.number}
              </div>

              <div className="pt-2 lg:pt-0">
                <h3 className="mb-3 font-serif text-2xl leading-tight text-forest">
                  {step.title}
                </h3>
                <p className="leading-relaxed text-stone">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <PhotoQuote
          item={PHOTO_QUOTES.howItWorks}
          className="mx-auto mt-20 w-full max-w-md lg:mr-0 lg:mt-28 lg:max-w-lg"
        />
      </div>
    </section>
  );
}
