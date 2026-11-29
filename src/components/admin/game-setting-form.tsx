"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { updateGameSettingAction } from "@/server/actions/game-admin";

export function GameSettingForm({
  settingKey,
  value,
  description,
  min,
  max,
}: {
  settingKey: string;
  value: number;
  description: string;
  min: number;
  max: number;
}) {
  const [state, action] = useActionState(updateGameSettingAction, initialFormState);
  const id = `setting-${settingKey.replaceAll(".", "-")}`;
  return (
    <form
      action={action}
      className="flex flex-col gap-2 py-3 sm:flex-row sm:items-end sm:gap-4"
      noValidate
    >
      <input type="hidden" name="key" value={settingKey} />
      <div className="min-w-0 flex-1">
        <Field id={id} label={description} error={state.fields?.value}>
          {(p) => (
            <Input
              {...p}
              name="value"
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              step={1}
              defaultValue={value}
              className="w-32"
            />
          )}
        </Field>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{settingKey}</p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <SubmitButton size="sm" variant="outline" pendingLabel="Saving…">
          Save
        </SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
