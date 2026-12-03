import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getClients, getSeasonsWithStats } from "@/lib/admin-queries";
import { Badge, Card, Empty, PageHeader, formatDate } from "@/components/admin/ui";
import AddClientForm from "@/components/admin/AddClientForm";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; season?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const { q = "", season = "", deleted } = await searchParams;
  const [clients, seasons] = await Promise.all([getClients(), getSeasonsWithStats()]);

  const query = q.trim().toLowerCase();
  const filtered = clients
    .filter((c) => c.role === "student")
    .filter((c) => !query || c.email.toLowerCase().includes(query) || c.full_name?.toLowerCase().includes(query))
    .filter((c) => !season || c.enrollments.some((e) => e.season?.id === season && e.status === "paid"));

  const seasonOptions = seasons
    .filter((s) => s.status !== "archived")
    .map((s) => ({ id: s.id, name: s.name, price_pence: s.price_pence, full: s.capacity != null && s.placesTaken >= s.capacity }));

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Clients" title="Your dancers" />

      {deleted && (
        <p role="status" className="rounded-2xl bg-forest/10 px-5 py-4 text-sm text-forest">
          Client deleted.
        </p>
      )}

      <Card>
        {/* Filters (plain GET form: works without JavaScript) */}
        <form className="mb-6 flex flex-col gap-3 sm:flex-row" role="search">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name or email…"
            aria-label="Search clients"
            className="flex-1 rounded-full border border-forest/20 bg-cream px-5 py-3 text-sm text-forest focus:border-wood focus:outline-none"
          />
          <select
            name="season"
            defaultValue={season}
            aria-label="Filter by course"
            className="rounded-full border border-forest/20 bg-cream px-5 py-3 text-sm text-forest"
          >
            <option value="">Everyone</option>
            {seasons.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <button className="rounded-full bg-forest px-6 py-3 text-xs uppercase tracking-[0.18em] text-cream hover:bg-forest-light">
            Filter
          </button>
        </form>

        {filtered.length === 0 ? (
          <Empty>{clients.length <= 1 ? "No clients yet — add your first one below." : "No clients match that search."}</Empty>
        ) : (
          <div className="-mx-6 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-forest/10 text-[0.68rem] uppercase tracking-[0.18em] text-stone">
                  <th className="px-6 py-3 font-normal sm:px-0">Client</th>
                  <th className="py-3 font-normal">Course</th>
                  <th className="py-3 font-normal">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {filtered.map((c) => (
                  <tr key={c.id} className="align-top">
                    <td className="px-6 py-4 sm:px-0">
                      <Link href={`/admin/clients/${c.id}`} className="font-medium text-forest hover:text-wood">
                        {c.full_name || "—"}
                      </Link>
                      <p className="text-xs text-stone">{c.email}</p>
                    </td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {c.enrollments.length === 0 && <span className="text-xs text-stone">None</span>}
                        {c.enrollments.map((e) => (
                          <Badge key={e.id} status={e.status} label={`${e.season?.name ?? "?"}${e.status === "paid" ? "" : ` · ${e.status}`}`} />
                        ))}
                      </div>
                    </td>
                    <td className="py-4 text-stone">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div id="add" className="scroll-mt-8">
        <Card title="Add a client">
          <p className="mb-6 max-w-2xl text-sm leading-relaxed text-stone">
            Gives someone access to the course (e.g. a free place or a cash payment). If they’re new, an account is created for
            them automatically. They log in with their email address and never need a password.
          </p>
          <AddClientForm seasons={seasonOptions} />
        </Card>
      </div>
    </div>
  );
}
