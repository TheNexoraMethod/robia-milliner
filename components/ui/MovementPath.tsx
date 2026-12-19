"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Point = { x: number; y: number };

/**
 * A flowing line that winds through every element marked `data-path-dot`
 * inside it, and draws itself as the visitor scrolls. Each dot lights up
 * (gets `data-reached`) once the line arrives at it. Purely decorative.
 */
export default function MovementPath({ children, className = "" }: { children: ReactNode; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ d: string; w: number; h: number } | null>(null);

  // Build the path through the dots; rebuild whenever the layout changes size.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const build = () => {
      const box = wrap.getBoundingClientRect();
      const dots = Array.from(wrap.querySelectorAll<HTMLElement>("[data-path-dot]")).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      if (dots.length === 0) return setGeo(null);

      // How far the line swings sideways between dots: wide on desktop, gentle on phones.
      const swing = box.width >= 1024 ? box.width * 0.28 : 22;
      const points: Point[] = [{ x: dots[0].x, y: 0 }, ...dots, { x: dots[dots.length - 1].x, y: box.height }];

      let d = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const dy = b.y - a.y;
        const s = (i % 2 === 0 ? 1 : -1) * swing;
        d += ` C ${a.x + s} ${a.y + dy * 0.45}, ${b.x + s} ${b.y - dy * 0.45}, ${b.x} ${b.y}`;
      }
      setGeo({ d, w: box.width, h: box.height });
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Draw the line in step with scrolling.
  useEffect(() => {
    const wrap = wrapRef.current;
    const line = lineRef.current;
    if (!wrap || !line || !geo) return;

    const length = line.getTotalLength();
    const dots = Array.from(wrap.querySelectorAll<HTMLElement>("[data-path-dot]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    line.style.strokeDasharray = `${length}`;

    let frame = 0;
    const update = () => {
      frame = 0;
      const box = wrap.getBoundingClientRect();
      // The "pen" sits about two-thirds of the way down the screen.
      const pen = reduced ? box.height : Math.min(Math.max(window.innerHeight * 0.65 - box.top, 0), box.height);
      line.style.strokeDashoffset = `${length * (1 - pen / box.height)}`;
      for (const dot of dots) {
        const r = dot.getBoundingClientRect();
        if (r.top + r.height / 2 - box.top <= pen) dot.dataset.reached = "";
        else delete dot.dataset.reached;
      }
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
  }, [geo]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {geo && (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          viewBox={`0 0 ${geo.w} ${geo.h}`}
          fill="none"
          aria-hidden="true"
        >
          {/* Faint full route, then the drawn line on top */}
          <path d={geo.d} stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 7" />
          <path ref={lineRef} d={geo.d} stroke="#9A7355" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </div>
  );
}
