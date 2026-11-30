"use client";

import { useActionState } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setStatusAction } from "@/server/actions/content-admin";

export function StatusToggle({
  kind,
  id,
  status,
  label,
}: {
  kind: "path" | "course" | "lesson";
  id: string;
  status: "draft" | "published";
  label: string;
}) {
  const [state, action] = useActionState(setStatusAction, initialFormState);
  const publish = status === "draft";
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={publish ? "published" : "draft"} />
      <SubmitButton
        size="sm"
        variant={publish ? "default" : "outline"}
        aria-label={`${publish ? "Publish" : "Unpublish"} ${kind} ${label}`}
        pendingLabel={publish ? "Publishing…" : "Saving…"}
      >
        {publish ? "Publish" : "Unpublish"}
      </SubmitButton>
      {state.status === "error" ? (
        <p role="alert" className="max-w-56 text-right text-xs text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
