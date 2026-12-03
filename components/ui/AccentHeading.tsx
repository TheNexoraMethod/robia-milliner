/**
 * Renders a heading string with its last word set in italic accent colour,
 * e.g. "About Robia" → About *Robia*. Keeps copy editable in lib/content.ts.
 */
export default function AccentHeading({
  text,
  accentClassName = "text-wood",
}: {
  text: string;
  accentClassName?: string;
}) {
  const idx = text.trimEnd().lastIndexOf(" ");
  if (idx === -1) return <span className={`italic ${accentClassName}`}>{text}</span>;
  return (
    <>
      {text.slice(0, idx)}{" "}
      <span className={`italic ${accentClassName}`}>{text.slice(idx + 1)}</span>
    </>
  );
}
