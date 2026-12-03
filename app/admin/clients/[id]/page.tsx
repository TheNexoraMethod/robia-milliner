import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { creditsUsed, getBookings, getClient, getSeasonsWithStats, getSessionPurchases } from "@/lib/admin-queries";
import { PRIVATE_SESSIONS } from "@/lib/content";
import LocalTime from "@/components/ui/LocalTime";
import {
  deleteClient,
  sendClientLoginLink,
  setEnrollmentStatus,
  updateClientName,
  updateEnrollmentNote,
} from "@/app/admin/actions";
import { Badge, Card, Empty, Input, PageHeader, Textarea, formatDate, formatPence } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import EditForm from "@/components/admin/EditForm";
import AddClientForm from "@/components/admin/AddClientForm";

const SOURCE_LABELS: Record<string, string> = {
  stripe: "Card (Stripe)",
  manual: "Paid manually",
  complimentary: "Complimentary",
};

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [result, seasons, purchases, bookings] = await Promise.all([
    getClient(id),
    getSeasonsWithStats(),
    getSessionPurchases({ userId: id }),
    getBookings({ userId: id }),
  ]);
  if (!result) notFound();
  const { client, lessonsCompleted } = result;

  const enrolledSeasonIds = new Set(
    client.enrollments.filter((e) => e.status === "paid").map((e) => e.season?.id)
  );
  const otherSeasons = seasons
    .filter((s) => s.status !== "archived" && !enrolledSeasonIds.has(s.id))
    .map((s) => ({ id: s.id, name: s.name, price_pence: s.price_pence, full: s.capacity != null && s.placesTaken >= s.capacity }));

  return (
    <div className="space-y-8">
      <Link href="/admin/clients" className="text-sm text-wood underline-offset-4 hover:underline">
        ← All clients
      </Link>

      <PageHeader eyebrow="Client" title={client.full_name || client.email}>
        <ActionForm
          action={sendClientLoginLink}
          fields={{ email: client.email }}
          label="Send login link"
          variant="primary"
        />
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Details */}
        <Card title="Details" className="lg:col-span-1">
          <dl className="mb-6 space-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-stone">Email</dt>
              <dd className="break-all text-forest">
                <a href={`mailto:${client.email}`} className="hover:text-wood">{client.email}</a>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-stone">Account created</dt>
              <dd className="text-forest">{formatDate(client.created_at)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-stone">Lessons completed</dt>
              <dd className="text-forest">{lessonsCompleted}</dd>
            </div>
          </dl>

          <EditForm action={updateClientName} submitLabel="Save name">
            <input type="hidden" name="user_id" value={client.id} />
            <Input label="Name" name="full_name" defaultValue={client.full_name ?? ""} required />
          </EditForm>
        </Card>

        {/* Course access */}
        <div className="space-y-8 lg:col-span-2">
          <Card title="Course access">
            {client.enrollments.length === 0 ? (
              <Empty>Not on the course.</Empty>
            ) : (
              <ul className="space-y-6">
                {client.enrollments.map((e) => (
                  <li key={e.id} className="rounded-2xl border border-forest/10 p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl text-forest">{e.season?.name}</p>
                        <p className="text-xs text-stone">
                          {SOURCE_LABELS[e.source] ?? e.source} · {formatPence(e.amount_pence, e.currency ?? "gbp")} ·{" "}
                          {formatDate(e.paid_at ?? e.created_at)}
                        </p>
                      </div>
                      <Badge status={e.status} label={e.status === "paid" ? "Has access" : e.status} />
                    </div>

                    <div className="mb-4 flex flex-wrap gap-2">
                      {e.status === "paid" ? (
                        <>
                          <ActionForm
                            action={setEnrollmentStatus}
                            fields={{ enrollment_id: e.id, status: "cancelled" }}
                            label="Remove access"
                            variant="danger"
                            confirm={`Remove ${client.email}'s access to ${e.season?.name}? They will no longer see the videos.`}
                          />
                          <ActionForm
                            action={setEnrollmentStatus}
                            fields={{ enrollment_id: e.id, status: "refunded" }}
                            label="Mark refunded"
                            confirm="Mark as refunded? This also removes their access. (It does not send money back — do that in your payment provider.)"
                          />
                        </>
                      ) : (
                        <ActionForm
                          action={setEnrollmentStatus}
                          fields={{ enrollment_id: e.id, status: "paid" }}
                          label="Restore access"
                          variant="primary"
                        />
                      )}
                    </div>

                    <EditForm action={updateEnrollmentNote} submitLabel="Save note" className="space-y-3">
                      <input type="hidden" name="enrollment_id" value={e.id} />
                      <Textarea label="Private note" name="admin_note" rows={2} defaultValue={e.admin_note ?? ""} />
                    </EditForm>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {otherSeasons.length > 0 && (
            <Card title="Give course access">
              <AddClientForm seasons={otherSeasons} fixedClient={{ email: client.email, fullName: client.full_name }} />
            </Card>
          )}

          <Card title="Private 1:1 sessions">
            {purchases.length === 0 ? (
              <Empty>No private sessions bought.</Empty>
            ) : (
              <div className="space-y-5">
                <ul className="space-y-2 text-sm">
                  {purchases.map((p) => (
                    <li key={p.id} className="flex flex-wrap justify-between gap-2 text-forest">
                      <span>
                        {PRIVATE_SESSIONS.packages.find((x) => x.id === p.package)?.name ?? p.package} ·{" "}
                        {formatDate(p.created_at)}
                        {p.status === "refunded" && " · refunded"}
                      </span>
                      <span className="text-stone">
                        {creditsUsed(p)} of {p.credits_total} booked
                      </span>
                    </li>
                  ))}
                </ul>
                {bookings.length > 0 && (
                  <ul className="divide-y divide-forest/10 border-t border-forest/10 text-sm">
                    {bookings.map((b) => (
                      <li key={b.id} className="flex justify-between gap-3 py-2">
                        <span className="text-forest">
                          <LocalTime iso={b.slot!.starts_at} /> · {b.kind === "session" ? "1-hour session" : "Consultation"}
                        </span>
                        <Badge status={b.status === "booked" ? "open" : b.status === "completed" ? "paid" : "cancelled"} label={b.status} />
                      </li>
                    ))}
                  </ul>
                )}
                <a href="/admin/sessions" className="text-sm text-wood underline-offset-4 hover:underline">
                  Manage bookings →
                </a>
              </div>
            )}
          </Card>

          <Card title="Danger zone">
            <p className="mb-4 text-sm text-stone">
              Permanently deletes this client’s account, course access, private sessions and progress. This can’t be undone.
              To just stop access, use “Remove access” above instead.
            </p>
            <ActionForm
              action={deleteClient}
              fields={{ user_id: client.id }}
              label="Delete client"
              variant="danger"
              confirm={`Permanently delete ${client.email}? This cannot be undone.`}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
