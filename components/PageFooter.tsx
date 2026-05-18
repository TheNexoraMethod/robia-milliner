import { FOOTER_CONTENT, SITE_CONFIG } from "@/lib/content";

export default function PageFooter() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="bg-forest-dark text-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        {/* Main footer columns */}
        <div className="grid md:grid-cols-3 gap-12 mb-16">
          {/* Brand */}
          <div>
            <p className="font-serif text-cream text-2xl mb-4">
              {SITE_CONFIG.siteName}
            </p>
            <p className="text-cream/50 text-sm leading-relaxed max-w-xs">
              A seasonal three-phase dance programme for serious movers.
            </p>
          </div>

          {/* Contact */}
          <div>
            <p className="text-cream/40 text-xs tracking-[0.2em] uppercase font-sans mb-5">
              Contact
            </p>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="text-cream/70 hover:text-cream transition-colors text-sm"
            >
              {SITE_CONFIG.contactEmail}
            </a>
          </div>

          {/* Social */}
          <div>
            <p className="text-cream/40 text-xs tracking-[0.2em] uppercase font-sans mb-5">
              Follow along
            </p>
            <a
              href={SITE_CONFIG.instagramUrl}
              className="text-cream/70 hover:text-cream transition-colors text-sm"
              target="_blank"
              rel="noopener noreferrer"
            >
              {SITE_CONFIG.instagramHandle}
            </a>
            <p className="text-cream/30 text-xs mt-1">Instagram</p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-cream/10 pt-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <p className="text-cream/35 text-sm leading-relaxed max-w-lg">
            {FOOTER_CONTENT.note}
          </p>
          <p className="text-cream/25 text-sm flex-shrink-0">
            &copy; {year} {FOOTER_CONTENT.copyrightName}
          </p>
        </div>
      </div>
    </footer>
  );
}
