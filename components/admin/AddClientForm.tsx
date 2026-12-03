"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addClientToSeason } from "@/app/admin/actions";
import { FormMessage, SubmitButton } from "@/components/auth/FormParts";
import { Checkbox, Input, Select, Textarea } from "./ui";

type SeasonOption = { id: string; name: string; price_pence: number; full: boolean };

/**
 * Adds a client to a season. If `fixedClient` is given (on a client's page),
 * name/email are pre-filled and hidden.
 */
export default function AddClientForm({
  seasons,
  fixedClient,
}: {
  seasons: SeasonOption[];
  fixedClient?: { email: string; fullName: string | null };
}) {
  const [state, action] = useActionState(addClientToSeason, null);
  const [source, setSource] = useState("manual");
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the form after a successful add.
  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      setSource("manual");
    }
  }, [state]);

  if (seasons.length === 0) {
    return <p className="text-sm text-stone">Create a season first (Seasons &amp; lessons).</p>;
  }

  const v = state?.error ? state.values : undefined;

  return (
    <form ref={formRef} action={action} className="space-y-5">
      <FormMessage error={state?.error} success={state?.success} />

      {fixedClient ? (
        <>
          <input type="hidden" name="email" value={fixedClient.email} />
          <input type="hidden" name="full_name" value={fixedClient.fullName ?? ""} />
        </>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Full name" name="full_name" required autoComplete="off" defaultValue={v?.full_name} />
          <Input label="Email" name="email" type="email" required autoComplete="off" defaultValue={v?.email} />
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label="Season"
          name="season_id"
          required
          options={seasons.map((s) => ({ value: s.id, label: s.full ? `${s.name} (full)` : s.name }))}
        />
        <Select
          label="Payment"
          name="source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          options={[
            { value: "manual", label: "Paid (bank transfer, cash…)" },
            { value: "complimentary", label: "Free / complimentary" },
          ]}
        />
        {source === "manual" && (
          <Input label="Amount paid (£)" name="amount" inputMode="decimal" placeholder="Season price" defaultValue={v?.amount} />
        )}
      </div>

      <Textarea
        label="Private note (optional)"
        name="admin_note"
        placeholder="e.g. Paid by bank transfer on 3 Jan"
        hint="Only you can see this."
        defaultValue={v?.admin_note}
      />

      <Checkbox
        name="send_email"
        defaultChecked
        label="Email them a login link now"
        hint="They can also request one any time from the Student login page."
      />

      <div className="max-w-xs">
        <SubmitButton pendingText="Adding…">{fixedClient ? "Add to season" : "Add client"}</SubmitButton>
      </div>
    </form>
  );
}
