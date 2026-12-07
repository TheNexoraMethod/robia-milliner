import type { Metadata } from "next";
import Link from "next/link";
import { formatDuration, getMyCourses } from "@/lib/course";
import { requireUser } from "@/lib/auth";
import { getMySessions } from "@/lib/student-sessions";
import AccentHeading from "@/components/ui/AccentHeading";
import LocalTime from "@/components/ui/LocalTime";
import { PHASES_CONTENT, PRIVATE_SESSIONS } from "@/lib/content";

export const metadata: Metadata = { title: "My course — Robia Milliner" };

export default async function DashboardPage() {
  const { profile } = await requireUser("/dashboard");

  const [courses, sessions] = await Promise.all([getMyCourses(), getMySessions()]);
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
          {courses.length === 0 ? (
            <section className="h-full rounded-[2rem] bg-cream-dark p-8 sm:p-10">
              <p className="eyebrow mb-4 text-wood">The course</p>
              <h2 className="mb-4 font-serif text-2xl text-forest sm:text-3xl">You’re not on the course yet</h2>
              <p className="mb-8 max-w-xl leading-relaxed text-stone">
                Join The Space In-Between and your videos will appear right here.
              </p>
              <Link href="/#pricing" className="btn-primary">
                See the course <span aria-hidden="true">→</span>
              </Link>
            </section>
          ) : (
            courses.map((c) => <CourseCard key={c.id} course={c} />)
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

type Course = Awaited<ReturnType<typeof getMyCourses>>[number];

function CourseCard({ course }: { course: Course }) {
  const total = course.lessons.length;
  const watched = course.lessons.filter((l) => l.completed).length;
  const upNext = course.lessons.find((l) => !l.completed) ?? course.lessons[0];
  const phases = [...new Set(course.lessons.map((l) => l.phase))];

  return (
    <article className="h-full rounded-[2rem] bg-forest p-8 text-cream sm:p-10">
      <p className="eyebrow mb-4 text-wood-light">Your course</p>
      <h2 className="mb-2 font-serif text-3xl">{course.name}</h2>
      {course.theme && <p className="mb-4 italic text-cream/80">{course.theme}</p>}
      {course.description && <p className="mb-6 text-sm leading-relaxed text-cream/70">{course.description}</p>}

      {total === 0 ? (
        <p className="text-sm text-cream/50">Your lessons will appear here soon.</p>
      ) : (
        <>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-cream/60">
              {watched} of {total} lesson{total === 1 ? "" : "s"} watched
            </p>
            {upNext && (
              <Link href={`/dashboard/lessons/${upNext.id}`} className="btn-primary">
                {watched === 0 ? "Start the course" : watched === total ? "Watch again" : "Continue"}{" "}
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          <div className="space-y-8">
            {phases.map((phase) => (
              <section key={phase}>
                <h3 className="eyebrow mb-3 text-wood-light">
                  Phase {phase}
                  {PHASES_CONTENT.phases[phase - 1]?.title && ` · ${PHASES_CONTENT.phases[phase - 1].title}`}
                </h3>
                <ol className="divide-y divide-cream/10 border-y border-cream/10">
                  {course.lessons
                    .filter((l) => l.phase === phase)
                    .map((l) => (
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
              </section>
            ))}
          </div>

          {watched === total && (
            <Link
              href="/dashboard/feedback"
              className="mt-8 flex items-center justify-between gap-4 rounded-2xl bg-cream/10 px-6 py-4 transition-colors hover:bg-cream/15"
            >
              <span>
                <span className="block font-serif text-xl">You’ve watched every lesson ✦</span>
                <span className="text-sm text-cream/60">How did it feel? Share your feedback with Robia.</span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </>
      )}
    </article>
  );
}
