import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import AccentHeading from "@/components/ui/AccentHeading";

export const metadata: Metadata = { title: "My course — Robia Milliner" };

type EnrollmentRow = {
  id: string;
  status: "pending" | "paid" | "refunded" | "cancelled";
  paid_at: string | null;
  season: { name: string; theme: string | null; description: string | null } | null;
};

export default async function DashboardPage() {
  const { profile } = await requireUser("/dashboard");

  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("id, status, paid_at, season:seasons(name, theme, description)")
    .eq("status", "paid")
    .order("paid_at", { ascending: false });

  const enrollments = (data ?? []) as unknown as EnrollmentRow[];
  const firstName = profile.fullName?.split(" ")[0] ?? "dancer";

  return (
    <div>
      {profile.role === "admin" && (
        <Link
          href="/admin"
          className="mb-8 flex items-center justify-between rounded-2xl bg-wood px-6 py-4 text-cream transition-colors hover:bg-wood-light"
        >
          <span>You’re an admin — manage clients, seasons and lessons.</span>
          <span aria-hidden="true">Admin →</span>
        </Link>
      )}

      <header className="mb-12">
        <p className="eyebrow mb-5 text-wood">Your student area</p>
        <h1 className="font-serif text-4xl leading-tight text-forest sm:text-5xl">
          <AccentHeading text={`Welcome, ${firstName}`} />
        </h1>
      </header>

      {enrollments.length === 0 ? (
        <section className="rounded-[2rem] bg-cream-dark p-8 sm:p-12">
          <h2 className="mb-4 font-serif text-2xl text-forest sm:text-3xl">
            No active season on your account
          </h2>
          <p className="mb-8 max-w-xl leading-relaxed text-stone">
            Once your place is confirmed, your course videos and 1:1 booking will
            appear right here. If you think this is a mistake, get in touch.
          </p>
          <Link href="/#pricing" className="btn-primary">
            See this season <span aria-hidden="true">→</span>
          </Link>
        </section>
      ) : (
        <section className="grid gap-6 md:grid-cols-2">
          {enrollments.map((e) => (
            <article key={e.id} className="rounded-[2rem] bg-forest p-8 text-cream sm:p-10">
              <p className="eyebrow mb-4 text-wood-light">Enrolled</p>
              <h2 className="mb-2 font-serif text-3xl">{e.season?.name}</h2>
              {e.season?.theme && <p className="mb-4 italic text-cream/80">{e.season.theme}</p>}
              {e.season?.description && <p className="mb-6 text-sm leading-relaxed text-cream/70">{e.season.description}</p>}
              <p className="text-sm text-cream/50">Your lessons will appear here soon.</p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
