/**
 * Shape of the course's infinity sign, in a 1000 × 300 box: one flowing line
 * that comes in from the left, curls, loops round the sign three times (each loop a
 * little wider, like a hand-drawn line), curls again and leaves to the right.
 */
export const W = 1000;
export const H = 300;
const CX = W / 2;
const CY = H / 2;
const A = 300; // half the width of the loops

type Pt = { x: number; y: number };

/** A point on the loops (lemniscate of Bernoulli) at angle t and size scale. */
function loopPoint(t: number, scale: number): Pt {
  const d = 1 + Math.sin(t) ** 2;
  return {
    x: CX + (A * scale * Math.cos(t)) / d,
    y: CY - (A * scale * Math.sin(t) * Math.cos(t)) / d,
  };
}

// The left tail and curl, ending just before the loops begin (bottom of the left loop).
const LEFT: Pt[] = [
  { x: 40, y: 178 },
  { x: 95, y: 160 },
  { x: 160, y: 170 },
  { x: 220, y: 200 },
  { x: 268, y: 208 },
  { x: 308, y: 192 },
  { x: 322, y: 165 },
  { x: 310, y: 140 },
  { x: 286, y: 136 },
  { x: 272, y: 156 },
  { x: 282, y: 184 },
  { x: 318, y: 214 },
];

// The loops: start at the bottom of the left loop heading right, go round three times,
// finish at the top of the right loop heading right. Each pass is a little wider.
const T_START = (3 * Math.PI) / 4;
const T_END = Math.PI / 4 - 6 * Math.PI;
const SCALE_START = 0.86;
const SCALE_END = 1.06;
const LOOP_STEPS = 108;

const LOOPS: Pt[] = Array.from({ length: LOOP_STEPS + 1 }, (_, i) => {
  const f = i / LOOP_STEPS;
  const p = loopPoint(
    T_START + (T_END - T_START) * f,
    SCALE_START + (SCALE_END - SCALE_START) * f,
  );
  // A slight drift keeps the passes apart where they cross in the middle.
  return { x: p.x + (f - 0.5) * 24, y: p.y };
});

// The right curl and tail mirror the left (turned half a circle).
const RIGHT: Pt[] = LEFT.map((p) => ({ x: W - p.x, y: H - p.y })).reverse();

const WAYPOINTS = [...LEFT, ...LOOPS, ...RIGHT];

/** Smooth path through the waypoints (Catmull-Rom curves, as SVG cubic Béziers). */
function smoothPath(pts: Pt[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

export const INFINITY_PATH = smoothPath(WAYPOINTS);

/** Where the line ends on the right: the spot for the optional extra. */
export const TAIL_END: Pt = WAYPOINTS[WAYPOINTS.length - 1];

/**
 * Spots for `n` modules on the loops, in reading order starting top-left
 * (for four: top-left, bottom-right, top-right, bottom-left).
 */
export function moduleSpots(n: number): Pt[] {
  const mid = (SCALE_START + SCALE_END) / 2;
  return Array.from({ length: n }, (_, k) =>
    loopPoint((5 * Math.PI) / 4 + (k * 2 * Math.PI) / n, mid),
  );
}
