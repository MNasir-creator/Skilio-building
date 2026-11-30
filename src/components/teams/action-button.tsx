"use client";

import { useActionState, type ComponentProps, type ReactNode } from "react";
import { initialFormState, type FormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";

/** A one-click server action (accept, decline, move…) with its error shown next to it. */
export function ActionButton({
  action,
  fields,
  children,
  pendingLabel,
  confirm,
  ...button
}: {
  action: (prev: FormState, data: FormData) => Promise<FormState>;
  fields: Record<string, string>;
  children: ReactNode;
  pendingLabel?: string;
  /** Ask before doing it (for removals). */
  confirm?: string;
} & Omit<ComponentProps<typeof SubmitButton>, "children" | "pendingLabel">) {
  const [state, dispatch] = useActionState(action, initialFormState);
  return (
    <form
      action={dispatch}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline-flex flex-col items-start gap-1"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SubmitButton size="sm" variant="outline" pendingLabel={pendingLabel ?? "…"} {...button}>
        {children}
      </SubmitButton>
      {state.status === "error" && state.message ? (
        <span role="alert" className="text-xs text-destructive">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
