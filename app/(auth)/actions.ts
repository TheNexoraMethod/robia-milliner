"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FormState = {
  error?: string;
  success?: string;
  values?: Record<string, string>;
} | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ─── Email me a one-time login link ─────────────────────────────────────────
// Accounts are only ever created by Robia (admin) or by a confirmed payment,
// so this never creates a new user.
export async function sendLoginLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formData.get("email");
  const email = (typeof raw === "string" ? raw : "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return { error: "Enter a valid email address.", values: { email } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });

  if (error?.code === "over_email_send_rate_limit" || error?.status === 429) {
    return {
      error: "A link was sent very recently. Please wait a minute, then try again.",
      values: { email },
    };
  }

  // Same message whether or not the account exists (don't reveal who's a client).
  return {
    success:
      "If that email belongs to a student, a login link is on its way. Check your inbox (and spam). The link expires in 1 hour.",
    values: { email },
  };
}

// ─── Log out ────────────────────────────────────────────────────────────────
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
