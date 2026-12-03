import Link from "next/link";
import { ABOUT_CONTENT, SITE_CONFIG } from "@/lib/content";
import MovementLine from "@/components/ui/MovementLine";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="grain relative flex flex-col justify-between overflow-hidden bg-forest-dark px-6 py-6 text-cream sm:px-10 lg:py-10">
        <MovementLine className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full opacity-40" />
        <div className="relative z-[2] flex items-center justify-between">
          <Link href="/" className="font-serif text-lg tracking-wide">
            {SITE_CONFIG.siteName}
            <span className="text-wood-light">.</span>
          </Link>
          <Link href="/" className="text-xs uppercase tracking-[0.2em] text-cream/60 hover:text-cream">
            ← Back to site
          </Link>
        </div>

        <figure className="relative z-[2] hidden max-w-md lg:block">
          <blockquote className="font-serif text-4xl italic leading-tight">
            &ldquo;{ABOUT_CONTENT.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 text-xs uppercase tracking-[0.25em] text-cream/50">
            — Robia Milliner
          </figcaption>
        </figure>

        <p className="relative z-[2] hidden text-xs text-cream/40 lg:block">
          Your course videos are private to you and unlock after payment.
        </p>
      </aside>

      {/* Form panel */}
      <main id="main" className="flex items-center justify-center bg-cream px-6 py-14 sm:px-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
