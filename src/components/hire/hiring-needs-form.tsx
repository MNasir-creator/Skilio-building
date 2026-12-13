"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { HiringNeeds } from "@/lib/validation/hire-portal";
import { JOB_STATUSES, jobStatusLabel } from "@/lib/validation/portfolio";
import { saveHiringNeedsAction } from "@/server/actions/hire-portal";

/** "What kind of talent are you looking for?" Saved privately for this client. */
export function HiringNeedsForm({
  skills,
  initial,
}: {
  skills: { slug: string; name: string }[];
  initial: HiringNeeds | null;
}) {
  const [state, action] = useActionState(saveHiringNeedsAction, initialFormState);
  const v = state.values;
  const chosen = new Set(initial?.skills ?? []);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <fieldset
        className="flex flex-col gap-3"
        aria-describedby={state.fields?.skills ? "skills-error" : "skills-hint"}
      >
        <legend className="mb-1 font-medium">Skills you need</legend>
        <p id="skills-hint" className="-mt-2 text-sm text-muted-foreground">
          Choose up to 8. People with any of them show first in Discover.
        </p>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <label
              key={s.slug}
              className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <input
                type="checkbox"
                name="skills"
                value={s.slug}
                defaultChecked={chosen.has(s.slug)}
                className="sr-only"
              />
              <Check className="hidden size-4 group-has-[:checked]:block" aria-hidden="true" />
              {s.name}
            </label>
          ))}
        </div>
        {state.fields?.skills ? (
          <p id="skills-error" className="text-sm font-medium text-destructive">
            {state.fields.skills}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="n-level" label="Minimum skill level" error={state.fields?.minLevel}>
          {(p) => (
            <Select
              {...p}
              name="minLevel"
              defaultValue={v?.minLevel ?? (initial?.minLevel ? String(initial.minLevel) : "")}
            >
              <option value="">Any level</option>
              {[2, 3, 5, 8, 10].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="n-status" label="Job status" error={state.fields?.jobStatus}>
          {(p) => (
            <Select {...p} name="jobStatus" defaultValue={v?.jobStatus ?? initial?.jobStatus ?? ""}>
              <option value="">Any status</option>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="n-country" label="Country (optional)" error={state.fields?.country}>
          {(p) => (
            <Input
              {...p}
              name="country"
              maxLength={60}
              defaultValue={v?.country ?? initial?.country ?? ""}
            />
          )}
        </Field>
      </div>

      <Field
        id="n-note"
        label="About the role (optional, only you see this)"
        hint="A note for yourself, for example the project or team the person would join."
        error={state.fields?.roleNote}
      >
        {(p) => (
          <Textarea
            {...p}
            name="roleNote"
            rows={3}
            maxLength={500}
            defaultValue={v?.roleNote ?? initial?.roleNote ?? ""}
          />
        )}
      </Field>

      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save hiring needs
      </SubmitButton>
    </form>
  );
}
