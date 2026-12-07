import "server-only";
import { createClient } from "@/lib/supabase/server";
import { NO_CREDITS, isSessionKind, totalCredits, type SessionKind } from "@/lib/session-kinds";

export type MyBooking = {
  id: string;
  kind: SessionKind;
  status: "booked" | "completed" | "cancelled";
  meeting_link: string | null;
  slot: { starts_at: string; duration_minutes: number } | null;
};

/** The logged-in user's credits and bookings (reads go through RLS). */
export async function getMySessions() {
  const supabase = await createClient();
  const [{ data: credits }, { data: bookings }] = await Promise.all([
    supabase.rpc("my_session_credits"),
    supabase
      .from("bookings")
      .select("id, kind, status, meeting_link, slot:availability_slots(starts_at, duration_minutes)")
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
  ]);

  const remaining = { ...NO_CREDITS };
  for (const row of (credits ?? []) as { credit_kind: string; remaining: number }[]) {
    if (isSessionKind(row.credit_kind)) remaining[row.credit_kind] = Math.max(0, row.remaining);
  }

  const all = ((bookings ?? []) as unknown as MyBooking[]).filter((b) => b.slot);
  const now = Date.now();
  const upcoming = all
    .filter((b) => b.status === "booked" && new Date(b.slot!.starts_at).getTime() > now - 60 * 60 * 1000)
    .sort((a, b) => a.slot!.starts_at.localeCompare(b.slot!.starts_at));
  const past = all.filter((b) => !upcoming.includes(b));

  return { credits: remaining, upcoming, past, hasAny: totalCredits(remaining) + all.length > 0 };
}
