"use client";

import { useActionState, useId } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { moderateCommunityAction } from "@/server/actions/community";
import { moderateAction } from "@/server/actions/portfolio";

/** One moderation step, optionally with a short reason the person will see. */
export function ModerationButton({
  action,
  targetId,
  reportId,
  label,
  askReason,
}: {
  action: string;
  targetId: string;
  reportId?: string;
  label: string;
  askReason?: boolean;
}) {
  const community = action === "hide_community" || action === "show_community";
  const [state, dispatch] = useActionState(
    community ? moderateCommunityAction : moderateAction,
    initialFormState,
  );
  const id = useId();
  return (
    <form action={dispatch} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="action" value={action} />
      {community ? (
        <input type="hidden" name="hide" value={action === "hide_community" ? "1" : "0"} />
      ) : null}
      <input type="hidden" name="targetId" value={targetId} />
      {reportId ? <input type="hidden" name="reportId" value={reportId} /> : null}
      {askReason ? (
        <span className="flex flex-col gap-1">
          <label htmlFor={id} className="text-xs text-muted-foreground">
            Reason (shown to them)
          </label>
          <Input id={id} name="reason" maxLength={500} className="h-9 w-48" />
        </span>
      ) : null}
      <SubmitButton
        size="sm"
        variant={action === "dismiss" ? "ghost" : "outline"}
        pendingLabel="Saving…"
      >
        {label}
      </SubmitButton>
      {state.status === "error" && state.message ? (
        <span role="alert" className="text-xs text-destructive">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
