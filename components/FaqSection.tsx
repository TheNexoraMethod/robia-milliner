"use client";

import { useId, useState } from "react";
import { FAQ_CONTENT, PHOTO_QUOTES, SITE_CONFIG } from "@/lib/content";
import PhotoQuote from "@/components/ui/PhotoQuote";
import AccentHeading from "@/components/ui/AccentHeading";

function FaqItem({
  question,
  answer,
  index,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();

  return (
    <div className="border-b border-forest/15">
      <h3>
        <button
          className="group flex w-full items-start gap-5 py-7 text-left"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
        >
          <span className="pt-1.5 font-sans text-xs text-wood">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span
            className={`flex-1 font-serif text-xl leading-snug transition-colors sm:text-2xl ${
              open ? "italic text-wood" : "text-forest group-hover:text-forest-light"
            }`}
          >
            {question}
          </span>
          <span
            className={`mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
              open ? "rotate-45 border-wood bg-wood text-cream" : "border-forest/25 text-forest"
            }`}
            aria-hidden="true"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 1v10M1 6h10" />
            </svg>
          </span>
        </button>
      </h3>

      {/* grid-rows trick gives a smooth height animation without measuring */}
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        className={`grid transition-[grid-template-rows] duration-500 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-8 pl-10 pr-12 text-lg leading-relaxed text-stone">{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-cream-dark py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div>
            <p className="eyebrow mb-6 text-wood">{FAQ_CONTENT.eyebrow}</p>
            <h2 className="mb-8 font-serif text-5xl leading-[1.05] text-forest sm:text-6xl">
              <AccentHeading text={FAQ_CONTENT.heading} />
            </h2>
            <p className="mb-8 max-w-sm leading-relaxed text-stone">
              {FAQ_CONTENT.intro}
            </p>
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="btn-ghost-dark">
              {FAQ_CONTENT.contactButton}
            </a>

            <PhotoQuote item={PHOTO_QUOTES.faq} cardSide="left" className="mt-14 max-w-md" />
          </div>
        </div>

        <div className="border-t border-forest/15 lg:col-span-8">
          {FAQ_CONTENT.items.map((item, i) => (
            <FaqItem
              key={item.question}
              index={i}
              question={item.question}
              answer={item.answer}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
