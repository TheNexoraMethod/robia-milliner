import { createClient } from "@supabase/supabase-js";
import { PRIVATE_SESSIONS } from "@/lib/content";

export type OpenSlot = { id: string; starts_at: string; duration_minutes: number };

export const CREDIT_LABELS: Record<string, { one: string; many: string }> = {
  consultation: { one: "consultation", many: "consultations" },
  session: { one: "1-hour session", many: "1-hour sessions" },
};

export const KIND_MINUTES: Record<string, number> = { consultation: 30, session: 60 };

export function getPackage(id: string | null | undefined) {
  return PRIVATE_SESSIONS.packages.find((p) => p.id === id) ?? null;
}

/**
 * Upcoming open slots (public — times only). Returns [] if Supabase isn't set up.
 * The database already hides slots less than 12 hours away.
 */
export async function getOpenSlots(days = 42): Promise<OpenSlot[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return [];
  try {
    const db = createClient(url, anonKey, { auth: { persistSession: false } });
    const from = new Date();
    const to = new Date(Date.now() + days * 86_400_000);
    const { data } = await db.rpc("open_slots", { p_from: from.toISOString(), p_to: to.toISOString() });
    return (data ?? []) as OpenSlot[];
  } catch {
    return [];
  }
}

/**
 * Convert a wall-clock date + time in `timeZone` (e.g. "2027-01-14", "18:30",
 * "Europe/London") to a UTC Date — handles summer time correctly.
 */
export function zonedTimeToUtc(date: string, time: string, timeZone: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wallAsUtc = Date.UTC(y, m - 1, d, hh, mm);

  const offsetAt = (ms: number) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(ms));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
    return asUtc - ms;
  };

  let result = wallAsUtc - offsetAt(wallAsUtc);
  result = wallAsUtc - offsetAt(result); // second pass for DST edges
  return new Date(result);
}
