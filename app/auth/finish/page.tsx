"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Where login links land. Supabase's default email template signs the person
 * in on Supabase's side and sends them here with the session in the URL
 * fragment (#access_token=…). We store it as a cookie, then send admins to
 * /admin and everyone else to /dashboard.
 */
export default function AuthFinishPage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    // Remove the tokens from the address bar and browser history straight away.
    window.history.replaceState(null, "", window.location.pathname);

    if (!accessToken || !refreshToken) {
      setFailed(true);
      return;
    }

    (async () => {
      const supabase = createClient();
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error || !data.user) {
        setFailed(true);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      // Full page load so the server sees the new login cookie.
      window.location.replace(profile?.role === "admin" ? "/admin" : "/dashboard");
    })();
  }, []);

  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-cream px-6 text-center">
      {failed ? (
        <div className="max-w-md">
          <h1 className="font-serif text-3xl text-forest">That link didn’t work</h1>
          <p className="mt-4 text-stone">
            Login links work once and expire after an hour. Request a fresh one and use the newest email.
          </p>
          <a href="/login" className="btn-primary mt-8 inline-flex">
            Get a new login link
          </a>
        </div>
      ) : (
        <p className="font-serif text-2xl text-forest">Logging you in…</p>
      )}
    </main>
  );
}
