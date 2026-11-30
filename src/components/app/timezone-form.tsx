"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Select } from "@/components/ui/input";
import { changeTimezoneAction } from "@/server/actions/account";

export function TimezoneForm({
  current,
  timeZones,
  nextChange,
  cooldownDays = 30,
}: {
  current: string;
  timeZones: string[];
  nextChange: string | null;
  cooldownDays?: number;
}) {
  const [state, action] = useActionState(changeTimezoneAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <Field
        id="timezone"
        label="Time zone"
        hint={
          nextChange
            ? `You changed it recently. The next change is possible on ${nextChange}.`
            : `Your streak day starts at midnight here. You can change it once every ${cooldownDays} days.`
        }
        error={state.fields?.timezone}
      >
        {(p) => (
          <Select {...p} name="timezone" defaultValue={state.values?.timezone ?? current}>
            {timeZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <div>
        <SubmitButton>Save time zone</SubmitButton>
      </div>
    </form>
  );
}
