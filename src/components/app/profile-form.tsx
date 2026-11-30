"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Textarea } from "@/components/ui/input";
import { updateProfileAction } from "@/server/actions/account";

export function ProfileForm({ displayName, bio }: { displayName: string; bio: string }) {
  const [state, action] = useActionState(updateProfileAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <Field id="displayName" label="Display name" error={state.fields?.displayName}>
        {(p) => (
          <Input
            {...p}
            name="displayName"
            autoComplete="name"
            defaultValue={state.values?.displayName ?? displayName}
          />
        )}
      </Field>
      <Field id="bio" label="About you" hint="Up to 500 characters." error={state.fields?.bio}>
        {(p) => (
          <Textarea {...p} name="bio" maxLength={500} defaultValue={state.values?.bio ?? bio} />
        )}
      </Field>
      <div>
        <SubmitButton>Save profile</SubmitButton>
      </div>
    </form>
  );
}
