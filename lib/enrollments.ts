import "server-only";
import { createAdminClient, createEmailSenderClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/supabase/env";

type Db = ReturnType<typeof createAdminClient>;

/**
 * Find a client by email, or create their account (already email-confirmed,
 * no password). Safe to call repeatedly with the same email.
 */
export async function findOrCreateUser(db: Db, email: string, fullName?: string | null) {
  const normalised = email.trim().toLowerCase();

  const { data: existing } = await db
    .from("profiles")
    .select("id, full_name")
    .eq("email", normalised)
    .maybeSingle();

  if (existing) {
    if (fullName && !existing.full_name) {
      await db.from("profiles").update({ full_name: fullName }).eq("id", existing.id);
    }
    return { userId: existing.id as string, created: false };
  }

  const { data, error } = await db.auth.admin.createUser({
    email: normalised,
    email_confirm: true,
    user_metadata: fullName ? { full_name: fullName } : {},
  });
  if (error || !data.user) {
    throw new Error(`Could not create account for ${normalised}: ${error?.message ?? "unknown error"}`);
  }
  return { userId: data.user.id, created: true };
}

/** Email a one-time login link (doubles as the welcome email). */
export async function emailLoginLink(email: string) {
  const { error } = await createEmailSenderClient().auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    // Works with Supabase's default email template: the link signs in on
    // Supabase, then lands on /auth/finish, which stores the session.
    options: { shouldCreateUser: false, emailRedirectTo: `${getSiteUrl()}/auth/finish` },
  });
  return error;
}

/** How many paid places a season has. */
export async function countPaidPlaces(db: Db, seasonId: string) {
  const { count } = await db
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("season_id", seasonId)
    .eq("status", "paid");
  return count ?? 0;
}
