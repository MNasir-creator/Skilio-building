"use client";

import { useActionState } from "react";
import { Globe, Mail, Phone } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { LEAD_BASES, leadBasisLabel, type LeadBasis } from "@/lib/validation/leads";
import { openLeadAction, requestRemovalAction, saveLeadAction } from "@/server/actions/leads";

export function OpenLead({
  leadId,
  name,
  opened,
}: {
  leadId: string;
  name: string;
  opened: boolean;
}) {
  const [state, action] = useActionState(openLeadAction, initialFormState);
  const v = state.status === "success" ? state.values : undefined;
  if (v) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm">
        {v.contactName ? <p className="font-medium">{v.contactName}</p> : null}
        {v.contactEmail ? (
          <a
            href={`mailto:${v.contactEmail}`}
            className="m-link inline-flex items-center gap-1.5 break-all text-primary"
          >
            <Mail className="size-4 shrink-0" aria-hidden="true" /> {v.contactEmail}
          </a>
        ) : null}
        {v.contactPhone ? (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-4" aria-hidden="true" /> {v.contactPhone}
          </span>
        ) : null}
        {v.website ? (
          <a
            href={v.website}
            className="m-link inline-flex items-center gap-1.5 break-all text-primary"
            rel="noopener noreferrer nofollow"
            target="_blank"
          >
            <Globe className="size-4 shrink-0" aria-hidden="true" /> {v.website}
          </a>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Source: {v.source} · {leadBasisLabel[v.lawfulBasis as LeadBasis]} · checked {v.checkedOn},
          valid until {v.expiresOn}
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="leadId" value={leadId} />
      <SubmitButton
        size="sm"
        variant="outline"
        className="w-fit"
        aria-label={`Open contact details for ${name}`}
        pendingLabel="Opening…"
      >
        {opened ? "Show contact details again" : "Open contact details"}
      </SubmitButton>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RemovalForm() {
  const [state, action] = useActionState(requestRemovalAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  const v = state.values;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="rm-name" label="Your name" error={state.fields?.name}>
          {(p) => (
            <Input
              {...p}
              name="name"
              autoComplete="name"
              maxLength={100}
              defaultValue={v?.name ?? ""}
            />
          )}
        </Field>
        <Field
          id="rm-email"
          label="Your email"
          hint="We match it against listed contact emails."
          error={state.fields?.email}
        >
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={v?.email ?? ""}
            />
          )}
        </Field>
        <Field id="rm-business" label="Business name" error={state.fields?.businessName}>
          {(p) => (
            <Input
              {...p}
              name="businessName"
              maxLength={120}
              defaultValue={v?.businessName ?? ""}
            />
          )}
        </Field>
        <Field
          id="rm-website"
          label="Business website"
          hint="We match it against listed websites."
          error={state.fields?.website}
        >
          {(p) => (
            <Input
              {...p}
              name="website"
              maxLength={200}
              placeholder="https://"
              defaultValue={v?.website ?? ""}
            />
          )}
        </Field>
      </div>
      <Field id="rm-details" label="Anything else (optional)" error={state.fields?.details}>
        {(p) => (
          <Textarea
            {...p}
            name="details"
            rows={3}
            maxLength={2000}
            defaultValue={v?.details ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        Ask for removal
      </SubmitButton>
    </form>
  );
}

const fields = [
  ["businessName", "Business name", 120],
  ["industry", "Industry", 60],
  ["city", "City", 60],
  ["country", "Country", 60],
  ["website", "Website (https://)", 200],
  ["contactName", "Contact person (optional)", 100],
  ["contactEmail", "Contact email", 254],
  ["contactPhone", "Contact phone", 24],
] as const;

export function LeadForm() {
  const [state, action] = useActionState(saveLeadAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label, max]) => (
          <Field key={name} id={`ld-${name}`} label={label} error={state.fields?.[name]}>
            {(p) => <Input {...p} name={name} maxLength={max} defaultValue={v?.[name] ?? ""} />}
          </Field>
        ))}
      </div>
      <Field id="ld-summary" label="What they need (shown in search)" error={state.fields?.summary}>
        {(p) => (
          <Textarea
            {...p}
            name="summary"
            rows={2}
            maxLength={1000}
            defaultValue={v?.summary ?? ""}
          />
        )}
      </Field>
      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Permission to share (required)</legend>
        <Field
          id="ld-source"
          label="Source"
          hint="Where this lead comes from."
          error={state.fields?.source}
        >
          {(p) => <Input {...p} name="source" maxLength={300} defaultValue={v?.source ?? ""} />}
        </Field>
        <Field id="ld-basis" label="Lawful basis" error={state.fields?.lawfulBasis}>
          {(p) => (
            <Select {...p} name="lawfulBasis" defaultValue={v?.lawfulBasis ?? "consent"}>
              {LEAD_BASES.map((b) => (
                <option key={b} value={b}>
                  {leadBasisLabel[b]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="sm:col-span-2">
          <Field
            id="ld-proof"
            label="Proof"
            hint="For example: the consent form and date, or the licence and its clause."
            error={state.fields?.basisDetails}
          >
            {(p) => (
              <Textarea
                {...p}
                name="basisDetails"
                rows={2}
                maxLength={1000}
                defaultValue={v?.basisDetails ?? ""}
              />
            )}
          </Field>
        </div>
        <Field id="ld-checked" label="Date checked" error={state.fields?.checkedOn}>
          {(p) => <Input {...p} type="date" name="checkedOn" defaultValue={v?.checkedOn ?? ""} />}
        </Field>
        <Field
          id="ld-expires"
          label="Valid until"
          hint="Hidden automatically after this date."
          error={state.fields?.expiresOn}
        >
          {(p) => <Input {...p} type="date" name="expiresOn" defaultValue={v?.expiresOn ?? ""} />}
        </Field>
      </fieldset>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save lead for review
      </SubmitButton>
    </form>
  );
}
