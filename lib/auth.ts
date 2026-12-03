import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export type Role = "student" | "admin";

/** The signed-in user + their profile, or a redirect to /login. */
export async function requireUser(nextPath = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    profile: {
      fullName: (profile?.full_name as string | null) ?? null,
      email: (profile?.email as string | null) ?? user.email ?? "",
      role: ((profile?.role as Role | undefined) ?? "student") as Role,
    },
  };
}

/**
 * Use at the top of EVERY admin page and admin server action.
 * Non-admins get a 404, so the admin area isn't advertised.
 */
export async function requireAdmin() {
  const session = await requireUser("/admin");
  if (session.profile.role !== "admin") notFound();
  return session;
}
