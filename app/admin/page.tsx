import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getClients, getRecentEnrollments, getSeasonsWithStats } from "@/lib/admin-queries";
import { Badge, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";

export default async function AdminOverviewPage() {
  const { profile } = await requireAdmin();
  const [seasons, clients, recent] = await Promise.all([
    getSeasonsWithStats(),
    getClients(),
    getRecentEnrollments(),
  ]);

  const activeSeasons = seasons.filter((s) => s.status === "open" || s.status === "closed");
  const students = clients.filter((c) => c.role === "student");
  const withAccess = students.filter((c) => c.enrollments.some((e) => e.status === "paid"));

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Overview" title={`Hello, ${profile.fullName?.split(" ")[0] ?? "Robia"}`}>
        <Link href="/admin/clients#add" className="btn-primary">
          + Add a client
        </Link>
      </PageHeader>

      {/* Headline numbers */}
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Clients with access", value: withAccess.length },
          { label: "Total client accounts", value: students.length },
          { label: "Seasons", value: seasons.length },
        ].map((s) => (
          <div key={s.label} className="flex flex-col rounded-3xl bg-forest p-6 text-cream">
            <dt className="order-2 mt-2 text-xs uppercase tracking-[0.18em] text-cream/60">{s.label}</dt>
            <dd className="order-1 font-serif text-5xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card title="Current seasons" action={<Link href="/admin/seasons" className="text-sm text-wood underline-offset-4 hover:underline">All seasons</Link>}>
          {activeSeasons.length === 0 ? (
            <Empty>
              No open season. <Link href="/admin/seasons" className="text-wood underline">Create or open one</Link>.
            </Empty>
          ) : (
            <ul className="space-y-5">
              {activeSeasons.map((s) => {
                const pct = Math.min(100, Math.round((s.placesTaken / s.capacity) * 100));
                return (
                  <li key={s.id}>
                    <Link href={`/admin/seasons/${s.id}`} className="group block">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="font-serif text-xl text-forest group-hover:text-wood">{s.name}</span>
                        <Badge status={s.status} />
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-cream-darker">
                        <div className="h-full rounded-full bg-forest" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-2 text-sm text-stone">
                        {s.placesTaken} of {s.capacity} places taken · {s.lessonCount} lesson{s.lessonCount === 1 ? "" : "s"}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Recent activity" action={<Link href="/admin/clients" className="text-sm text-wood underline-offset-4 hover:underline">All clients</Link>}>
          {recent.length === 0 ? (
            <Empty>No enrolments yet. Add your first client to get started.</Empty>
          ) : (
            <ul className="divide-y divide-forest/10">
              {recent.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/clients/${e.profile?.id}`} className="block truncate text-forest hover:text-wood">
                      {e.profile?.full_name || e.profile?.email}
                    </Link>
                    <p className="text-xs text-stone">
                      {e.season?.name} · {formatDate(e.paid_at ?? e.created_at)}
                    </p>
                  </div>
                  <Badge status={e.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
