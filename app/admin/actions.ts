"use server";

import { parseBunnyVideoId } from "@/lib/bunny";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailLoginLink, findOrCreateUser } from "@/lib/enrollments";
import type { FormState } from "@/app/(auth)/actions";

// Every action below starts with requireAdmin(): server actions are public
// HTTP endpoints, so the check must live in each one, not just the page.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f-]{36}$/i;
const ENROLLMENT_STATUSES = ["paid", "pending", "refunded", "cancelled"] as const;
const SEASON_STATUSES = ["draft", "open", "closed", "archived"] as const;
const SOURCES = ["manual", "complimentary", "stripe"] as const;

function str(fd: FormData, name: string) {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function oneOf<T extends readonly string[]>(value: string, allowed: T): T[number] | null {
  return (allowed as readonly string[]).includes(value) ? (value as T[number]) : null;
}

/** "200" or "200.50" or "£200" → 20000 / 20050. Empty → null. Invalid → NaN. */
function poundsToPence(value: string) {
  const cleaned = value.replace(/[£,\s]/g, "");
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;
  return Math.round(parseFloat(cleaned) * 100);
}

function dateOrNull(value: string, endOfDay = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return endOfDay ? `${value}T23:59:59Z` : value;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function refreshAll() {
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
  revalidatePath("/"); // homepage "places left"
}


// ════════════════════════════════════════════════════════════════════════════
// Clients
// ════════════════════════════════════════════════════════════════════════════

/** Give a client course access (creates their account if they're new). */
export async function addClientToSeason(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const fullName = str(fd, "full_name");
  const email = str(fd, "email").toLowerCase();
  const seasonId = str(fd, "season_id");
  const source = oneOf(str(fd, "source"), SOURCES) ?? "manual";
  const amount = poundsToPence(str(fd, "amount"));
  const note = str(fd, "admin_note") || null;
  const sendEmail = fd.get("send_email") === "on";
  const values = { full_name: fullName, email, amount: str(fd, "amount"), admin_note: note ?? "" };

  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", values };
  if (!UUID_RE.test(seasonId)) return { error: "Choose a course.", values };
  if (Number.isNaN(amount)) return { error: "Amount should be a number, e.g. 200 or 200.00.", values };

  const db = createAdminClient();

  const { data: season } = await db
    .from("seasons")
    .select("id, name, capacity, currency, price_pence")
    .eq("id", seasonId)
    .maybeSingle();
  if (!season) return { error: "That course no longer exists.", values };

  // Existing client?
  const { data: existing } = await db
    .from("profiles")
    .select("id, full_name")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    const { data: current } = await db
      .from("enrollments")
      .select("status")
      .eq("user_id", existing.id)
      .eq("season_id", seasonId)
      .maybeSingle();
    if (current?.status === "paid") {
      return { error: `${email} already has access to ${season.name}.`, values };
    }
  }

  // Capacity check
  const { count } = await db
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("season_id", seasonId)
    .eq("status", "paid");
  if (season.capacity != null && (count ?? 0) >= season.capacity) {
    return {
      error: `${season.name} has reached its student limit (${count}/${season.capacity}). Raise or clear the limit under Course & lessons.`,
      values,
    };
  }

  // Create the account if needed (no email is sent by this step).
  if (!existing && fullName.length < 2) return { error: "Enter the client’s name.", values };
  let userId: string;
  try {
    ({ userId } = await findOrCreateUser(db, email, fullName || null));
  } catch (err) {
    return { error: (err as Error).message, values };
  }

  const { error: enrollError } = await db.from("enrollments").upsert(
    {
      user_id: userId,
      season_id: seasonId,
      status: "paid",
      source,
      amount_pence: source === "complimentary" ? 0 : (amount ?? season.price_pence),
      currency: season.currency,
      paid_at: new Date().toISOString(),
      admin_note: note,
    },
    { onConflict: "user_id,season_id" }
  );
  if (enrollError) return { error: `Couldn’t save the place: ${enrollError.message}`, values };

  let emailNote = "";
  if (sendEmail) {
    const err = await emailLoginLink(email);
    emailNote = err
      ? ` (Login email not sent: ${err.message}. Use “Send login link” on their page.)`
      : " A login link has been emailed to them.";
  }

  refreshAll();
  return { success: `${fullName || email} now has access to ${season.name}.${emailNote}` };
}

export async function setEnrollmentStatus(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "enrollment_id");
  const status = oneOf(str(fd, "status"), ENROLLMENT_STATUSES);
  if (!UUID_RE.test(id) || !status) return { error: "Invalid request." };

  const db = createAdminClient();
  const update: Record<string, unknown> = { status };
  if (status === "paid") update.paid_at = new Date().toISOString();

  const { error } = await db.from("enrollments").update(update).eq("id", id);
  if (error) return { error: error.message };

  refreshAll();
  return { success: status === "paid" ? "Access restored." : "Access removed." };
}

export async function updateEnrollmentNote(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "enrollment_id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };

  const { error } = await createAdminClient()
    .from("enrollments")
    .update({ admin_note: str(fd, "admin_note") || null })
    .eq("id", id);
  if (error) return { error: error.message };

  refreshAll();
  return { success: "Note saved." };
}

export async function sendClientLoginLink(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Invalid email." };

  const err = await emailLoginLink(email);
  if (err) {
    return {
      error:
        err.status === 429
          ? "Email limit reached — wait a minute (or set up custom email, see README)."
          : err.message,
    };
  }
  return { success: `Login link sent to ${email}.` };
}

