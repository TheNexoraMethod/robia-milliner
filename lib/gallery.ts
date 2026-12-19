import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { IMAGES } from "@/lib/content";

/**
 * Photos that float between sections of the homepage come from Supabase Storage, bucket "site-images":
 *  - every photo in the "gallery" folder, and
 *  - every photo loose in the bucket itself, except the ones already used on
 *    the page (hero, About, How It Works).
 * New uploads appear within a few minutes (the homepage refreshes every
 * 5 minutes). Shown in filename order. File names are never shown.
 */
const BUCKET = "site-images";
const FOLDER = "gallery";
const MAX_PHOTOS = 24;
const IMAGE_RE = /\.(jpe?g|png|webp|avif)$/i;

export type GalleryPhoto = { url: string; name: string };

/** File names of the photos already used elsewhere on the homepage. */
function usedElsewhere() {
  return new Set(
    [IMAGES.hero, IMAGES.about, IMAGES.howItWorks]
      .filter((u): u is string => Boolean(u))
      .map((u) => decodeURIComponent(u.split(`/${BUCKET}/`)[1] ?? ""))
  );
}

export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  try {
    const storage = createAdminClient().storage.from(BUCKET);
    const options = { limit: 200, sortBy: { column: "name", order: "asc" } } as const;
    const [folder, root] = await Promise.all([storage.list(FOLDER, options), storage.list("", options)]);

    const skip = usedElsewhere();
    const paths = [
      ...(folder.data ?? []).map((f) => `${FOLDER}/${f.name}`),
      ...(root.data ?? []).map((f) => f.name),
    ].filter((path) => {
      const name = path.split("/").pop() ?? "";
      return IMAGE_RE.test(name) && !name.startsWith(".") && !skip.has(path);
    });

    return paths.slice(0, MAX_PHOTOS).map((path) => ({
      name: path,
      url: storage.getPublicUrl(path).data.publicUrl,
    }));
  } catch {
    // Storage not set up (or keys missing): the floating photos just hide.
    return [];
  }
}
