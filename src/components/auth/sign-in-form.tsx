"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { resendConfirmationAction, signInAction } from "@/server/actions/auth";

/** Shown after a sign-in with an unconfirmed email: sends the link again. */
function ResendConfirmation({ email }: { email: string }) {
  const [state, action] = useActionState(resendConfirmationAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3 rounded-md border p-4">
      <input type="hidden" name="email" value={email} />
      <FormMessage state={state} />
      <SubmitButton variant="outline" pendingLabel="Sending…">
        Send the confirmation link again
      </SubmitButton>
    </form>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, initialFormState);
  return (
    <>
      <form action={action} className="flex flex-col gap-5" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <FormMessage state={state} />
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
        <Field id="password" label="Password" error={state.fields?.password}>
          {(p) => (
            <Input
              {...p}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          )}
        </Field>
        <div className="-mt-2 text-sm">
          <Link href="/forgot-password" className="m-link text-primary">
            Forgot your password?
          </Link>
        </div>
        <SubmitButton size="lg" pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
      {state.values?.unconfirmed && state.values.email ? (
        <ResendConfirmation email={state.values.email} />
      ) : null}
    </>
  );
}
