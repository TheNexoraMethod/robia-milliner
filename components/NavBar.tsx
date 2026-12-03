"use client";

import { useEffect, useState } from "react";
import { NAV_CONTENT, SITE_CONFIG } from "@/lib/content";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Course", href: "/#programme" },
  { label: "Pricing", href: "/#pricing" },
  { label: "1:1 Sessions", href: "/private-sessions" },
  { label: "FAQ", href: "/#faq" },
];

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll + allow Escape to close while the mobile menu is open
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <nav
        aria-label="Main navigation"
        className={`mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-6 pr-2 transition-all duration-500 ${
          scrolled || menuOpen
            ? "bg-forest-dark/90 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.5)] backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <a
          href="/#top"
          className="relative z-10 font-serif text-lg tracking-wide text-cream"
          onClick={() => setMenuOpen(false)}
        >
          {SITE_CONFIG.siteName}
          <span className="text-wood-light">.</span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-4 py-2 text-sm text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="/login"
            className="hidden rounded-full px-4 py-2 text-sm text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream md:inline-block"
          >
            {NAV_CONTENT.loginLink}
          </a>
          <a
            href="/#pricing"
            className="hidden rounded-full bg-wood px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wood-light sm:inline-block"
          >
            {NAV_CONTENT.applyButton}
          </a>

          {/* Mobile toggle */}
          <button
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-cream transition-colors hover:bg-cream/10 lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${
                  menuOpen ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-all duration-300 ${
                  menuOpen ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile full-screen menu */}
      <div
        id="mobile-menu"
        className={`grain fixed inset-0 -z-10 flex flex-col justify-between bg-forest-dark px-6 pb-10 pt-28 transition-[opacity,visibility] duration-500 lg:hidden ${
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((link, i) => (
            <li
              key={link.href}
              className="transition-all duration-500"
              style={{
                transitionDelay: menuOpen ? `${120 + i * 60}ms` : "0ms",
                opacity: menuOpen ? 1 : 0,
                transform: menuOpen ? "none" : "translateY(16px)",
              }}
            >
              <a
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="group flex items-baseline gap-4 py-2 font-serif text-4xl text-cream sm:text-5xl"
              >
                <span className="font-sans text-xs text-wood-light">
                  0{i + 1}
                </span>
                <span className="transition-all group-hover:italic group-hover:text-wood-light">
                  {link.label}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="space-y-6">
          <a
            href="/#pricing"
            onClick={() => setMenuOpen(false)}
            className="btn-primary w-full"
          >
            {NAV_CONTENT.mobileApplyButton}
          </a>
          <a href="/login" className="btn-ghost-light w-full">
            {NAV_CONTENT.loginLink}
          </a>
          <div className="flex justify-between text-sm text-cream/50">
            <a href={`mailto:${SITE_CONFIG.contactEmail}`}>
              {SITE_CONFIG.contactEmail}
            </a>
            <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer">
              {SITE_CONFIG.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
