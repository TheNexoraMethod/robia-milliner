"use server";

import { SESSION_KINDS, isSessionKind } from "@/lib/session-kinds";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailBookingCancelled, emailBookingConfirmed, formatInRobiaZone, notifyAdmin } from "@/lib/email";
import type { FormState } from "@/app/(auth)/actions";

const UUID_RE = /^[0-9a-f-]{36}$/i;
const kindName = (k: string) => (isSessionKind(k) ? SESSION_KINDS[k].one : "1:1 session");

const BOOK_ERRORS: Record<string, string> = {
  slot_taken: "Sorry — someone just booked that time. Please choose another.",
  slot_not_found: "That time is no longer available. Please choose another.",
  too_soon: "That time is too soon to book (sessions need 12 hours’ notice).",
  slot_too_short: "That time slot is too short for this type of session.",
  no_credits: "You don’t have a session of that type left. Buy one below first.",
  not_authenticated: "Please log in again.",
};

function friendly(message: string, map: Record<string, string>) {
  const key = Object.keys(map).find((k) => message.includes(k));
  return key ? map[key] : "Something went wrong. Please try again.";
}

async function slotTime(slotId: string) {
  const { data } = await createAdminClient().from("availability_slots").select("starts_at").eq("id", slotId).maybeSingle();
  return (data?.starts_at as string | undefined) ?? null;
}

export async function bookSession(_prev: FormState, fd: FormData): Promise<FormState> {
  const { user, profile } = await requireUser("/dashboard/sessions");
  const slotId = String(fd.get("slot_id") ?? "");
  const kind = String(fd.get("kind") ?? "");
  const note = String(fd.get("note") ?? "").slice(0, 500);
  if (!UUID_RE.test(slotId) || !isSessionKind(kind)) {
    return { error: "Please choose a time and session type." };
  }

  // All the important checks (credits, double-booking, notice) run inside the
  // database function as the logged-in user.
  const supabase = await createClient();
  const { error } = await supabase.rpc("book_session", { p_slot_id: slotId, p_kind: kind, p_note: note });
  if (error) return { error: friendly(error.message, BOOK_ERRORS) };

  const startsAt = await slotTime(slotId);
  if (startsAt) {
    await Promise.all([
      emailBookingConfirmed(user.email!, kindName(kind), startsAt),
      notifyAdmin(`New booking: ${formatInRobiaZone(startsAt)}`, [
        `${profile.fullName ?? user.email} (${user.email}) booked a ${kindName(kind)}.`,
        `When: ${formatInRobiaZone(startsAt)}`,
        note ? `Their note: ${note}` : "",
        "Add the meeting link in Admin → Private sessions.",
      ].filter(Boolean)),
    ]);
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/private-sessions");
  revalidatePath("/admin", "layout");
  return { success: "Booked! You’ll find it under “Your upcoming sessions”. Robia will send your meeting link." };
}

export async function cancelMyBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  const { user, profile } = await requireUser("/dashboard/sessions");
  const bookingId = String(fd.get("booking_id") ?? "");
  if (!UUID_RE.test(bookingId)) return { error: "Invalid request." };

  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("kind, slot:availability_slots(starts_at)")
    .eq("id", bookingId)
    .maybeSingle();

  const { error } = await supabase.rpc("cancel_my_booking", { p_booking_id: bookingId });
  if (error) {
    return {
      error: error.message.includes("too_late_to_cancel")
        ? "It’s less than 24 hours until this session, so it can’t be cancelled online. Please contact Robia directly."
        : "Couldn’t cancel this booking. Please try again.",
    };
  }

  const startsAt = (booking?.slot as unknown as { starts_at: string } | null)?.starts_at;
  if (startsAt && booking) {
    await Promise.all([
      emailBookingCancelled(user.email!, kindName(booking.kind as string), startsAt, false),
      notifyAdmin(`Booking cancelled: ${formatInRobiaZone(startsAt)}`, [
        `${profile.fullName ?? user.email} cancelled their ${kindName(booking.kind as string)}.`,
        "That time is open again for others to book.",
      ]),
    ]);
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/private-sessions");
  revalidatePath("/admin", "layout");
  return { success: "Cancelled — the session is back in your account." };
}
