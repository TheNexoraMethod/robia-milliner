import { FOOTER_CONTENT, PROGRAMME_CONFIG, SITE_CONFIG } from "@/lib/content";
import AccentHeading from "@/components/ui/AccentHeading";

export default function PageFooter() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="grain relative overflow-hidden bg-forest-dark text-cream">
      <div className="relative z-[2] mx-auto max-w-7xl px-5 pt-24 sm:px-8 lg:pt-32">
        {/* Closing CTA */}
        <div className="mb-20 flex flex-col gap-10 border-b border-cream/10 pb-20 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-2xl font-serif text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            <AccentHeading text={FOOTER_CONTENT.ctaHeading} accentClassName="text-wood-light" />
          </h2>
          <a href="/#pricing" className="btn-primary self-start lg:self-auto">
            {FOOTER_CONTENT.ctaButton}
            {PROGRAMME_CONFIG.priceLabel && ` — ${PROGRAMME_CONFIG.priceLabel}`}
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="grid gap-12 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="max-w-sm leading-relaxed text-cream/55">{FOOTER_CONTENT.note}</p>
          </div>

          <div>
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.25em] text-cream/40">Contact</p>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="text-cream/80 underline-offset-4 transition-colors hover:text-cream hover:underline"
            >
              {SITE_CONFIG.contactEmail}
            </a>
          </div>

          <div>
            <p className="mb-4 text-[0.7rem] uppercase tracking-[0.25em] text-cream/40">Follow along</p>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream/80 underline-offset-4 transition-colors hover:text-cream hover:underline"
            >
              {SITE_CONFIG.instagramHandle}
            </a>
            <p className="mt-1 text-xs text-cream/30">Instagram</p>
          </div>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="relative z-[2] select-none overflow-hidden" aria-hidden="true">
        <p className="translate-y-[18%] whitespace-nowrap text-center font-serif text-[17vw] italic leading-none text-cream/[0.06]">
          {SITE_CONFIG.siteName}
        </p>
      </div>

      <div className="relative z-[2] border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-cream/35 sm:flex-row sm:justify-between sm:px-8">
          <p>
            &copy; {year} {FOOTER_CONTENT.copyrightName}. All rights reserved · {FOOTER_CONTENT.credit}
          </p>
          <a href="/#top" className="transition-colors hover:text-cream">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
