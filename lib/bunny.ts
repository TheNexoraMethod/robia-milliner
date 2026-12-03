import "server-only";
import { createHash } from "node:crypto";

/**
 * Bunny Stream: protected video playback.
 *
 * With "Token Authentication" switched on in the Bunny library, a video only
 * plays from a link signed with the library's secret key. We only sign links
 * on the server, after checking the student has paid, and each link expires.
 */

const LINK_LIFETIME_SECONDS = 6 * 60 * 60; // 6 hours

const GUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** Accepts a Bunny Video ID or any Bunny link containing one. */
export function parseBunnyVideoId(input: string): string | null {
  const match = input.trim().match(GUID_RE);
  return match ? match[0].toLowerCase() : null;
}

export function isBunnyConfigured() {
  return Boolean(process.env.BUNNY_LIBRARY_ID && process.env.BUNNY_TOKEN_KEY);
}

/** A signed, expiring player link for one video, or null if not set up. */
export function signedEmbedUrl(videoId: string): string | null {
  const libraryId = process.env.BUNNY_LIBRARY_ID?.trim();
  const tokenKey = process.env.BUNNY_TOKEN_KEY?.trim();
  const id = parseBunnyVideoId(videoId);
  if (!libraryId || !tokenKey || !id || !/^\d+$/.test(libraryId)) return null;

  const expires = Math.floor(Date.now() / 1000) + LINK_LIFETIME_SECONDS;
  const token = createHash("sha256").update(tokenKey + id + expires).digest("hex");

  const url = new URL(`https://iframe.mediadelivery.net/embed/${libraryId}/${id}`);
  url.searchParams.set("token", token);
  url.searchParams.set("expires", String(expires));
  url.searchParams.set("autoplay", "false");
  url.searchParams.set("preload", "true");
  url.searchParams.set("responsive", "true");
  return url.toString();
}
