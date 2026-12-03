import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "@/app/(auth)/actions";
import AdminNav from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Admin — Robia Milliner",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-forest-dark text-cream">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/admin" className="font-serif text-lg tracking-wide">
              Studio<span className="text-wood-light">.</span>
              <span className="ml-3 hidden text-xs uppercase tracking-[0.2em] text-cream/50 sm:inline">
                Admin
              </span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden text-sm text-cream/60 md:inline">{profile.email}</span>
              <Link href="/" className="hidden rounded-full px-3 py-2 text-sm text-cream/70 hover:bg-cream/10 hover:text-cream sm:inline-block">
                View site
              </Link>
              <form action={signOut}>
                <button className="rounded-full border border-cream/25 px-4 py-2 text-xs uppercase tracking-[0.18em] hover:border-cream hover:bg-cream/5">
                  Log out
                </button>
              </form>
            </div>
          </div>
          <div className="pb-3">
            <AdminNav />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        {children}
      </main>
    </div>
  );
}
