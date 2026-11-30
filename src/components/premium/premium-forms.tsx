"use client";

import { useActionState, useState, useTransition } from "react";
import { CreditCard, XCircle } from "lucide-react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import {
  cancelSubscriptionAction,
  completeTestCheckoutAction,
  startCheckoutAction,
} from "@/server/actions/premium";

export function ChoosePlanButton({
  plan,
  label,
  primary,
}: {
  plan: "monthly" | "yearly";
  label: string;
  primary?: boolean;
}) {
  const [state, action] = useActionState(startCheckoutAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="plan" value={plan} />
      <SubmitButton
        className="w-full"
        variant={primary ? "default" : "outline"}
        pendingLabel="Opening checkout…"
      >
        {label}
      </SubmitButton>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function TestCheckoutButtons({ sessionId }: { sessionId: string }) {
  const [state, action] = useActionState(completeTestCheckoutAction, initialFormState);
  return (
    <div className="flex flex-col gap-3">
      <FormMessage state={state} />
      <form action={action}>
        <input type="hidden" name="sessionId" value={sessionId} />
        <input type="hidden" name="outcome" value="pay" />
        <SubmitButton className="w-full" pendingLabel="Paying…">
          <CreditCard className="size-4" aria-hidden="true" /> Pay with test card
        </SubmitButton>
      </form>
      <form action={action}>
        <input type="hidden" name="sessionId" value={sessionId} />
        <input type="hidden" name="outcome" value="decline" />
        <SubmitButton className="w-full" variant="outline" pendingLabel="Declining…">
          <XCircle className="size-4" aria-hidden="true" /> Decline payment (test)
        </SubmitButton>
      </form>
    </div>
  );
}

export function CancelSubscriptionButton() {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {message ? (
        <FormMessage state={{ status: message.ok ? "success" : "error", message: message.text }} />
      ) : null}
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        disabled={pending}
        onClick={() => {
          if (
            !window.confirm("Cancel Premium? You keep it until the end of the period you paid for.")
          )
            return;
          start(async () => {
            const r = await cancelSubscriptionAction();
            setMessage({ ok: r.status === "success", text: r.message ?? "" });
          });
        }}
      >
        {pending ? "Cancelling…" : "Cancel subscription"}
      </Button>
    </div>
  );
}
