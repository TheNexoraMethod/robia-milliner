import { createClient } from "@supabase/supabase-js";

/**
 * The currently open season and how many places are taken, for the public
 * homepage. Uses the public key only. Returns null if Supabase isn't
 * configured or there's no open season, so the page falls back to content.ts.
 */
export async function getOpenSeasonAvailability() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  try {
    const db = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data: season } = await db
      .from("seasons")
      .select("id, name, capacity")
      .eq("status", "open")
      .order("starts_on", { ascending: true, nullsFirst: false })
      .limit(1)
      .maybeSingle();
    if (!season) return null;

    const { data: taken } = await db.rpc("places_taken", { p_season_id: season.id });
    return {
      name: season.name as string,
      capacity: season.capacity as number,
      placesTaken: typeof taken === "number" ? taken : 0,
    };
  } catch {
    return null;
  }
}
