"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { resetPasswordAction } from "@/server/actions/auth";

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field
        id="password"
        label="New password"
        hint="At least 8 characters, with a letter and a number."
        error={state.fields?.password}
      >
        {(p) => (
          <Input {...p} name="password" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <Field id="confirm" label="Repeat the new password" error={state.fields?.confirm}>
        {(p) => (
          <Input {...p} name="confirm" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton size="lg" pendingLabel="Saving…">
        Save new password
      </SubmitButton>
    </form>
  );
}
