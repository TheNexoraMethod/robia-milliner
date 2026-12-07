import Link from "next/link";
import { redirect } from "next/navigation";
import { SITE_CONFIG } from "@/lib/content";
import { getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "@/app/(auth)/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Second line of defence after middleware: never render without a verified user.
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-forest-dark text-cream">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/dashboard" className="font-serif text-lg tracking-wide">
            {SITE_CONFIG.siteName}
            <span className="text-wood-light">.</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/dashboard" className="rounded-full px-3 py-2 text-sm text-cream/70 hover:bg-cream/10 hover:text-cream">
              Course
            </Link>
            <Link href="/dashboard/sessions" className="rounded-full px-3 py-2 text-sm text-cream/70 hover:bg-cream/10 hover:text-cream">
              1:1s
            </Link>
            <Link href="/dashboard/feedback" className="hidden rounded-full px-3 py-2 text-sm text-cream/70 hover:bg-cream/10 hover:text-cream sm:inline-block">
              Feedback
            </Link>
            <Link href="/" className="hidden rounded-full px-3 py-2 text-sm text-cream/70 hover:bg-cream/10 hover:text-cream md:inline-block">
              Main site
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-full border border-cream/25 px-4 py-2 text-xs uppercase tracking-[0.18em] text-cream transition-colors hover:border-cream hover:bg-cream/5"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
        {children}
      </main>
    </div>
  );
}
