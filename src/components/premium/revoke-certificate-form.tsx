"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { revokeCertificateAction } from "@/server/actions/premium";

export function RevokeCertificateForm() {
  const [state, action] = useActionState(revokeCertificateAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="rv-code" label="Certificate code" error={state.fields?.code}>
        {(p) => <Input {...p} name="code" placeholder="ABCD-EFGH-JKLM" className="font-mono" />}
      </Field>
      <Field id="rv-reason" label="Reason (shown on the public page)" error={state.fields?.reason}>
        {(p) => <Input {...p} name="reason" maxLength={500} />}
      </Field>
      <SubmitButton variant="outline" className="w-fit" pendingLabel="Revoking…">
        Revoke certificate
      </SubmitButton>
    </form>
  );
}
