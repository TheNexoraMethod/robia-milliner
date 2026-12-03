import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Supabase client with the SERVICE ROLE key — bypasses Row Level Security.
 *
 * Only ever use this:
 *  - on the server (the "server-only" import makes the build fail otherwise), and
 *  - AFTER calling requireAdmin() (or from a verified Stripe webhook).
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY. Add it to .env.local (see .env.example) and restart the server."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * A plain (non-cookie) client using the public key — used to send a login
 * email to someone else without touching the admin's own session.
 */
export function createEmailSenderClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
