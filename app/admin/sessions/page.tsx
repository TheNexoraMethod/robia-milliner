import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { creditsUsed, getAvailability, getBookings, getSessionPurchases } from "@/lib/admin-queries";
import { PRIVATE_SESSIONS } from "@/lib/content";
import {
  addAvailability,
  adminCancelBooking,
  deleteSlot,
  grantSessionPackage,
  markBookingCompleted,
  saveMeetingLink,
} from "./actions";
import { Badge, Card, Checkbox, Empty, Input, PageHeader, Select, formatDate, formatPence } from "@/components/admin/ui";
import EditForm from "@/components/admin/EditForm";
import ActionForm from "@/components/admin/ActionForm";
import LocalTime from "@/components/ui/LocalTime";

import { SESSION_KINDS, isSessionKind } from "@/lib/session-kinds";

export default async function AdminSessionsPage() {
  await requireAdmin();
  const [slots, bookings, purchases] = await Promise.all([getAvailability(), getBookings(), getSessionPurchases()]);

  const now = Date.now();
  const upcoming = bookings.filter((b) => b.status === "booked" && new Date(b.slot!.starts_at).getTime() > now - 3600_000);
  const past = bookings
    .filter((b) => !upcoming.includes(b) && b.status !== "cancelled")
    .reverse()
    .slice(0, 20);
  const futureSlots = slots.filter((s) => new Date(s.starts_at).getTime() > now);
  const today = new Date().toISOString().slice(0, 10);
  const tz = PRIVATE_SESSIONS.timezone.replace(/_/g, " ");

  return (
    <div className="space-y-10">
      <PageHeader eyebrow="Private 1:1 sessions" title="Bookings & availability">
        <Link href="/private-sessions" className="btn-ghost-dark" target="_blank">
          View public page ↗
        </Link>
      </PageHeader>

      {/* ── Upcoming bookings ── */}
      <Card title={`Upcoming bookings (${upcoming.length})`}>
        {upcoming.length === 0 ? (
          <Empty>No upcoming bookings yet.</Empty>
        ) : (
          <ul className="space-y-4">
            {upcoming.map((b) => (
              <li key={b.id} className="rounded-2xl border border-forest/10 p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-xl text-forest">
                      <LocalTime iso={b.slot!.starts_at} showZone />
                    </p>
                    <p className="text-sm text-stone">
                      {SESSION_KINDS[b.kind].long} ·{" "}
                      <Link href={`/admin/clients/${b.profile?.id}`} className="text-wood hover:underline">
                        {b.profile?.full_name || b.profile?.email}
                      </Link>{" "}
                      · <a href={`mailto:${b.profile?.email}`} className="hover:underline">{b.profile?.email}</a>
                    </p>
                    {b.student_note && (
                      <p className="mt-2 rounded-xl bg-cream-dark px-4 py-2 text-sm italic text-forest">“{b.student_note}”</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ActionForm action={markBookingCompleted} fields={{ booking_id: b.id }} label="Mark done" />
                    <ActionForm
                      action={adminCancelBooking}
                      fields={{ booking_id: b.id }}
                      label="Cancel"
                      variant="danger"
                      confirm="Cancel this booking? The client gets their session back and is emailed (if email is set up)."
                    />
                  </div>
                </div>
                <EditForm action={saveMeetingLink} submitLabel="Save link" className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <input type="hidden" name="booking_id" value={b.id} />
                  <div className="flex-1">
                    <Input
                      label="Meeting link (Zoom, Google Meet…)"
                      name="meeting_link"
                      type="url"
                      placeholder="https://"
                      defaultValue={b.meeting_link ?? ""}
                    />
                  </div>
                  <div className="pb-3">
                    <Checkbox name="notify" defaultChecked label="Email it to them" />
                  </div>
                </EditForm>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* ── Availability ── */}
      <div id="availability" className="grid scroll-mt-8 gap-8 lg:grid-cols-5">
        <Card title="Add free times" className="lg:col-span-2">
          <p className="mb-5 text-sm leading-relaxed text-stone">
            Enter times in <strong>{tz}</strong> time. Clients see them converted to their own time zone.
            Times less than 12 hours away aren’t shown to clients.
          </p>
          <EditForm action={addAvailability} submitLabel="Add times">
            <Input label="Date" name="date" type="date" min={today} required />
            <Input
              label="Start time(s)"
              name="times"
              required
              placeholder="10:00, 14:00, 18:30"
              hint="24-hour clock. Separate several with commas."
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Length"
                name="duration"
                defaultValue="60"
                options={[
                  { value: "30", label: "30 min (consultations only)" },
                  { value: "60", label: "1 hour" },
                  { value: "90", label: "1.5 hours" },
                  { value: "120", label: "2 hours" },
                ]}
              />
              <Select
                label="Repeat weekly"
                name="repeat_weeks"
                defaultValue="0"
                options={[
                  { value: "0", label: "Just this date" },
                  ...[1, 2, 3, 4, 6, 8, 12].map((n) => ({ value: String(n), label: `+ next ${n} week${n === 1 ? "" : "s"}` })),
                ]}
              />
            </div>
          </EditForm>
        </Card>

        <Card title={`Your calendar (${futureSlots.length})`} className="lg:col-span-3">
          {futureSlots.length === 0 ? (
            <Empty>No free times added yet. Clients can buy sessions but won’t be able to book until you add some.</Empty>
          ) : (
            <ul className="max-h-[34rem] divide-y divide-forest/10 overflow-y-auto pr-2">
              {futureSlots.map((s) => {
                const active = s.bookings.find((b) => b.status !== "cancelled");
                return (
                  <li key={s.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="text-forest">
                        <LocalTime iso={s.starts_at} /> <span className="text-xs text-stone">· {s.duration_minutes} min</span>
                      </p>
                      {active && (
                        <p className="text-xs text-stone">
                          {isSessionKind(active.kind) ? SESSION_KINDS[active.kind].label : "Session"} with{" "}
                          {active.profile?.full_name || active.profile?.email}
                        </p>
                      )}
                    </div>
                    {active ? (
                      <Badge status="paid" label="Booked" />
                    ) : (
                      <ActionForm action={deleteSlot} fields={{ slot_id: s.id }} label="Remove" variant="danger" />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* ── Purchases ── */}
      <Card title="Purchases">
        {purchases.length === 0 ? (
          <Empty>No private sessions bought yet.</Empty>
        ) : (
          <div className="-mx-6 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-forest/10 text-[0.68rem] uppercase tracking-[0.18em] text-stone">
                  <th className="px-6 py-3 font-normal sm:px-0">Client</th>
                  <th className="py-3 font-normal">Bought</th>
                  <th className="py-3 font-normal">Booked</th>
                  <th className="py-3 font-normal">Paid</th>
                  <th className="py-3 font-normal">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {purchases.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3 sm:px-0">
                      <Link href={`/admin/clients/${p.profile?.id}`} className="text-forest hover:text-wood">
                        {p.profile?.full_name || p.profile?.email}
                      </Link>
                    </td>
                    <td className="py-3 text-forest">
                      {p.package === "course_bundle" ? "Course consultation (with all-four bundle)" : PRIVATE_SESSIONS.packages.find((x) => x.id === p.package)?.name ?? p.package}
                      {p.status === "refunded" && <span className="ml-2"><Badge status="refunded" /></span>}
                    </td>
                    <td className="py-3 text-stone">{creditsUsed(p)} / {p.credits_total}</td>
                    <td className="py-3 text-stone">
                      {p.source === "complimentary" ? "Free" : formatPence(p.amount_cents, p.currency ?? "gbp")}
                    </td>
                    <td className="py-3 text-stone">{formatDate(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ── Give sessions manually ── */}
      <Card title="Give sessions without online payment">
        <p className="mb-5 text-sm text-stone">
          For cash payments, gifts or make-up sessions. They can then book like anyone else.
        </p>
        <EditForm action={grantSessionPackage} submitLabel="Give sessions" resetOnSuccess>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Name" name="full_name" />
            <Input label="Email" name="email" type="email" required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="What"
              name="package"
              options={PRIVATE_SESSIONS.packages.map((p) => ({ value: p.id, label: `${p.name} (${p.unit})` }))}
            />
            <Select
              label="Payment"
              name="source"
              options={[
                { value: "manual", label: "Paid another way" },
                { value: "complimentary", label: "Free" },
              ]}
            />
          </div>
          <Checkbox name="send_email" defaultChecked label="Email them a login link so they can book" />
        </EditForm>
      </Card>

      {past.length > 0 && (
        <Card title="Recent past sessions">
          <ul className="divide-y divide-forest/10 text-sm">
            {past.map((b) => (
              <li key={b.id} className="flex justify-between gap-4 py-3">
                <span className="text-forest">
                  <LocalTime iso={b.slot!.starts_at} /> · {b.profile?.full_name || b.profile?.email}
                </span>
                <Badge status={b.status === "completed" ? "paid" : "pending"} label={b.status === "completed" ? "Done" : "Not marked"} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
