"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import type { FormState } from "@/app/(auth)/actions";
import { FormMessage, SubmitButton } from "@/components/auth/FormParts";
import { ViewerTimeZone } from "@/components/ui/LocalTime";

type Slot = { id: string; starts_at: string; duration_minutes: number };
type Credits = { consultation: number; session: number };
type BookAction = (prev: FormState, fd: FormData) => Promise<FormState>;

const KIND_MINUTES = { consultation: 30, session: 60 } as const;
const KIND_LABEL = { consultation: "Consultation (30 min)", session: "1:1 Session (1 hour)" } as const;

function useLocalGroups(slots: Slot[]) {
  const [groups, setGroups] = useState<{ day: string; slots: { slot: Slot; time: string }[] }[] | null>(null);
  useEffect(() => {
    const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });
    const timeFmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
    const map = new Map<string, { slot: Slot; time: string }[]>();
    for (const s of slots) {
      const d = new Date(s.starts_at);
      const day = dayFmt.format(d);
      map.set(day, [...(map.get(day) ?? []), { slot: s, time: timeFmt.format(d) }]);
    }
    setGroups([...map.entries()].map(([day, items]) => ({ day, slots: items })));
  }, [slots]);
  return groups;
}

/**
 * Lists open times grouped by day in the viewer's time zone.
 * - Without `bookAction`: read-only (public availability preview).
 * - With `bookAction`: clicking a time opens a small confirm panel.
 */
export default function SlotPicker({
  slots,
  credits,
  bookAction,
}: {
  slots: Slot[];
  credits?: Credits;
  bookAction?: BookAction;
}) {
  const groups = useLocalGroups(slots);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [state, action] = useActionState(bookAction ?? (async () => null), null);

  // After a successful booking, close the panel.
  useEffect(() => {
    if (state?.success) setSelected(null);
  }, [state]);

  const usableKinds = useMemo(() => {
    if (!selected || !credits) return [];
    return (Object.keys(KIND_MINUTES) as (keyof Credits)[]).filter(
      (k) => credits[k] > 0 && selected.duration_minutes >= KIND_MINUTES[k]
    );
  }, [selected, credits]);

  if (slots.length === 0) {
    return (
      <p className="rounded-2xl bg-cream-dark px-5 py-6 text-sm text-stone">
        No open times right now — Robia adds new times regularly, so check back soon.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {state?.success && <FormMessage success={state.success} />}

      <p className="text-xs uppercase tracking-[0.18em] text-stone">
        Times shown in <ViewerTimeZone />
      </p>

      {groups === null ? (
        <p className="text-sm text-stone">Loading times…</p>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <div key={g.day}>
              <p className="mb-3 font-serif text-lg text-forest">{g.day}</p>
              <div className="flex flex-wrap gap-2">
                {g.slots.map(({ slot, time }) =>
                  bookAction ? (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelected(selected?.id === slot.id ? null : slot)}
                      aria-pressed={selected?.id === slot.id}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        selected?.id === slot.id
                          ? "border-forest bg-forest text-cream"
                          : "border-forest/25 text-forest hover:border-forest hover:bg-forest/5"
                      }`}
                    >
                      {time}
                    </button>
                  ) : (
                    <span key={slot.id} className="rounded-full border border-forest/20 px-4 py-2 text-sm text-forest">
                      {time}
                    </span>
                  )
                )}
              </div>

              {/* Confirm panel under the chosen day */}
              {bookAction && selected && g.slots.some((s) => s.slot.id === selected.id) && (
                <form action={action} className="mt-4 space-y-4 rounded-2xl border border-forest/15 bg-cream p-5">
                  <input type="hidden" name="slot_id" value={selected.id} />
                  <FormMessage error={state?.error} />
                  {usableKinds.length === 0 ? (
                    <p className="text-sm text-stone">
                      You don’t have a session that fits this time. Buy one below, then come back to book.
                    </p>
                  ) : (
                    <>
                      <fieldset>
                        <legend className="mb-2 text-[0.68rem] uppercase tracking-[0.2em] text-forest">Use</legend>
                        <div className="space-y-2">
                          {usableKinds.map((k, i) => (
                            <label key={k} className="flex items-center gap-3 text-sm text-forest">
                              <input type="radio" name="kind" value={k} defaultChecked={i === 0} className="accent-forest" />
                              {KIND_LABEL[k]} — {credits![k]} left
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <label className="block">
                        <span className="mb-1.5 block text-[0.68rem] uppercase tracking-[0.2em] text-forest">
                          Anything Robia should know? (optional)
                        </span>
                        <textarea
                          name="note"
                          rows={2}
                          maxLength={500}
                          className="block w-full rounded-xl border border-forest/20 bg-cream px-4 py-3 text-sm text-forest focus:border-wood focus:outline-none"
                        />
                      </label>
                      <div className="max-w-xs">
                        <SubmitButton pendingText="Booking…">Confirm booking</SubmitButton>
                      </div>
                    </>
                  )}
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
