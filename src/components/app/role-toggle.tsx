"use client";

import { useActionState } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setRoleAction } from "@/server/actions/admin";
import { cn } from "@/lib/utils";

export function RoleToggle({
  userId,
  username,
  role,
  hasRole,
}: {
  userId: string;
  username: string;
  role: "mentor" | "judge" | "admin";
  hasRole: boolean;
}) {
  const [state, action] = useActionState(setRoleAction, initialFormState);
  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="grant" value={hasRole ? "false" : "true"} />
      <SubmitButton
        size="sm"
        variant={hasRole ? "secondary" : "outline"}
        aria-label={`${hasRole ? "Remove" : "Grant"} ${role} role ${hasRole ? "from" : "to"} @${username}`}
        pendingLabel="…"
      >
        {hasRole ? `✓ ${role}` : `+ ${role}`}
      </SubmitButton>
      {state.status === "error" ? (
        <p role="alert" className={cn("text-xs text-destructive")}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
