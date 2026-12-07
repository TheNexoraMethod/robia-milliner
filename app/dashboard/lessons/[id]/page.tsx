import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { formatDuration, getLessonForStudent } from "@/lib/course";
import { signedEmbedUrl } from "@/lib/bunny";
import { PHASES_CONTENT } from "@/lib/content";
import { setLessonCompleted } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lesson — Robia Milliner",
  robots: { index: false, follow: false },
};

const UUID_RE = /^[0-9a-f-]{36}$/i;

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { profile } = await requireUser(`/dashboard/lessons/${id}`);
  const data = await getLessonForStudent(id, profile.role === "admin");
  if (!data) notFound();

  const { lesson, courseName, previous, next, isPublished } = data;
  // The signed link is created only here, after the access checks above.
  const embedUrl = lesson.video_id ? signedEmbedUrl(lesson.video_id) : null;
  const phaseTitle = PHASES_CONTENT.phases[lesson.phase - 1]?.title;
  const duration = formatDuration(lesson.duration_seconds);

  return (
    <div className="space-y-8">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-stone hover:text-forest">
        <span aria-hidden="true">←</span> {courseName}
      </Link>

      {!isPublished && (
        <p className="rounded-2xl bg-wood px-5 py-3 text-sm text-cream">
          Admin preview — this lesson isn’t published, so students can’t see it yet.
        </p>
      )}

      <header>
        <p className="eyebrow mb-4 text-wood">
          Phase {lesson.phase}
          {phaseTitle && ` · ${phaseTitle}`}
          {duration && ` · ${duration}`}
        </p>
        <h1 className="font-serif text-4xl leading-tight text-forest sm:text-5xl">{lesson.title}</h1>
      </header>

      {/* Player */}
      <div className="overflow-hidden rounded-[1.5rem] bg-forest-dark shadow-[0_30px_60px_-30px_rgba(30,51,32,0.6)]">
        <div className="relative aspect-video w-full">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={lesson.title}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-cream">
              <p className="font-serif text-2xl">Video coming soon</p>
              <p className="max-w-sm text-sm text-cream/60">
                {profile.role === "admin"
                  ? lesson.video_id
                    ? "Video hosting isn’t connected yet — add BUNNY_LIBRARY_ID and BUNNY_TOKEN_KEY in Vercel, then redeploy."
                    : "Add the Bunny Video ID to this lesson in Admin → Course & lessons."
                  : "This video is being prepared. Check back soon."}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        {lesson.description ? (
          <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-stone">{lesson.description}</p>
        ) : (
          <span />
        )}

        <form action={setLessonCompleted} className="flex-shrink-0">
          <input type="hidden" name="lesson_id" value={lesson.id} />
          <input type="hidden" name="completed" value={lesson.completed ? "false" : "true"} />
          <button type="submit" className={lesson.completed ? "btn-ghost-dark" : "btn-forest"}>
            {lesson.completed ? "✓ Watched — mark as not watched" : "Mark as watched"}
          </button>
        </form>
      </div>

      {lesson.completed && !next && (
        <Link
          href="/dashboard/feedback"
          className="flex items-center justify-between gap-4 rounded-2xl bg-forest px-6 py-5 text-cream transition-colors hover:bg-forest-light"
        >
          <span>
            <span className="block font-serif text-xl">That’s the last lesson ✦</span>
            <span className="text-sm text-cream/70">How did the course feel? Share your feedback with Robia.</span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      {(previous || next) && (
        <nav aria-label="More lessons" className="grid gap-4 border-t border-forest/15 pt-8 sm:grid-cols-2">
          {previous ? (
            <Link href={`/dashboard/lessons/${previous.id}`} className="rounded-2xl border border-forest/15 p-5 hover:border-forest/40">
              <span className="text-xs uppercase tracking-[0.18em] text-stone">← Previous</span>
              <span className="mt-1 block font-serif text-xl text-forest">{previous.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/dashboard/lessons/${next.id}`} className="rounded-2xl border border-forest/15 p-5 text-right hover:border-forest/40">
              <span className="text-xs uppercase tracking-[0.18em] text-stone">Next →</span>
              <span className="mt-1 block font-serif text-xl text-forest">{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
