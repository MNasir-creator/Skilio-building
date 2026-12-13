"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { signUpAction } from "@/server/actions/auth";

export function SignUpForm({ audience = "learn" }: { audience?: "learn" | "hire" }) {
  const [state, action] = useActionState(signUpAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      {audience === "hire" ? <input type="hidden" name="as" value="hire" /> : null}
      <Field id="email" label="Email" error={state.fields?.email}>
        {(p) => (
          <Input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
          />
        )}
      </Field>
      <Field
        id="password"
        label="Password"
        hint="At least 8 characters, with a letter and a number."
        error={state.fields?.password}
      >
        {(p) => (
          <Input {...p} name="password" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton size="lg" pendingLabel="Creating account…">
        {audience === "hire" ? "Create hiring account" : "Create account"}
      </SubmitButton>
    </form>
  );
}
