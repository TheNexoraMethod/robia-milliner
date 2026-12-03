import type { Lesson, Season } from "@/lib/admin-queries";
import { Checkbox, Input, Select, Textarea } from "./ui";

const toPounds = (pence?: number) => (pence == null ? "" : (pence / 100).toFixed(pence % 100 ? 2 : 0));
const toDate = (v?: string | null) => (v ? v.slice(0, 10) : "");

/** Season form fields — used for both "new" and "edit". */
export function SeasonFields({ season }: { season?: Season }) {
  return (
    <>
      {season && <input type="hidden" name="id" value={season.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Season name" name="name" required placeholder="Spring 2027" defaultValue={season?.name} />
        <Input label="Theme (optional)" name="theme" placeholder="e.g. Roots & Rhythm" defaultValue={season?.theme ?? ""} />
      </div>
      <Textarea label="Description (optional)" name="description" defaultValue={season?.description ?? ""} hint="Shown to enrolled students on their dashboard." />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="Price (£)" name="price" inputMode="decimal" required placeholder="200" defaultValue={toPounds(season?.price_pence)} />
        <Input label="Places (capacity)" name="capacity" type="number" min={1} max={500} required defaultValue={season?.capacity ?? 10} />
        <Select
          label="Status"
          name="status"
          defaultValue={season?.status ?? "draft"}
          options={[
            { value: "draft", label: "Draft — hidden" },
            { value: "open", label: "Open — taking clients" },
            { value: "closed", label: "Closed — running, no new clients" },
            { value: "archived", label: "Archived — finished" },
          ]}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="Starts" name="starts_on" type="date" defaultValue={toDate(season?.starts_on)} />
        <Input label="Ends" name="ends_on" type="date" defaultValue={toDate(season?.ends_on)} />
        <Input
          label="Video access ends"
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
      <div className="grid gap-5 sm:grid-cols-[1fr_auto_auto]">
        <Input label="Title" name="title" required defaultValue={lesson?.title} placeholder="Guided Improvisation" />
        <Select
          label="Phase"
          name="phase"
          defaultValue={String(lesson?.phase ?? 1)}
          options={[
            { value: "1", label: "Phase 1" },
            { value: "2", label: "Phase 2" },
            { value: "3", label: "Phase 3" },
          ]}
        />
        <Input label="Order" name="position" type="number" min={0} defaultValue={lesson?.position ?? 0} className="w-24" />
      </div>
      <Textarea label="Description" name="description" defaultValue={lesson?.description ?? ""} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input
          label="Video ID"
          name="video_id"
          defaultValue={lesson?.video_id ?? ""}
          hint="Filled in once video hosting is connected (next stage)."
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
