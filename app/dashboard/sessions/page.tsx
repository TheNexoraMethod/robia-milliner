import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getMySessions } from "@/lib/student-sessions";
import { getOpenSlots } from "@/lib/sessions";
import { bookSession, cancelMyBooking } from "./actions";
import SlotPicker from "@/components/sessions/SlotPicker";
import PackageCards from "@/components/sessions/PackageCards";
import LocalTime from "@/components/ui/LocalTime";
import ActionForm from "@/components/admin/ActionForm";
import AccentHeading from "@/components/ui/AccentHeading";

export const metadata: Metadata = { title: "Private sessions — Robia Milliner" };

import { KIND_ORDER, SESSION_KINDS, totalCredits as sumCredits } from "@/lib/session-kinds";

export default async function MySessionsPage() {
  await requireUser("/dashboard/sessions");
  const [{ credits, upcoming, past }, slots] = await Promise.all([getMySessions(), getOpenSlots()]);
  const totalCredits = sumCredits(credits);
  // Always show 1-hour sessions and consultations; the course consultation only if they have one.
  const shownKinds = KIND_ORDER.filter((k) => k !== "bundle_consultation" || credits[k] > 0);

  return (
    <div className="space-y-12">
      <div>
        <Link href="/dashboard" className="text-sm text-wood underline-offset-4 hover:underline">
          ← My course
        </Link>
        <header className="mt-6">
          <p className="eyebrow mb-5 text-wood">Private 1:1 sessions</p>
          <h1 className="font-serif text-4xl leading-tight text-forest sm:text-5xl">
            <AccentHeading text="Book your sessions" />
          </h1>
        </header>
      </div>

      {/* Credits */}
      <dl className={`grid gap-4 ${shownKinds.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {shownKinds.map((k) => (
          <div key={k} className="flex flex-col rounded-3xl bg-forest p-6 text-cream">
            <dt className="order-2 mt-2 text-xs uppercase tracking-[0.18em] text-cream/60">
              {SESSION_KINDS[k].many} left to book
            </dt>
            <dd className="order-1 font-serif text-5xl">{credits[k]}</dd>
          </div>
        ))}
      </dl>

      {/* Upcoming */}
      <section>
        <h2 className="mb-5 font-serif text-2xl text-forest">Your upcoming sessions</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl bg-cream-dark px-5 py-6 text-sm text-stone">Nothing booked yet.</p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((b) => {
              const canCancel = new Date(b.slot!.starts_at).getTime() - Date.now() > 24 * 3600 * 1000;
              return (
                <li key={b.id} className="flex flex-col gap-4 rounded-2xl border border-forest/15 bg-cream p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-wood">{SESSION_KINDS[b.kind].label}</p>
                    <p className="font-serif text-xl text-forest">
                      <LocalTime iso={b.slot!.starts_at} showZone />
                    </p>
                    {b.meeting_link ? (
                      <a href={b.meeting_link} target="_blank" rel="noopener noreferrer" className="text-sm text-wood underline underline-offset-4">
                        Join meeting →
                      </a>
                    ) : (
                      <p className="text-sm text-stone">Meeting link coming from Robia before the session.</p>
                    )}
                  </div>
                  {canCancel ? (
                    <ActionForm
                      action={cancelMyBooking}
                      fields={{ booking_id: b.id }}
                      label="Cancel"
                      variant="danger"
                      confirm="Cancel this session? It will go back into your account so you can rebook."
                    />
                  ) : (
                    <p className="max-w-[14rem] text-xs text-stone">Less than 24h away — contact Robia to change it.</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Book */}
      <section className="rounded-[2rem] bg-white/60 p-6 sm:p-10">
        <h2 className="mb-2 font-serif text-2xl text-forest">Pick a time</h2>
        <p className="mb-8 text-sm text-stone">
          {totalCredits > 0
            ? "Choose one of Robia’s open times below."
            : "You’ll need to buy a session first — see the options below. You can browse Robia’s times now."}
        </p>
        <SlotPicker slots={slots} credits={credits} bookAction={bookSession} />
      </section>

      {/* Buy more */}
      <section>
        <h2 className="mb-6 font-serif text-2xl text-forest">
          {totalCredits > 0 ? "Need more sessions?" : "Buy a session"}
        </h2>
        <PackageCards />
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-4 font-serif text-xl text-forest">Past sessions</h2>
          <ul className="divide-y divide-forest/10 text-sm text-stone">
            {past.map((b) => (
              <li key={b.id} className="flex justify-between py-3">
                <span>{SESSION_KINDS[b.kind].label} · <LocalTime iso={b.slot!.starts_at} /></span>
                <span className="capitalize">{b.status === "booked" ? "done" : b.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
