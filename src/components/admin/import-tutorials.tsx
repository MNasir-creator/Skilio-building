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
          Adds the Python, NumPy, Pandas and C++ course pages from the content files in the code.
          Pages that already exist are left unchanged.
        </p>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton size="sm" variant="outline" pendingLabel="Importing…">
          Import courses from content files
        </SubmitButton>
      </div>
    </form>
  );
}
