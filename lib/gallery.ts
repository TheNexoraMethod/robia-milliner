import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Gallery photos come straight from Supabase Storage:
 *   bucket "site-images" → folder "gallery"
 * Robia uploads photos there; they appear on the homepage within a few
 * minutes (the homepage refreshes every 5 minutes). Shown in filename order.
 */
const BUCKET = "site-images";
const FOLDER = "gallery";
const MAX_PHOTOS = 24;
const IMAGE_RE = /\.(jpe?g|png|webp|avif)$/i;

export type GalleryPhoto = { url: string; name: string };

export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  try {
    const storage = createAdminClient().storage.from(BUCKET);
    const { data, error } = await storage.list(FOLDER, {
      limit: 100,
      sortBy: { column: "name", order: "asc" },
    });
    if (error || !data) return [];

    return data
      .filter((f) => IMAGE_RE.test(f.name) && !f.name.startsWith("."))
      .slice(0, MAX_PHOTOS)
      .map((f) => ({
        name: f.name,
        url: storage.getPublicUrl(`${FOLDER}/${f.name}`).data.publicUrl,
      }));
  } catch {
    // Storage not set up (or keys missing): just hide the gallery.
    return [];
  }
}
