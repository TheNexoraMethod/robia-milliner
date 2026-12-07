import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getSeason } from "@/lib/admin-queries";
import { deleteLesson, saveLesson, saveSeason } from "@/app/admin/actions";
import { Badge, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";
import EditForm from "@/components/admin/EditForm";
import ActionForm from "@/components/admin/ActionForm";
import { LessonFields, SeasonFields } from "@/components/admin/fields";

export default async function SeasonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { created } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const data = await getSeason(id);
  if (!data) notFound();
  const { season, lessons, placesTaken } = data;

  return (
    <div className="space-y-8">
      <Link href="/admin/courses" className="text-sm text-wood underline-offset-4 hover:underline">
        ← All modules
      </Link>

      <PageHeader eyebrow="Module" title={season.name}>
        <div className="flex items-center gap-3">
          <Badge status={season.status} />
          <Link href={`/admin/clients?season=${season.id}`} className="btn-ghost-dark !px-5 !py-3">
            {placesTaken}{season.capacity != null ? `/${season.capacity}` : ""} students →
          </Link>
        </div>
      </PageHeader>

      {created && (
        <p role="status" className="rounded-2xl bg-forest/10 px-5 py-4 text-sm text-forest">
          Module created. Add its videos below, then set the status to “Open” when you’re ready.
        </p>
      )}

      {/* Lessons */}
      <Card title="Lessons">
        {lessons.length === 0 ? (
          <Empty>No lessons yet. Add the first one below.</Empty>
        ) : (
          <ul className="space-y-3">
            {lessons.map((lesson) => (
              <li key={lesson.id}>
                <details className="group rounded-2xl border border-forest/10 bg-cream/60 open:bg-cream">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-wood">
                        Video {lesson.position}
                        {lesson.available_from && ` · from ${formatDate(lesson.available_from)}`}
                      </p>
                      <p className="font-serif text-xl text-forest">{lesson.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge status={lesson.is_published ? "published" : "hidden"} />
                      {!lesson.video_id && <Badge status="pending" label="No video" />}
                      <span className="text-forest transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </div>
                  </summary>
                  <div className="border-t border-forest/10 p-5">
                    <EditForm action={saveLesson} submitLabel="Save lesson">
                      <LessonFields seasonId={season.id} lesson={lesson} />
                    </EditForm>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-4">
                      <Link href={`/dashboard/lessons/${lesson.id}`} target="_blank" className="text-sm text-wood hover:underline">
                        Preview as a student ↗
                      </Link>
                      <ActionForm
                        action={deleteLesson}
                        fields={{ id: lesson.id }}
                        label="Delete lesson"
                        variant="danger"
                        confirm={`Delete “${lesson.title}”? Students' progress on it will be lost.`}
                      />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 border-t border-forest/10 pt-8">
          <h3 className="mb-5 font-serif text-xl text-forest">Add a lesson</h3>
          <EditForm action={saveLesson} submitLabel="Add lesson" resetOnSuccess>
            <LessonFields seasonId={season.id} />
          </EditForm>
        </div>
      </Card>

      {/* Settings */}
      <Card title="Module settings">
        <EditForm action={saveSeason} submitLabel="Save module">
          <SeasonFields season={season} />
        </EditForm>
      </Card>
    </div>
  );
}
