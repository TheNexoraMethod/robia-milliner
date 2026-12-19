"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/**
 * One panel at a time, with numbers along the top and Previous / Next below.
 * Also responds to arrow keys (on the numbers) and to swiping on phones.
 */
export default function ModuleSwitcher({ panels, markers }: { panels: ReactNode[]; markers: string[] }) {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const id = useId();
  const count = panels.length;

  const go = (i: number, focusTab = false) => {
    const next = Math.min(Math.max(i, 0), count - 1);
    setActive(next);
    if (focusTab) tabsRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  const onTabKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(active + 1, true);
    else if (e.key === "ArrowLeft") go(active - 1, true);
    else if (e.key === "Home") go(0, true);
    else if (e.key === "End") go(count - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      {/* Numbers */}
      <div
        ref={tabsRef}
        role="tablist"
        aria-label="Course modules"
        onKeyDown={onTabKey}
        className="mb-10 flex flex-wrap gap-x-8 gap-y-3 border-b border-cream/15 lg:mb-14"
      >
        {markers.map((marker, i) => (
          <button
            key={marker}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => go(i)}
            className={`-mb-px border-b-2 pb-4 font-serif text-xl italic transition-colors duration-300 ${
              i === active ? "border-wood-light text-cream" : "border-transparent text-cream/40 hover:text-cream/75"
            }`}
          >
            {marker}
          </button>
        ))}
      </div>

      {/* Panels, stacked in one spot so the height never jumps */}
      <div
        className="grid"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {panels.map((panel, i) => (
          <div
            key={i}
            role="tabpanel"
            id={`${id}-panel-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            inert={i !== active}
            className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              i === active ? "translate-x-0 opacity-100" : i < active ? "-translate-x-6 opacity-0" : "translate-x-6 opacity-0"
            }`}
          >
            {panel}
          </div>
        ))}
      </div>

      {/* Previous / Next */}
      <div className="mt-12 flex items-center justify-between gap-4 border-t border-cream/15 pt-6">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          className="text-xs uppercase tracking-[0.2em] text-cream/70 transition-colors hover:text-cream disabled:invisible"
        >
          <span aria-hidden="true">←</span> Previous
        </button>
        <p className="text-xs tracking-[0.2em] text-cream/40" aria-live="polite">
          {active + 1} / {count}
        </p>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === count - 1}
          className="text-xs uppercase tracking-[0.2em] text-cream/70 transition-colors hover:text-cream disabled:invisible"
        >
          Next <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
