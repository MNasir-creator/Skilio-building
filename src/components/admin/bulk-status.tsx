"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setCourseLessonsStatusAction } from "@/server/actions/content-admin";

/** Publish or unpublish every lesson of one course at once. */
export function BulkLessonStatus({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  const [state, action] = useActionState(setCourseLessonsStatusAction, initialFormState);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {(["published", "draft"] as const).map((status) => (
          <form key={status} action={action}>
            <input type="hidden" name="courseId" value={courseId} />
            <input type="hidden" name="status" value={status} />
            <SubmitButton
              size="sm"
              variant="outline"
              pendingLabel="Saving…"
              aria-label={`${status === "published" ? "Publish" : "Unpublish"} all lessons in ${courseTitle}`}
            >
              {status === "published" ? "Publish all lessons" : "Unpublish all lessons"}
            </SubmitButton>
          </form>
        ))}
      </div>
      <FormMessage state={state} />
    </div>
  );
}
