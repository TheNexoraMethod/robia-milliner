import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Student-side course queries. These use the student's own login, so the
 * database rules (RLS) decide what they can see: only published lessons of a
 * course they have paid for (admins can see everything).
 */

export type StudentLesson = {
  id: string;
  season_id: string;
  phase: number;
  position: number;
  title: string;
  description: string | null;
  video_id: string | null;
  duration_seconds: number | null;
  completed: boolean;
};

export type StudentCourse = {
  id: string;
  name: string;
  theme: string | null;
  description: string | null;
  lessons: StudentLesson[];
};

const LESSON_FIELDS = "id, season_id, phase, position, title, description, video_id, duration_seconds";

type LessonRow = Omit<StudentLesson, "completed">;

async function completedIds(lessonIds: string[]) {
  if (lessonIds.length === 0) return new Set<string>();
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .in("lesson_id", lessonIds)
    .not("completed_at", "is", null);
  return new Set((data ?? []).map((r) => r.lesson_id as string));
}

/** Courses the signed-in student has paid for, with their lessons in order. */
export async function getMyCourses(): Promise<StudentCourse[]> {
  const supabase = await createClient();
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("season:seasons(id, name, theme, description, position)")
    .eq("status", "paid")
    .order("paid_at", { ascending: false });

  const courses = (enrollments ?? [])
    .map((e) => e.season as unknown as (Omit<StudentCourse, "lessons"> & { position: number }) | null)
    .filter((s): s is Omit<StudentCourse, "lessons"> & { position: number } => Boolean(s))
    .sort((a, b) => a.position - b.position);
  if (courses.length === 0) return [];

  const { data: lessons } = await supabase
    .from("lessons")
    .select(LESSON_FIELDS)
    .in("season_id", courses.map((c) => c.id))
    .eq("is_published", true)
    .order("phase")
    .order("position");

  const rows = (lessons ?? []) as LessonRow[];
  const done = await completedIds(rows.map((l) => l.id));

  return courses.map((c) => ({
    ...c,
    lessons: rows.filter((l) => l.season_id === c.id).map((l) => ({ ...l, completed: done.has(l.id) })),
  }));
}

/**
 * One lesson plus its neighbours, or null if the student can't see it.
 * Admins can open any lesson (including unpublished ones) to preview it.
 */
export async function getLessonForStudent(lessonId: string, isAdmin: boolean) {
  const supabase = await createClient();
  const { data: lesson } = await supabase
    .from("lessons")
    .select(`${LESSON_FIELDS}, is_published, season:seasons(name)`)
    .eq("id", lessonId)
    .maybeSingle();
  if (!lesson) return null;

  // Belt and braces: RLS already hides lessons from people who haven't paid.
  if (!isAdmin) {
    const { data: hasAccess } = await supabase.rpc("has_season_access", { p_season_id: lesson.season_id });
    if (!hasAccess || !lesson.is_published) return null;
  }

  let siblingsQuery = supabase
    .from("lessons")
    .select("id, title, phase, position")
    .eq("season_id", lesson.season_id)
    .order("phase")
    .order("position");
  if (!isAdmin || lesson.is_published) siblingsQuery = siblingsQuery.eq("is_published", true);
  const { data: siblings } = await siblingsQuery;

  const list = (siblings ?? []) as { id: string; title: string }[];
  const index = list.findIndex((l) => l.id === lesson.id);
  const done = await completedIds([lesson.id]);

  return {
    lesson: { ...(lesson as unknown as LessonRow), completed: done.has(lesson.id) },
    isPublished: lesson.is_published as boolean,
    courseName: (lesson.season as unknown as { name: string } | null)?.name ?? "Your course",
    previous: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
  };
}

export function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ""}`.trim();
}
