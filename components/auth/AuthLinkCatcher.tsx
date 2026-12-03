"use client";

import { useEffect } from "react";

/**
 * Safety net: if Supabase sends a login link to the homepage (or any page)
 * instead of /auth/finish, pass the login details on to /auth/finish.
 */
export default function AuthLinkCatcher() {
  useEffect(() => {
    const { pathname, hash } = window.location;
    if (pathname === "/auth/finish") return;
    if (hash.includes("access_token=") || hash.includes("error_code=")) {
      window.location.replace(`/auth/finish${hash}`);
    }
  }, []);
  return null;
}
