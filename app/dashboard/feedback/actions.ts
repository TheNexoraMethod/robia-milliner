"use server";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { notifyAdmin } from "@/lib/email";
import type { FormState } from "@/app/(auth)/actions";

function text(fd: FormData, name: string) {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim().slice(0, 2000) : "";
}

export async function submitFeedback(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please log in again." };

  const rating = Number.parseInt(text(fd, "rating"), 10);
  const movedYou = text(fd, "moved_you");
  const couldBeBetter = text(fd, "could_be_better");
  const canShare = fd.get("can_share") === "on";
  const values = { rating: String(rating || ""), moved_you: movedYou, could_be_better: couldBeBetter };

  if (!(rating >= 1 && rating <= 5)) return { error: "Choose a rating from 1 to 5.", values };

  const supabase = await createClient();

  // Stop accidental double-sends.
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await supabase
    .from("feedback")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", since);
  if (count) return { success: "Thank you — your feedback is already with Robia." };

  const { error } = await supabase.from("feedback").insert({
    user_id: user.id,
    rating,
    moved_you: movedYou || null,
    could_be_better: couldBeBetter || null,
    can_share: canShare,
  });
  if (error) return { error: "Something went wrong sending that. Please try again.", values };

  await notifyAdmin(`New feedback: ${"★".repeat(rating)}${"☆".repeat(5 - rating)}`, [
    `From: ${user.email ?? "a student"}`,
    movedYou && `What moved them: ${movedYou}`,
    couldBeBetter && `What could be better: ${couldBeBetter}`,
    canShare ? "Happy for it to be shared as a testimonial (first name only)." : "Not for sharing.",
  ].filter(Boolean) as string[]);

  return { success: "Thank you — your feedback is with Robia." };
}
