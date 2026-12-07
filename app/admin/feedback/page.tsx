import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";

type FeedbackRow = {
  id: string;
  rating: number;
  moved_you: string | null;
  could_be_better: string | null;
  can_share: boolean;
  created_at: string;
  profile: { id: string; full_name: string | null; email: string } | null;
};

export default async function AdminFeedbackPage() {
  await requireAdmin();
  const { data, error } = await createAdminClient()
    .from("feedback")
    .select("id, rating, moved_you, could_be_better, can_share, created_at, profile:profiles(id, full_name, email)")
    .order("created_at", { ascending: false })
    .limit(200);

  const rows = (data ?? []) as unknown as FeedbackRow[];
  const average = rows.length ? rows.reduce((sum, r) => sum + r.rating, 0) / rows.length : null;

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Students" title="Feedback" />

      {error ? (
        <Card>
          <Empty>
            Feedback isn’t set up in the database yet — run <code>supabase/migrations/0004_feedback.sql</code> in
            Supabase → SQL Editor.
          </Empty>
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <Empty>No feedback yet. Students are asked for it once they’ve watched every lesson.</Empty>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Responses" value={String(rows.length)} />
            <Stat label="Average rating" value={average!.toFixed(1)} />
            <Stat label="OK to share" value={String(rows.filter((r) => r.can_share).length)} />
          </div>

          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={r.id} className="rounded-3xl border border-forest/10 bg-white/60 p-6 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-lg tracking-widest text-wood" aria-label={`${r.rating} out of 5`}>
                    {"★".repeat(r.rating)}
                    <span className="text-forest/20">{"★".repeat(5 - r.rating)}</span>
                  </p>
                  <div className="flex items-center gap-3 text-sm text-stone">
                    {r.can_share && <Badge status="paid" label="OK to share" />}
                    {formatDate(r.created_at)}
                  </div>
                </div>
                {r.moved_you && <Answer label="What moved them">{r.moved_you}</Answer>}
                {r.could_be_better && <Answer label="What could be better">{r.could_be_better}</Answer>}
                {r.profile && (
                  <p className="mt-4 text-sm text-stone">
                    —{" "}
                    <Link href={`/admin/clients/${r.profile.id}`} className="text-wood hover:underline">
                      {r.profile.full_name || r.profile.email}
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-forest p-6 text-cream">
      <p className="font-serif text-4xl">{value}</p>
      <p className="mt-1 text-[0.7rem] uppercase tracking-[0.18em] text-cream/60">{label}</p>
    </div>
  );
}

function Answer({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="text-[0.68rem] uppercase tracking-[0.18em] text-stone">{label}</p>
      <p className="mt-1 whitespace-pre-line leading-relaxed text-forest">{children}</p>
    </div>
  );
}