export async function updateClientName(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "user_id");
  const fullName = str(fd, "full_name");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };
  if (fullName.length < 2) return { error: "Enter a name." };

  const { error } = await createAdminClient().from("profiles").update({ full_name: fullName }).eq("id", id);
  if (error) return { error: error.message };

  refreshAll();
  return { success: "Saved." };
}

/** Permanently delete a client's account, enrolments and progress. */
export async function deleteClient(_prev: FormState, fd: FormData): Promise<FormState> {
  const { user } = await requireAdmin();
  const id = str(fd, "user_id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };
  if (id === user.id) return { error: "You can’t delete your own account here." };

  const db = createAdminClient();
  const { data: target } = await db.from("profiles").select("role").eq("id", id).maybeSingle();
  if (target?.role === "admin") return { error: "Admins can’t be deleted from here." };

  const { error } = await db.auth.admin.deleteUser(id);
  if (error) return { error: error.message };

  refreshAll();
  redirect("/admin/clients?deleted=1");
}

// ════════════════════════════════════════════════════════════════════════════
// Courses (stored as "seasons")
// ════════════════════════════════════════════════════════════════════════════

export async function saveSeason(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const id = str(fd, "id");
  const name = str(fd, "name");
  const price = poundsToPence(str(fd, "price"));
  const capacityRaw = str(fd, "capacity");
  const capacity = capacityRaw ? Number.parseInt(capacityRaw, 10) : null;
  const status = oneOf(str(fd, "status"), SEASON_STATUSES);
  const position = Number.parseInt(str(fd, "position") || "0", 10);
  const values = Object.fromEntries(
    ["name", "slug", "theme", "description", "price", "capacity", "position", "starts_on", "ends_on", "access_ends_on"].map((k) => [k, str(fd, k)])
  );

  if (name.length < 2) return { error: "Give the module a name.", values };
  if (price === null || Number.isNaN(price)) return { error: "Enter a price, e.g. 40.", values };
  if (!Number.isInteger(position) || position < 0) return { error: "Order must be 0 or more.", values };
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1)) return { error: "Student limit must be a whole number, or empty for unlimited.", values };
  if (!status) return { error: "Choose a status.", values };

  const row = {
    name,
    slug: slugify(str(fd, "slug") || name),
    theme: str(fd, "theme") || null,
    description: str(fd, "description") || null,
    price_pence: price,
    capacity,
    position,
    status,
    access_ends_at: dateOrNull(str(fd, "access_ends_on"), true),
  };

  const db = createAdminClient();
  const result = id
    ? await db.from("seasons").update(row).eq("id", id).select("id").single()
    : await db.from("seasons").insert(row).select("id").single();

  if (result.error) {
    const msg =
      result.error.code === "23505"
        ? "Another module already uses that web address (slug). Change the name or slug."
        : result.error.message;
    return { error: msg, values };
  }

  refreshAll();
  if (!id) redirect(`/admin/courses/${result.data.id}?created=1`);
  return { success: "Module saved." };
}

// ════════════════════════════════════════════════════════════════════════════
// Lessons
// ════════════════════════════════════════════════════════════════════════════

export async function saveLesson(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const id = str(fd, "id");
  const seasonId = str(fd, "season_id");
  const title = str(fd, "title");
  const phase = Number.parseInt(str(fd, "phase"), 10);
  const position = Number.parseInt(str(fd, "position") || "0", 10);
  const minutes = str(fd, "duration_minutes");
  const values = Object.fromEntries(
    ["title", "description", "phase", "position", "video_id", "duration_minutes", "available_from"].map((k) => [k, str(fd, k)])
  );

  if (!UUID_RE.test(seasonId)) return { error: "Missing course.", values };
  if (title.length < 2) return { error: "Give the lesson a title.", values };
  if (![1, 2, 3].includes(phase)) return { error: "Choose a phase (1–3).", values };
  if (!Number.isInteger(position) || position < 0) return { error: "Order must be 0 or more.", values };
  if (minutes && !/^\d+$/.test(minutes)) return { error: "Duration should be whole minutes.", values };

  const videoInput = str(fd, "video_id");
  // Accept a Bunny Video ID or a pasted Bunny link that contains one.
  const videoId = videoInput ? parseBunnyVideoId(videoInput) : null;
  if (videoInput && !videoId) {
    return { error: "That doesn’t look like a Bunny Video ID (it looks like 1a2b3c4d-…). Copy it from the video in Bunny Stream.", values };
  }
  const row = {
    season_id: seasonId,
    title,
    description: str(fd, "description") || null,
    phase,
    position,
    video_provider: videoId ? "bunny" : null,
    video_id: videoId,
    duration_seconds: minutes ? Number(minutes) * 60 : null,
    is_published: fd.get("is_published") === "on",
    available_from: dateOrNull(str(fd, "available_from")) ? `${str(fd, "available_from")}T00:00:00Z` : null,
  };

  const db = createAdminClient();
  const { error } = id
    ? await db.from("lessons").update(row).eq("id", id)
    : await db.from("lessons").insert(row);
  if (error) return { error: error.message, values };

  refreshAll();
  return id ? { success: "Lesson saved." } : { success: `“${title}” added.` };
}

export async function deleteLesson(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");
  if (!UUID_RE.test(id)) return { error: "Invalid request." };

  const { error } = await createAdminClient().from("lessons").delete().eq("id", id);
  if (error) return { error: error.message };

  refreshAll();
  return { success: "Lesson deleted." };
}
