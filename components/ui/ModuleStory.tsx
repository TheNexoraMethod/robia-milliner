"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** How much scrolling (in screen heights) each panel gets before the next one takes over. */
const STEP_VH = 70;

/**
 * Pinned scroll story: the block stays still on screen while the visitor
 * scrolls, and each panel takes its turn in the same spot. The numbers on
 * the left show where you are, and jump to a panel when clicked.
 */
export default function ModuleStory({ panels, markers }: { panels: ReactNode[]; markers: string[] }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = panels.length;

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = outer.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return; // hidden (phone layout) or too short to pin
      const progress = Math.min(Math.max(-rect.top / travel, 0), 0.9999);
      setActive(Math.floor(progress * count));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  const goTo = (i: number) => {
    const outer = outerRef.current;
    if (!outer) return;
    const top = outer.getBoundingClientRect().top + window.scrollY;
    const travel = outer.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / count) * travel, behavior: "smooth" });
  };

  return (
    <div ref={outerRef} style={{ height: `${count * STEP_VH + 100}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen items-center pt-20">
        <div className="grid w-full grid-cols-12 items-center gap-10">
          {/* Where you are */}
          <nav aria-label="Course modules" className="col-span-2">
            <ol className="relative space-y-5 border-l border-cream/15">
              {markers.map((marker, i) => (
                <li key={marker}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === active ? "step" : undefined}
                    className={`-ml-px flex items-center gap-4 border-l-2 py-1 pl-5 font-serif text-lg italic transition-colors duration-500 ${
                      i === active
                        ? "border-wood-light text-cream"
                        : "border-transparent text-cream/35 hover:text-cream/70"
                    }`}
                  >
                    {marker}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {/* The panels, stacked in one spot */}
          <div className="col-span-6 grid">
            {panels.map((panel, i) => (
              <div
                key={i}
                inert={i !== active}
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  i === active ? "translate-y-0 opacity-100" : i < active ? "-translate-y-8 opacity-0" : "translate-y-8 opacity-0"
                }`}
              >
                {panel}
              </div>
            ))}
          </div>

          {/* Big quiet number */}
          <div className="relative col-span-4 grid h-[18rem] items-center" aria-hidden="true">
            {markers.map((marker, i) => (
              <span
                key={marker}
                className={`col-start-1 row-start-1 text-center font-serif text-[13rem] italic leading-none text-cream/[0.07] transition-opacity duration-700 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              >
                {marker}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
