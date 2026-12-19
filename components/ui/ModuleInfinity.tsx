"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

// ─── The infinity line (a lemniscate), in a 1000 × 400 box ────────────────────
const W = 1000;
const H = 400;
const A = 460; // half the width of the sign

/** Points round the sign, starting at its far left and heading up into the left loop. */
function tracePoints(steps = 240) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = Math.PI + (i / steps) * 2 * Math.PI;
    const d = 1 + Math.sin(t) ** 2;
    pts.push({
      x: W / 2 + (A * Math.cos(t)) / d,
      y: H / 2 - (A * Math.sin(t) * Math.cos(t)) / d,
    });
  }
  return pts;
}

const POINTS = tracePoints();
const PATH =
  POINTS.map(
    (p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
  ).join(" ") + " Z";

/** `n` points spaced evenly along the line, avoiding the crossing in the middle. */
function stopsAlong(n: number) {
  const lengths = [0];
  for (let i = 1; i < POINTS.length; i++) {
    lengths.push(
      lengths[i - 1] +
        Math.hypot(
          POINTS[i].x - POINTS[i - 1].x,
          POINTS[i].y - POINTS[i - 1].y,
        ),
    );
  }
  const total = lengths[lengths.length - 1];
  return Array.from({ length: n }, (_, k) => {
    const target = ((k + 0.5) / n) * total;
    const i = lengths.findIndex((l) => l >= target);
    return POINTS[Math.max(i, 0)];
  });
}

/**
 * The course as an infinity sign: each module is a stop on the line, with
 * the optional extra (last panel) where the loops cross. Tap a stop, use
 * Previous / Next, arrow keys, or swipe the details to move around.
 */
export default function ModuleInfinity({
  panels,
  markers,
  labels,
  aside,
}: {
  panels: ReactNode[];
  markers: string[];
  labels: string[];
  /** Shown beside the details on wide screens, below them on phones. */
  aside?: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const [moving, setMoving] = useState(false);
  const stopsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const id = useId();
  const count = panels.length;

  // The travelling light is left out for visitors who prefer less motion.
  useEffect(
    () =>
      setMoving(!window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    [],
  );

  // Modules along the line; the last panel (the extra) sits at the crossing.
  const spots = [...stopsAlong(count - 1), { x: W / 2, y: H / 2 }];

  const go = (i: number, focusStop = false) => {
    const next = Math.min(Math.max(i, 0), count - 1);
    setActive(next);
    if (focusStop)
      stopsRef.current
        ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
        [next]?.focus();
  };

  const onStopKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") go(active + 1, true);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(active - 1, true);
    else if (e.key === "Home") go(0, true);
    else if (e.key === "End") go(count - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      {/* The sign */}
      <div className="relative mx-auto my-10 aspect-[5/2] w-full max-w-5xl sm:my-14">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={PATH}
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="3 8"
          />
          <path
            d={PATH}
            pathLength={1}
            className="infinity-line"
            stroke="#9A7355"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {moving && (
            <circle r="5" fill="#FAF7F0" opacity="0.8">
              <animateMotion dur="18s" repeatCount="indefinite" path={PATH} />
            </circle>
          )}
        </svg>

        <div
          ref={stopsRef}
          role="tablist"
          aria-label="Course modules"
          onKeyDown={onStopKey}
        >
          {spots.map((spot, i) => {
            const isActive = i === active;
            const upper = spot.y < H / 2 - 1;
            return (
              <button
                key={markers[i]}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-controls={`${id}-panel-${i}`}
                aria-selected={isActive}
                aria-label={`${markers[i]}: ${labels[i]}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => go(i)}
                style={{
                  left: `${(spot.x / W) * 100}%`,
                  top: `${(spot.y / H) * 100}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full font-serif text-base italic transition-all duration-500 sm:h-16 sm:w-16 sm:text-xl ${
                    isActive
                      ? "scale-110 bg-wood-light text-forest-dark shadow-[0_0_0_6px_rgba(154,115,85,0.25)]"
                      : `bg-forest-dark text-cream/70 group-hover:text-cream ${
                          i === count - 1
                            ? "border-2 border-dashed border-cream/30"
                            : "border border-cream/30"
                        }`
                  }`}
                >
                  {markers[i]}
                </span>
                {/* Name beside the stop, on wider screens */}
                <span
                  className={`absolute left-1/2 hidden w-40 -translate-x-1/2 text-center text-xs uppercase leading-snug tracking-[0.16em] transition-colors duration-500 md:block ${
                    upper ? "bottom-full mb-3" : "top-full mt-3"
                  } ${isActive ? "text-cream" : "text-cream/40"}`}
                  aria-hidden="true"
                >
                  {labels[i]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          {/* Details of the chosen stop, stacked in one spot so the height never jumps */}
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
                  i === active
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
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
            <p
              className="text-xs tracking-[0.2em] text-cream/40"
              aria-live="polite"
            >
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
        {aside && <div className="lg:col-span-4 lg:col-start-9">{aside}</div>}
      </div>
    </div>
  );
}
