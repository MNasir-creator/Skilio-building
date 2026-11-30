"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Select } from "@/components/ui/input";
import { inviteByUsernameAction } from "@/server/actions/teams";

/** Invite someone from their profile to a team you own or maintain. */
export function TeamInviteForm({
  username,
  teams,
}: {
  username: string;
  teams: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(inviteByUsernameAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={{ ...state, message: state.message ?? state.fields?.username }} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id="invite-team" label="Team">
            {(p) => (
              <Select {...p} name="teamId" defaultValue={teams[0]?.id}>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <SubmitButton variant="outline" pendingLabel="Inviting…">
          Invite to team
        </SubmitButton>
      </div>
    </form>
  );
}
