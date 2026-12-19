import Image from "next/image";
import type { PhotoQuote as PhotoQuoteItem } from "@/lib/content";
import Reveal from "@/components/ui/Reveal";

/**
 * A photo with a short line in a card overlapping its bottom edge, in the
 * style of the About section. `onDark` flips the card to cream for the dark
 * green sections; `cardSide` says which side the card leans to.
 */
export default function PhotoQuote({
  item,
  onDark = false,
  cardSide = "right",
  className = "",
}: {
  item: PhotoQuoteItem;
  onDark?: boolean;
  cardSide?: "left" | "right";
  className?: string;
}) {
  return (
    <Reveal className={className}>
      <figure>
        <div
          className={`relative overflow-hidden rounded-[2rem] ${item.portrait ? "aspect-[3/4]" : "aspect-[4/3]"}`}
        >
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(min-width: 1024px) 34vw, 90vw"
            className="object-cover"
          />
        </div>
        <figcaption
          className={`relative -mt-14 w-[86%] p-6 shadow-[0_30px_60px_-30px_rgba(30,51,32,0.6)] sm:p-7 ${
            cardSide === "right" ? "ml-auto" : "mr-auto"
          } ${onDark ? "bg-cream text-forest" : "bg-forest text-cream"}`}
        >
          <span
            className={`absolute -top-5 left-6 font-serif text-6xl leading-none ${
              onDark ? "text-wood" : "text-wood-light"
            }`}
            aria-hidden="true"
          >
            &ldquo;
          </span>
          <p className="font-serif text-lg italic leading-snug sm:text-xl">{item.line}</p>
          {item.by && (
            <p className={`mt-3 text-xs uppercase tracking-[0.25em] ${onDark ? "text-stone" : "text-cream/50"}`}>
              — {item.by}
            </p>
          )}
        </figcaption>
      </figure>
    </Reveal>
  );
}
