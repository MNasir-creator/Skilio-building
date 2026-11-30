"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { updatePrivacyAction } from "@/server/actions/account";

export function PrivacyForm({ leaderboardVisible }: { leaderboardVisible: boolean }) {
  const [state, action] = useActionState(updatePrivacyAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
        <input
          type="checkbox"
          name="leaderboardVisible"
          defaultChecked={leaderboardVisible}
          className="mt-1 size-4 accent-[var(--primary)]"
        />
        <span>
          <span className="block font-medium">Show me on the leaderboard</span>
          <span className="block text-sm text-muted-foreground">
            Your username and points become visible to other users. Off by default.
          </span>
        </span>
      </label>
      <div>
        <SubmitButton>Save privacy settings</SubmitButton>
      </div>
    </form>
  );
}
