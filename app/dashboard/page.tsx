import type { Metadata } from "next";
import { totalCredits } from "@/lib/session-kinds";
import { formatPrice, getOpenModules } from "@/lib/modules";
import { startBundleCheckout, startCheckout } from "@/app/(auth)/checkout/actions";
import Link from "next/link";
import { formatDuration, getMyCourses } from "@/lib/course";
import { requireUser } from "@/lib/auth";
import { getMySessions } from "@/lib/student-sessions";
import AccentHeading from "@/components/ui/AccentHeading";
import LocalTime from "@/components/ui/LocalTime";
import { COURSE_BUNDLE, PRIVATE_SESSIONS } from "@/lib/content";

export const metadata: Metadata = { title: "My course — Robia Milliner" };

export default async function DashboardPage() {
  const { profile } = await requireUser("/dashboard");

  const [courses, sessions, modules] = await Promise.all([getMyCourses(), getMySessions(), getOpenModules()]);
  const ownedIds = new Set(courses.map((c) => c.id));
  const locked = modules.filter((m) => !ownedIds.has(m.id));
  const allLessons = courses.flatMap((c) => c.lessons);
  const allWatched = allLessons.length > 0 && allLessons.every((l) => l.completed);
  const firstName = profile.fullName?.split(" ")[0] ?? "dancer";
  const credits = totalCredits(sessions.credits);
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
        <div className="space-y-6 lg:col-span-3">
          {courses.length === 0 && (
            <section className="rounded-[2rem] bg-cream-dark p-8 sm:p-10">
              <p className="eyebrow mb-4 text-wood">{COURSE_BUNDLE.courseName}</p>
              <h2 className="mb-4 font-serif text-2xl text-forest sm:text-3xl">No modules unlocked yet</h2>
              <p className="max-w-xl leading-relaxed text-stone">
                Unlock a module below, or all four, and your videos will appear right here.
              </p>
            </section>
          )}

          {courses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}

          {allWatched && (
            <Link
              href="/dashboard/feedback"
              className="flex items-center justify-between gap-4 rounded-2xl bg-wood px-6 py-4 text-cream transition-colors hover:bg-wood-light"
            >
              <span>
                <span className="block font-serif text-xl">You’ve watched every video ✦</span>
                <span className="text-sm text-cream/80">How did it feel? Share your feedback with Robia.</span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          )}

          {locked.length > 0 && <LockedModules modules={locked} ownsNone={courses.length === 0} />}
        </div>

        {/* Private sessions */}
        <section className="flex flex-col self-start rounded-[2rem] border border-forest/15 bg-cream p-8 lg:col-span-2">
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

type Course = Awaited<ReturnType<typeof getMyCourses>>[number];
type LockedModule = Awaited<ReturnType<typeof getOpenModules>>[number];

function CourseCard({ course }: { course: Course }) {
  const total = course.lessons.length;
  const watched = course.lessons.filter((l) => l.completed).length;
  const upNext = course.lessons.find((l) => !l.completed) ?? course.lessons[0];

  return (
    <article className="rounded-[2rem] bg-forest p-8 text-cream sm:p-10">
      <p className="eyebrow mb-4 text-wood-light">Your module</p>
      <h2 className="mb-2 font-serif text-3xl">{course.name}</h2>
      {course.theme && <p className="mb-4 italic text-cream/80">{course.theme}</p>}
      {course.description && (
        <p className="mb-6 whitespace-pre-line text-sm leading-relaxed text-cream/70">{course.description}</p>
      )}

      {total === 0 ? (
        <p className="text-sm text-cream/50">Your videos will appear here soon.</p>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-cream/60">
              {watched} of {total} video{total === 1 ? "" : "s"} watched
            </p>
            {upNext && (
              <Link href={`/dashboard/lessons/${upNext.id}`} className="btn-primary">
                {watched === 0 ? "Start" : watched === total ? "Watch again" : "Continue"}{" "}
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          <ol className="divide-y divide-cream/10 border-y border-cream/10">
            {course.lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/dashboard/lessons/${l.id}`}
                  className="flex items-center gap-4 py-4 transition-colors hover:text-wood-light"
                >
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs ${
                      l.completed ? "bg-wood-light text-forest-dark" : "border border-cream/30"
                    }`}
                    aria-label={l.completed ? "Watched" : "Not watched yet"}
                  >
                    {l.completed ? "✓" : "▶"}
                  </span>
                  <span className="flex-1 font-serif text-lg">{l.title}</span>
                  {formatDuration(l.duration_seconds) && (
                    <span className="text-xs text-cream/50">{formatDuration(l.duration_seconds)}</span>
                  )}
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
    </article>
  );
}

/** Modules the student doesn't have yet, with buttons to unlock them. */
function LockedModules({ modules, ownsNone }: { modules: LockedModule[]; ownsNone: boolean }) {
  return (
    <section className="rounded-[2rem] border border-forest/15 bg-cream p-8 sm:p-10">
      <p className="eyebrow mb-4 text-wood">{ownsNone ? "The modules" : "Unlock more"}</p>
      <ul className="divide-y divide-forest/10">
        {modules.map((m) => (
          <li key={m.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-xl text-forest">
                <span aria-hidden="true">🔒 </span>
                {m.name}
              </p>
              {m.description && <p className="mt-1 max-w-md text-sm text-stone">{m.description}</p>}
            </div>
            <form action={startCheckout} className="flex flex-shrink-0 items-center gap-4">
              <input type="hidden" name="season_id" value={m.id} />
              <span className="text-forest">{formatPrice(m.price_pence, m.currency)}</span>
              <button
                type="submit"
                className="rounded-full border border-forest/25 px-4 py-2 text-xs uppercase tracking-[0.18em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                Unlock
              </button>
            </form>
          </li>
        ))}
      </ul>

      {ownsNone && (
        <form action={startBundleCheckout} className="mt-6 rounded-2xl bg-forest p-6 text-cream">
          <p className="font-serif text-2xl">All four modules — {COURSE_BUNDLE.priceLabel}</p>
          <p className="mb-5 mt-1 text-sm text-cream/70">
            Includes a {COURSE_BUNDLE.consultationMinutes}-minute 1:1 consultation with Robia. Bundle price only when
            bought together.
          </p>
          <button type="submit" className="btn-primary">
            Unlock all four <span aria-hidden="true">→</span>
          </button>
        </form>
      )}
    </section>
  );
}
