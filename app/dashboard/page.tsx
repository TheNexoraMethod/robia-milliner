import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { getMySessions } from "@/lib/student-sessions";
import AccentHeading from "@/components/ui/AccentHeading";
import LocalTime from "@/components/ui/LocalTime";
import { PRIVATE_SESSIONS } from "@/lib/content";

export const metadata: Metadata = { title: "My course — Robia Milliner" };

type EnrollmentRow = {
  id: string;
  season: { name: string; theme: string | null; description: string | null } | null;
};

export default async function DashboardPage() {
  const { profile } = await requireUser("/dashboard");

  const supabase = await createClient();
  const [{ data }, sessions] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id, season:seasons(name, theme, description)")
      .eq("status", "paid")
      .order("paid_at", { ascending: false }),
    getMySessions(),
  ]);

  const enrollments = (data ?? []) as unknown as EnrollmentRow[];
  const firstName = profile.fullName?.split(" ")[0] ?? "dancer";
  const credits = sessions.credits.session + sessions.credits.consultation;
  const next = sessions.upcoming[0];

  return (
    <div className="space-y-10">
      {profile.role === "admin" && (
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-2xl bg-wood px-6 py-4 text-cream transition-colors hover:bg-wood-light"
        >
          <span>You’re an admin — manage clients, the course and private sessions.</span>
          <span aria-hidden="true">Admin →</span>
        </Link>
      )}

      <header>
        <p className="eyebrow mb-5 text-wood">Your student area</p>
        <h1 className="font-serif text-4xl leading-tight text-forest sm:text-5xl">
          <AccentHeading text={`Welcome, ${firstName}`} />
        </h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Course */}
        <div className="lg:col-span-3">
          {enrollments.length === 0 ? (
            <section className="h-full rounded-[2rem] bg-cream-dark p-8 sm:p-10">
              <p className="eyebrow mb-4 text-wood">The course</p>
              <h2 className="mb-4 font-serif text-2xl text-forest sm:text-3xl">You’re not on the course yet</h2>
              <p className="mb-8 max-w-xl leading-relaxed text-stone">
                Join the Two-Phase Online Dance Course and your videos will appear right here.
              </p>
              <Link href="/#pricing" className="btn-primary">
                See the course <span aria-hidden="true">→</span>
              </Link>
            </section>
          ) : (
            enrollments.map((e) => (
              <article key={e.id} className="h-full rounded-[2rem] bg-forest p-8 text-cream sm:p-10">
                <p className="eyebrow mb-4 text-wood-light">Your course</p>
                <h2 className="mb-2 font-serif text-3xl">{e.season?.name}</h2>
                {e.season?.theme && <p className="mb-4 italic text-cream/80">{e.season.theme}</p>}
                {e.season?.description && (
                  <p className="mb-6 text-sm leading-relaxed text-cream/70">{e.season.description}</p>
                )}
                <p className="text-sm text-cream/50">Your lessons will appear here soon.</p>
              </article>
            ))
          )}
        </div>

        {/* Private sessions */}
        <section className="flex flex-col rounded-[2rem] border border-forest/15 bg-cream p-8 lg:col-span-2">
          <p className="eyebrow mb-4 text-wood">Private 1:1 sessions</p>
          {next ? (
            <>
              <p className="text-sm text-stone">Next session</p>
              <p className="mb-4 font-serif text-2xl text-forest">
                <LocalTime iso={next.slot!.starts_at} showZone />
              </p>
            </>
          ) : (
            <p className="mb-4 font-serif text-2xl text-forest">
              {credits > 0 ? `${credits} session${credits === 1 ? "" : "s"} ready to book` : "Personal time with Robia"}
            </p>
          )}
          <p className="mb-8 flex-1 text-sm leading-relaxed text-stone">
            {credits > 0
              ? "Pick a time that suits you from Robia’s calendar."
              : PRIVATE_SESSIONS.packages.map((p) => `${p.name} ${p.priceLabel}`).join(" · ")}
          </p>
          <Link href="/dashboard/sessions" className="btn-forest">
            {credits > 0 ? "Book a time" : sessions.hasAny ? "Manage sessions" : "See options"}
          </Link>
        </section>
      </div>
    </div>
  );
}
