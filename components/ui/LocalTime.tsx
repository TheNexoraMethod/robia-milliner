"use client";

import { useEffect, useState } from "react";

const FORMATS = {
  full: { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" },
  day: { weekday: "long", day: "numeric", month: "long" },
  time: { hour: "numeric", minute: "2-digit" },
} as const;

/**
 * Shows a date/time in the VIEWER's own time zone. Renders after the page
 * loads in the browser, so the server's time zone never leaks in.
 */
export default function LocalTime({
  iso,
  format = "full",
  showZone = false,
}: {
  iso: string;
  format?: keyof typeof FORMATS;
  showZone?: boolean;
}) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const d = new Date(iso);
    let t = new Intl.DateTimeFormat(undefined, FORMATS[format]).format(d);
    if (showZone) {
      const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: "short" })
        .formatToParts(d)
        .find((p) => p.type === "timeZoneName")?.value;
      if (zone) t += ` ${zone}`;
    }
    setText(t);
  }, [iso, format, showZone]);

  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text ?? "…"}
    </time>
  );
}

/** "Times shown in Europe/London" style note, in the viewer's zone. */
export function ViewerTimeZone() {
  const [zone, setZone] = useState("");
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ")), []);
  return <>{zone || "your local time"}</>;
}
