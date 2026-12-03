"use server";

import { revalidatePath } from "next/cache";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f-]{36}$/i;

/** Mark a lesson as watched (or not). Uses the student's own login, so RLS applies. */
export async function setLessonCompleted(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const lessonId = String(formData.get("lesson_id") ?? "");
  const completed = formData.get("completed") === "true";
  if (!UUID_RE.test(lessonId)) return;

  const supabase = await createClient();
  await supabase.from("lesson_progress").upsert(
    {
      user_id: user.id,
      lesson_id: lessonId,
      completed_at: completed ? new Date().toISOString() : null,
    },
    { onConflict: "user_id,lesson_id" }
  );

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/lessons/${lessonId}`);
}
