import Image from "next/image";

type ArchPortraitProps = {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  tone?: "forest" | "wood";
};

/**
 * Arch-topped image frame — a signature shape of the site.
 * If no `src` is supplied it renders an abstract placeholder,
 * so the layout looks intentional before real photos are added.
 */
export default function ArchPortrait({
  src,
  alt,
  className = "",
  priority = false,
  tone = "forest",
}: ArchPortraitProps) {
  const placeholderBg =
    tone === "forest"
      ? "from-forest-light via-forest to-forest-dark"
      : "from-wood-light via-wood to-wood-dark";

  return (
    <div
      className={`relative overflow-hidden rounded-arch ${className}`}
      {...(src ? {} : { role: "img", "aria-label": alt })}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 40vw, 90vw"
          className="object-cover"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-b ${placeholderBg}`}>
          {/* Abstract dancer silhouette made of flowing strokes */}
          <svg
            viewBox="0 0 300 400"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="160" cy="92" r="20" fill="#FAF7F0" fillOpacity="0.18" />
            <path
              d="M158 115 C 150 160, 170 200, 150 250 S 120 330, 95 375"
              stroke="#FAF7F0"
              strokeOpacity="0.28"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M155 140 C 120 130, 90 105, 55 70"
              stroke="#FAF7F0"
              strokeOpacity="0.28"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M160 145 C 200 150, 235 175, 262 215"
              stroke="#FAF7F0"
              strokeOpacity="0.28"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M152 250 C 185 280, 205 320, 240 360"
              stroke="#FAF7F0"
              strokeOpacity="0.28"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M20 300 C 90 250, 200 330, 290 260"
              stroke="#9A7355"
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
            <path
              d="M10 330 C 100 280, 190 360, 295 290"
              stroke="#9A7355"
              strokeOpacity="0.3"
              strokeWidth="1"
            />
          </svg>
          <span className="absolute bottom-6 left-0 right-0 text-center font-sans text-[0.6rem] uppercase tracking-[0.3em] text-cream/50">
            Photo coming soon
          </span>
        </div>
      )}
    </div>
  );
}
