import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Call these only from admin pages, after requireAdmin() (done in app/admin/layout.tsx
// and again on each page).

export type SeasonStatus = "draft" | "open" | "closed" | "archived";
export type EnrollmentStatus = "pending" | "paid" | "refunded" | "cancelled";

export type Season = {
  id: string;
  slug: string;
  name: string;
  theme: string | null;
  description: string | null;
  price_pence: number;
  currency: string;
  capacity: number | null;
  status: SeasonStatus;
  starts_on: string | null;
  ends_on: string | null;
  access_ends_at: string | null;
  position: number;
  created_at: string;
};

export type SeasonWithStats = Season & { placesTaken: number; lessonCount: number };

export type Lesson = {
  id: string;
  season_id: string;
  phase: number;
  position: number;
  title: string;
  description: string | null;
  video_id: string | null;
  duration_seconds: number | null;
  is_published: boolean;
  available_from: string | null;
};

export type ClientEnrollment = {
  id: string;
  status: EnrollmentStatus;
  source: string;
  amount_pence: number | null;
  currency: string | null;
  paid_at: string | null;
  created_at: string;
  admin_note: string | null;
  season: { id: string; name: string } | null;
};

export type Client = {
  id: string;
  email: string;
  full_name: string | null;
  role: "student" | "admin";
  created_at: string;
  enrollments: ClientEnrollment[];
};

const SEASON_ORDER: Record<SeasonStatus, number> = { open: 0, draft: 1, closed: 2, archived: 3 };

export async function getSeasonsWithStats(): Promise<SeasonWithStats[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("seasons")
    .select("*, enrollments(status), lessons(id)")
    .order("position").order("created_at");
  if (error) throw error;

  return (data ?? [])
    .map((s) => {
      const { enrollments, lessons, ...season } = s as Season & {
        enrollments: { status: EnrollmentStatus }[];
        lessons: { id: string }[];
      };
      return {
        ...season,
        placesTaken: enrollments.filter((e) => e.status === "paid").length,
        lessonCount: lessons.length,
      };
    })
    .sort((a, b) => SEASON_ORDER[a.status] - SEASON_ORDER[b.status]);
}

export async function getSeason(id: string) {
  const db = createAdminClient();
  const [{ data: season }, { data: lessons }, { count }] = await Promise.all([
    db.from("seasons").select("*").eq("id", id).maybeSingle(),
    db.from("lessons").select("*").eq("season_id", id).order("phase").order("position"),
    db.from("enrollments").select("id", { count: "exact", head: true }).eq("season_id", id).eq("status", "paid"),
  ]);
  if (!season) return null;
  return {
    season: season as Season,
    lessons: (lessons ?? []) as Lesson[],
    placesTaken: count ?? 0,
  };
}

const CLIENT_SELECT =
  "id, email, full_name, role, created_at, enrollments(id, status, source, amount_pence, currency, paid_at, created_at, admin_note, season:seasons(id, name))";

export async function getClients(): Promise<Client[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("profiles")
    .select(CLIENT_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Client[];
}

export async function getClient(id: string) {
  const db = createAdminClient();
  const [{ data: client }, { count: completed }] = await Promise.all([
    db.from("profiles").select(CLIENT_SELECT).eq("id", id).maybeSingle(),
    db
      .from("lesson_progress")
      .select("lesson_id", { count: "exact", head: true })
      .eq("user_id", id)
      .not("completed_at", "is", null),
  ]);
  if (!client) return null;
  return { client: client as unknown as Client, lessonsCompleted: completed ?? 0 };
}

export async function getRecentEnrollments(limit = 6) {
  const db = createAdminClient();
  const { data } = await db
    .from("enrollments")
    .select("id, status, source, paid_at, created_at, profile:profiles(id, full_name, email), season:seasons(name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as {
    id: string;
    status: EnrollmentStatus;
    source: string;
    paid_at: string | null;
    created_at: string;
    profile: { id: string; full_name: string | null; email: string } | null;
    season: { name: string } | null;
  }[];
}

// ════════════════════════════════════════════════════════════════════════════
// Private sessions
// ════════════════════════════════════════════════════════════════════════════

type Person = { id: string; full_name: string | null; email: string } | null;

export type AdminBooking = {
  id: string;
  kind: import("@/lib/session-kinds").SessionKind;
  status: "booked" | "completed" | "cancelled";
  meeting_link: string | null;
  student_note: string | null;
  created_at: string;
  slot: { id: string; starts_at: string; duration_minutes: number } | null;
  profile: Person;
};

export type AdminSlot = {
  id: string;
  starts_at: string;
  duration_minutes: number;
  bookings: { id: string; status: string; kind: string; profile: Person }[];
};

export type AdminPurchase = {
  id: string;
  package: string;
  credit_kind: string;
  credits_total: number;
  status: "paid" | "refunded";
  source: string;
  amount_cents: number | null;
  currency: string | null;
  created_at: string;
  profile: Person;
  bookings: { status: string }[];
};

const BOOKING_SELECT =
  "id, kind, status, meeting_link, student_note, created_at, slot:availability_slots(id, starts_at, duration_minutes), profile:profiles(id, full_name, email)";

/** Open + booked slots from yesterday onward. */
export async function getAvailability(): Promise<AdminSlot[]> {
  const db = createAdminClient();
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { data, error } = await db
    .from("availability_slots")
    .select("id, starts_at, duration_minutes, bookings(id, status, kind, profile:profiles(id, full_name, email))")
    .gte("starts_at", since)
    .order("starts_at")
    .limit(500);
  if (error) throw error;
  return (data ?? []) as unknown as AdminSlot[];
}

export async function getBookings(filter: { userId?: string } = {}): Promise<AdminBooking[]> {
  const db = createAdminClient();
  let q = db.from("bookings").select(BOOKING_SELECT).order("created_at", { ascending: false }).limit(300);
  if (filter.userId) q = q.eq("user_id", filter.userId);
  const { data, error } = await q;
  if (error) throw error;
  return ((data ?? []) as unknown as AdminBooking[])
    .filter((b) => b.slot)
    .sort((a, b) => a.slot!.starts_at.localeCompare(b.slot!.starts_at));
}

export async function getSessionPurchases(filter: { userId?: string } = {}): Promise<AdminPurchase[]> {
  const db = createAdminClient();
  let q = db
    .from("session_purchases")
    .select("id, package, credit_kind, credits_total, status, source, amount_cents, currency, created_at, profile:profiles(id, full_name, email), bookings(status)")
    .order("created_at", { ascending: false })
    .limit(300);
  if (filter.userId) q = q.eq("user_id", filter.userId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as AdminPurchase[];
}

export function creditsUsed(p: AdminPurchase) {
  return p.bookings.filter((b) => b.status !== "cancelled").length;
}
