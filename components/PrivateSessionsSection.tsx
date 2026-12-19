import Link from "next/link";
import { PHOTO_QUOTES, PRIVATE_SESSIONS_CONTENT } from "@/lib/content";
import PhotoQuote from "@/components/ui/PhotoQuote";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";
import PackageCards from "@/components/sessions/PackageCards";

export default function PrivateSessionsSection() {
  const c = PRIVATE_SESSIONS_CONTENT;
  return (
    <section id="private-sessions" className="bg-cream py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 text-wood">{c.eyebrow}</p>
            <h2 className="mb-6 font-serif text-5xl leading-[1.05] text-forest sm:text-6xl">
              <AccentHeading text={c.heading} />
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-stone">{c.subheading}</p>
          </div>
          <ol className="space-y-3 lg:col-span-5">
            {c.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-4 text-forest">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-forest/20 font-serif">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={100}>
          <PackageCards />
        </Reveal>

        <div className="mt-20 grid items-center gap-12 lg:grid-cols-12">
          <PhotoQuote
            item={PHOTO_QUOTES.privateSessions}
            cardSide="right"
            className="mx-auto w-full max-w-md lg:col-span-5 lg:mx-0 lg:max-w-none"
          />
          <div className="text-center lg:col-span-6 lg:col-start-7 lg:text-left">
            <Link href="/private-sessions" className="btn-ghost-dark">
              {c.availabilityLink} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
