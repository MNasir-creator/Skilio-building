"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { importTutorialsAction } from "@/server/actions/import-tutorials";

export function ImportTutorials() {
  const [state, action] = useActionState(importTutorialsAction, initialFormState);
  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">Courses from content files</h2>
        <p className="text-sm text-muted-foreground">
          Brings the Python, NumPy, Pandas and C++ courses up to date with the content files in the
          code: adds new chapters and pages, and updates pages that still have an earlier version
          from the code. Pages you edited here are never overwritten, and nothing is deleted.
        </p>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton size="sm" variant="outline" pendingLabel="Updating…">
          Update courses from content files
        </SubmitButton>
      </div>
    </form>
  );
}
