import type { Lesson, Season } from "@/lib/admin-queries";
import { Checkbox, Input, Select, Textarea } from "./ui";

const toPounds = (pence?: number) => (pence == null ? "" : (pence / 100).toFixed(pence % 100 ? 2 : 0));
const toDate = (v?: string | null) => (v ? v.slice(0, 10) : "");

/** Course form fields — used for both "new" and "edit". (Stored as a "season" in the database.) */
export function SeasonFields({ season }: { season?: Season }) {
  return (
    <>
      {season && <input type="hidden" name="id" value={season.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Module name" name="name" required placeholder="Guided Improv" defaultValue={season?.name} />
        <Input label="Subtitle (optional)" name="theme" placeholder="Shown on the checkout page" defaultValue={season?.theme ?? ""} />
      </div>
      <Textarea label="Description (optional)" name="description" defaultValue={season?.description ?? ""} hint="Shown on the homepage module card and on students' dashboards." />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="Price (£)" name="price" inputMode="decimal" required placeholder="40" defaultValue={toPounds(season?.price_pence)} />
        <Input
          label="Student limit (optional)"
          name="capacity"
          type="number"
          min={1}
          max={100000}
          defaultValue={season?.capacity ?? ""}
          hint="Leave empty for unlimited."
        />
        <Select
          label="Status"
          name="status"
          defaultValue={season?.status ?? "draft"}
          options={[
            { value: "draft", label: "Draft — hidden" },
            { value: "open", label: "Open — on sale" },
            { value: "closed", label: "Closed — not on sale (students keep access)" },
            { value: "archived", label: "Archived — retired" },
          ]}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Input
          label="Order on the homepage"
          name="position"
          type="number"
          min={0}
          defaultValue={season?.position ?? 0}
          hint="1 shows first, then 2…"
        />
        <Input
          label="Video access ends (optional)"
          name="access_ends_on"
          type="date"
          defaultValue={toDate(season?.access_ends_at)}
          hint="Leave empty for access that never expires."
        />
      </div>
      {season && (
        <Input label="Web address (slug)" name="slug" defaultValue={season.slug} hint="Used in links. Lowercase letters, numbers and dashes." />
      )}
    </>
  );
}

/** Lesson form fields — used for both "add" and "edit". */
export function LessonFields({ seasonId, lesson }: { seasonId: string; lesson?: Lesson }) {
  return (
    <>
      <input type="hidden" name="season_id" value={seasonId} />
      {lesson && <input type="hidden" name="id" value={lesson.id} />}
      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <Input label="Title" name="title" required defaultValue={lesson?.title} placeholder="Guided Improvisation" />
        <input type="hidden" name="phase" value={String(lesson?.phase ?? 1)} />
        <Input label="Order" name="position" type="number" min={0} defaultValue={lesson?.position ?? 0} className="w-24" />
      </div>
      <Textarea label="Description" name="description" defaultValue={lesson?.description ?? ""} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input
          label="Bunny Video ID"
          name="video_id"
          defaultValue={lesson?.video_id ?? ""}
          placeholder="1a2b3c4d-…"
          hint="From the video in Bunny Stream. Pasting its link also works."
        />
        <Input
          label="Length (minutes)"
          name="duration_minutes"
          inputMode="numeric"
          defaultValue={lesson?.duration_seconds ? String(Math.round(lesson.duration_seconds / 60)) : ""}
        />
        <Input
          label="Available from"
          name="available_from"
          type="date"
          defaultValue={toDate(lesson?.available_from)}
          hint="Empty = as soon as published."
        />
      </div>
      <Checkbox
        name="is_published"
        defaultChecked={lesson?.is_published ?? false}
        label="Published"
        hint="Only published lessons are visible to enrolled students."
      />
    </>
  );
}
