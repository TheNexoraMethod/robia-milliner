"use client";

import { useState } from "react";
import { FAQ_CONTENT } from "@/lib/content";

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-cream-darker last:border-0">
      <button
        className="w-full flex items-center justify-between py-6 text-left group"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="font-serif text-forest text-lg group-hover:text-forest-light transition-colors pr-8 leading-snug">
          {question}
        </span>
        <span
          className="flex-shrink-0 text-forest transition-transform duration-300 ease-in-out"
          style={{ transform: open ? "rotate(45deg)" : "rotate(0deg)" }}
          aria-hidden="true"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="pb-6">
          <p className="text-stone leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}

export default function FaqSection() {
  return (
    <section id="faq" className="bg-cream-dark py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-xl mb-16">
          <p className="text-wood text-xs tracking-[0.25em] uppercase font-sans mb-6">
            Questions
          </p>
          <h2 className="font-serif text-forest text-4xl sm:text-5xl leading-tight">
            {FAQ_CONTENT.heading}
          </h2>
        </div>

        {/* Accordion */}
        <div className="max-w-2xl">
          {FAQ_CONTENT.items.map((item, i) => (
            <FaqItem key={i} question={item.question} answer={item.answer} />
          ))}
        </div>
      </div>
    </section>
  );
}
