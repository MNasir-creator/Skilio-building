"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { submitProjectAction } from "@/server/actions/projects";

export function SubmitProjectForm({
  projectId,
  slug,
  teams,
  teamOnly,
}: {
  projectId: string;
  slug: string;
  /** Teams the learner can submit for (owner or maintainer). Empty for solo projects. */
  teams: { id: string; name: string }[];
  teamOnly: boolean;
}) {
  const [state, action] = useActionState(submitProjectAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      {teamOnly ? (
        <Field
          id="teamId"
          label="Team"
          error={state.fields?.teamId}
          hint="Only the team's owner or a maintainer can submit."
        >
          {(p) => (
            <Select
              {...p}
              name="teamId"
              defaultValue={state.values?.teamId ?? teams[0]?.id ?? ""}
              required
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : (
        <input type="hidden" name="teamId" value="" />
      )}
      <Field id="repoUrl" label="GitHub repository" error={state.fields?.repoUrl}>
        {(p) => (
          <Input
            {...p}
            name="repoUrl"
            type="url"
            inputMode="url"
            placeholder="https://github.com/you/project"
            defaultValue={state.values?.repoUrl ?? ""}
            required
          />
        )}
      </Field>
      <Field id="notes" label="Notes for the mentor (optional)" error={state.fields?.notes}>
        {(p) => <Textarea {...p} name="notes" rows={3} defaultValue={state.values?.notes ?? ""} />}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Submitting…">
        Submit for review
      </SubmitButton>
    </form>
  );
}
