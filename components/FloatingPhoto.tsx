import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

/**
 * A small photo that sits on the seam between two sections, near the page
 * edge, and fades in as you scroll past. Place it between two sections; it
 * takes up no space of its own. Renders nothing without a photo.
 */
export default function FloatingPhoto({
  photo,
  side = "right",
}: {
  photo?: { url: string } | null;
  side?: "left" | "right";
}) {
  if (!photo) return null;

  return (
    <div className="pointer-events-none relative z-10 h-0" aria-hidden="true">
      {/* Positioning lives on this wrapper: the fade-in sets its own transform. */}
      <div
        className={`absolute top-0 -translate-y-1/2 ${
          side === "right"
            ? "right-[5%] lg:right-[7%]"
            : "left-[5%] lg:left-[7%]"
        }`}
      >
        <Reveal>
          <div
            className={`relative aspect-[4/5] w-24 overflow-hidden rounded-2xl shadow-[0_25px_50px_-20px_rgba(30,51,32,0.55)] sm:w-32 lg:w-40 ${
              side === "right" ? "rotate-3" : "-rotate-3"
            }`}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              sizes="(min-width: 1024px) 10rem, 8rem"
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
