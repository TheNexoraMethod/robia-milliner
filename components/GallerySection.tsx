"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { GALLERY_CONTENT } from "@/lib/content";
import Reveal from "@/components/ui/Reveal";
import AccentHeading from "@/components/ui/AccentHeading";

type Photo = { url: string; name: string };

// Repeating tile pattern so the grid feels editorial rather than uniform.
const TILE_SHAPES = [
  "aspect-[3/4] lg:row-span-2 lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-[4/5] lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-[4/5] lg:aspect-auto",
  "aspect-[3/4] lg:row-span-2 lg:aspect-auto",
];

export default function GallerySection({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + photos.length) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  if (photos.length === 0) return null;

  return (
    <section id="gallery" className="bg-cream-dark py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-12 lg:mb-16">
          <p className="eyebrow mb-6 text-wood">{GALLERY_CONTENT.eyebrow}</p>
          <h2 className="font-serif text-5xl leading-[1.05] text-forest sm:text-6xl">
            <AccentHeading text={GALLERY_CONTENT.heading} />
          </h2>
        </Reveal>

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[14rem] lg:grid-cols-4">
          {photos.map((photo, i) => (
            <li key={photo.url} className={`relative ${TILE_SHAPES[i % TILE_SHAPES.length]}`}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group absolute inset-0 overflow-hidden rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-wood"
                aria-label={`Open photo ${i + 1} of ${photos.length}`}
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${open + 1} of ${photos.length}`}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-dark/95 p-4 sm:p-10"
          onClick={close}
        >
          <div className="relative h-full w-full" onClick={(e) => e.stopPropagation()}>
            <Image src={photos[open].url} alt="" fill sizes="100vw" className="object-contain" priority />
          </div>
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full border border-cream/30 px-4 py-2 text-xs uppercase tracking-[0.18em] text-cream hover:bg-cream/10"
          >
            Close ✕
          </button>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 text-2xl text-cream hover:bg-cream/20"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 text-2xl text-cream hover:bg-cream/20"
              >
                ›
              </button>
              <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] text-cream/60">
                {open + 1} / {photos.length}
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
