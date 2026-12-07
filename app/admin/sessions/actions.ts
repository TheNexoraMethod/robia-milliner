"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailLoginLink, findOrCreateUser } from "@/lib/enrollments";
import { getPackage, zonedTimeToUtc } from "@/lib/sessions";
import { emailBookingCancelled, emailMeetingLink } from "@/lib/email";
import { PRIVATE_SESSIONS } from "@/lib/content";
import type { FormState } from "@/app/(auth)/actions";
import { SESSION_KINDS, isSessionKind } from "@/lib/session-kinds";

const UUID_RE = /^[0-9a-f-]{36}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const kindName = (k: string) => (isSessionKind(k) ? SESSION_KINDS[k].one : "1:1 session");

function str(fd: FormData, name: string) {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/private-sessions");
}

async function bookingWithPerson(id: string) {
  const { data } = await createAdminClient()
    .from("bookings")
    .select("id, kind, status, slot:availability_slots(starts_at), profile:profiles(email)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  return {
    kind: data.kind as string,
    status: data.status as string,
    startsAt: (data.slot as unknown as { starts_at: string } | null)?.starts_at ?? null,
    email: (data.profile as unknown as { email: string } | null)?.email ?? null,
  };
}

// ─── Availability ───────────────────────────────────────────────────────────

/**
 * Add free times. "times" can hold several start times, e.g. "10:00, 14:30".
 * Optionally repeats the same times weekly for N more weeks.
 */
export async function addAvailability(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const date = str(fd, "date");
  const timesRaw = str(fd, "times");
  const duration = Number.parseInt(str(fd, "duration") || "60", 10);
  const repeatWeeks = Math.min(Math.max(Number.parseInt(str(fd, "repeat_weeks") || "0", 10) || 0, 0), 12);
  const values = { date, times: timesRaw, duration: String(duration), repeat_weeks: String(repeatWeeks) };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Choose a date.", values };
  const times = timesRaw
    .split(/[,\s]+/)
    .filter(Boolean)
    .map((t) => t.replace(".", ":"));
  if (times.length === 0 || !times.every((t) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(t))) {
    return { error: "Enter start times like 10:00 or 14:30 (separate several with commas).", values };
  }
  if (![30, 45, 60, 90, 120].includes(duration)) return { error: "Choose a length.", values };

  const rows: { starts_at: string; duration_minutes: number }[] = [];
  const [y, m, d] = date.split("-").map(Number);
  for (let w = 0; w <= repeatWeeks; w++) {
    const day = new Date(Date.UTC(y, m - 1, d + w * 7)).toISOString().slice(0, 10);
    for (const t of times) {
      const startsAt = zonedTimeToUtc(day, t.padStart(5, "0"), PRIVATE_SESSIONS.timezone);
      if (startsAt.getTime() > Date.now()) rows.push({ starts_at: startsAt.toISOString(), duration_minutes: duration });
    }
  }
  if (rows.length === 0) return { error: "Those times are all in the past.", values };

  const { data, error } = await createAdminClient()
    .from("availability_slots")
    .upsert(rows, { onConflict: "starts_at", ignoreDuplicates: true })
    .select("id");
  if (error) return { error: error.message, values };

  refresh();
  const added = data?.length ?? 0;
  const skipped = rows.length - added;
  return {
    success: `Added ${added} free time${added === 1 ? "" : "s"}.${skipped ? ` (${skipped} already existed.)` : ""}`,
  };
}

export async function deleteSlot(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "slot_id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };

  const db = createAdminClient();
  const { count } = await db
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("slot_id", id)
    .neq("status", "cancelled");
  if (count) return { error: "Someone has booked this time — cancel their booking first." };

  // Remove old cancelled bookings pointing at it, then the slot.
  await db.from("bookings").delete().eq("slot_id", id).eq("status", "cancelled");
  const { error } = await db.from("availability_slots").delete().eq("id", id);
  if (error) return { error: error.message };

  refresh();
  return { success: "Removed." };
}

// ─── Bookings ───────────────────────────────────────────────────────────────

export async function adminCancelBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "booking_id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };

  const booking = await bookingWithPerson(id);
  const { error } = await createAdminClient()
    .from("bookings")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "booked");
  if (error) return { error: error.message };

  if (booking?.email && booking.startsAt) {
    await emailBookingCancelled(booking.email, kindName(booking.kind), booking.startsAt, true);
  }
  refresh();
  return { success: "Cancelled — the client’s session was returned to their account." };
}

export async function markBookingCompleted(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "booking_id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };

  const { error } = await createAdminClient().from("bookings").update({ status: "completed" }).eq("id", id);
  if (error) return { error: error.message };
  refresh();
  return { success: "Marked as done." };
}

export async function saveMeetingLink(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "booking_id");
  const link = str(fd, "meeting_link");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };
  if (link && !/^https:\/\/\S+$/i.test(link)) return { error: "Paste a full link starting with https://" };

  const { error } = await createAdminClient()
    .from("bookings")
    .update({ meeting_link: link || null })
    .eq("id", id);
  if (error) return { error: error.message };

  let note = "";
  if (link && fd.get("notify") === "on") {
    const b = await bookingWithPerson(id);
    if (b?.email && b.startsAt) {
      await emailMeetingLink(b.email, kindName(b.kind), b.startsAt, link);
      note = process.env.RESEND_API_KEY ? " Emailed to the client." : " (Email not set up — the client can see it in their student area.)";
    }
  }
  refresh();
  return { success: `Saved.${note}` };
}

// ─── Give sessions without payment (cash, gift, make-good) ──────────────────

export async function grantSessionPackage(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  const fullName = str(fd, "full_name");
  const pkg = getPackage(str(fd, "package"));
  const source = str(fd, "source") === "complimentary" ? "complimentary" : "manual";
  const values = { email, full_name: fullName };

  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", values };
  if (!pkg) return { error: "Choose what to give.", values };

  const db = createAdminClient();
  let userId: string;
  try {
    ({ userId } = await findOrCreateUser(db, email, fullName || null));
  } catch (err) {
    return { error: (err as Error).message, values };
  }

  const { error } = await db.from("session_purchases").insert({
    user_id: userId,
    package: pkg.id,
    credit_kind: pkg.creditKind,
    credits_total: pkg.credits,
    source,
    amount_cents: source === "complimentary" ? 0 : pkg.priceCents,
    currency: PRIVATE_SESSIONS.currency,
  });
  if (error) return { error: error.message, values };

  let mailNote = "";
  if (fd.get("send_email") === "on") {
    const err = await emailLoginLink(email);
    mailNote = err ? ` (Login email not sent: ${err.message})` : " A login link was emailed to them.";
  }

  refresh();
  return { success: `${fullName || email} can now book: ${pkg.name}.${mailNote}` };
}
