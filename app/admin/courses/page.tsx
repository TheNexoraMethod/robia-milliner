import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSeasonsWithStats } from "@/lib/admin-queries";
import { saveSeason } from "@/app/admin/actions";
import { Badge, Card, Empty, PageHeader, formatDate, formatPence } from "@/components/admin/ui";
import EditForm from "@/components/admin/EditForm";
import { SeasonFields } from "@/components/admin/fields";

export default async function SeasonsPage() {
  await requireAdmin();
  const seasons = await getSeasonsWithStats();

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="The Space In-Between" title="Modules & lessons" />

      <Card>
        {seasons.length === 0 ? (
          <Empty>No modules yet — create one below.</Empty>
        ) : (
          <ul className="divide-y divide-forest/10">
            {seasons.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/courses/${s.id}`}
                  className="group flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-serif text-2xl text-forest group-hover:text-wood">{s.name}</p>
                    <p className="text-sm text-stone">
                      {formatPence(s.price_pence, s.currency)} · {s.placesTaken}{s.capacity != null ? `/${s.capacity}` : ""} students ·{" "}
                      {s.lessonCount} lesson{s.lessonCount === 1 ? "" : "s"}
                      {s.starts_on && ` · starts ${formatDate(s.starts_on)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge status={s.status} />
                    <span className="text-wood transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Add a module">
        <EditForm action={saveSeason} submitLabel="Create module">
          <SeasonFields />
        </EditForm>
      </Card>
    </div>
  );
}
