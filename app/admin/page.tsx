import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getBookings, getClients, getRecentEnrollments, getSeasonsWithStats } from "@/lib/admin-queries";
import { Badge, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";
import LocalTime from "@/components/ui/LocalTime";

export default async function AdminOverviewPage() {
  const { profile } = await requireAdmin();
  const [courses, clients, recent, bookings] = await Promise.all([
    getSeasonsWithStats(),
    getClients(),
    getRecentEnrollments(),
    getBookings(),
  ]);

  const activeCourses = courses.filter((s) => s.status === "open" || s.status === "closed");
  const students = clients.filter((c) => c.role === "student");
  const withAccess = students.filter((c) => c.enrollments.some((e) => e.status === "paid"));
  const upcoming = bookings.filter(
    (b) => b.status === "booked" && new Date(b.slot!.starts_at).getTime() > Date.now() - 3600_000
  );

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Overview" title={`Hello, ${profile.fullName?.split(" ")[0] ?? "Robia"}`}>
        <Link href="/admin/sessions#availability" className="btn-primary">
          + Add free times
        </Link>
      </PageHeader>

      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Students with a module", value: withAccess.length },
          { label: "Upcoming 1:1 bookings", value: upcoming.length },
          { label: "Client accounts", value: students.length },
        ].map((s) => (
          <div key={s.label} className="flex flex-col rounded-3xl bg-forest p-6 text-cream">
            <dt className="order-2 mt-2 text-xs uppercase tracking-[0.18em] text-cream/60">{s.label}</dt>
            <dd className="order-1 font-serif text-5xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card
          title="Next 1:1 sessions"
          action={<Link href="/admin/sessions" className="text-sm text-wood underline-offset-4 hover:underline">All bookings</Link>}
        >
          {upcoming.length === 0 ? (
            <Empty>No upcoming bookings.</Empty>
          ) : (
            <ul className="divide-y divide-forest/10">
              {upcoming.slice(0, 6).map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-forest"><LocalTime iso={b.slot!.starts_at} /></p>
                    <p className="truncate text-xs text-stone">
                      {b.profile?.full_name || b.profile?.email} · {b.kind === "session" ? "1-hour session" : "Consultation"}
                    </p>
                  </div>
                  {!b.meeting_link && <Badge status="pending" label="Needs link" />}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Modules"
          action={<Link href="/admin/courses" className="text-sm text-wood underline-offset-4 hover:underline">Manage</Link>}
        >
          {activeCourses.length === 0 ? (
            <Empty>
              No module is on sale. <Link href="/admin/courses" className="text-wood underline">Open one</Link>.
            </Empty>
          ) : (
            <ul className="space-y-5">
              {activeCourses.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/courses/${s.id}`} className="group block">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="font-serif text-xl text-forest group-hover:text-wood">{s.name}</span>
                      <Badge status={s.status} />
                    </div>
                    {s.capacity != null && (
                      <div className="h-2 overflow-hidden rounded-full bg-cream-darker">
                        <div
                          className="h-full rounded-full bg-forest"
                          style={{ width: `${Math.min(100, Math.round((s.placesTaken / s.capacity) * 100))}%` }}
                        />
                      </div>
                    )}
                    <p className="mt-2 text-sm text-stone">
                      {s.placesTaken}
                      {s.capacity != null ? ` of ${s.capacity}` : ""} students · {s.lessonCount} lesson
                      {s.lessonCount === 1 ? "" : "s"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Recent course sign-ups" action={<Link href="/admin/clients" className="text-sm text-wood underline-offset-4 hover:underline">All clients</Link>}>
        {recent.length === 0 ? (
          <Empty>No course sign-ups yet.</Empty>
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
  );
}
