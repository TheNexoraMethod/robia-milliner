/**
 * A single flowing line that "draws itself" — evokes a dancer's path
 * through space. Purely decorative.
 */
export default function MovementLine({
  className = "",
  stroke = "#9A7355",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 400"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M-20 320 C 140 300, 180 120, 330 140 S 470 360, 610 270 S 760 40, 900 110 S 1080 300, 1220 180"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
        className="animate-draw"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
