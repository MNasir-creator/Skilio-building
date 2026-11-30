"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/forms/submit-button";
import { completeLessonAction, type CompleteState } from "@/server/actions/learn";

const initial: CompleteState = { status: "idle" };

export function CompleteLesson({
  lessonId,
  lessonSlug,
  completed,
  nextHref,
  pathHref,
}: {
  lessonId: string;
  lessonSlug: string;
  completed: boolean;
  nextHref: string | null;
  pathHref: string;
}) {
  const [state, action] = useActionState(completeLessonAction, initial);
  const done = completed || state.status === "done";

  if (done) {
    return (
      <div
        role="status"
        className="flex flex-col gap-4 rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="size-5" aria-hidden="true" /> Lesson complete
        </p>
        <Link href={nextHref ?? pathHref} className="m-link text-sm font-medium">
          {nextHref ? "Go to the next lesson" : "Back to the path"}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="lessonSlug" value={lessonSlug} />
      {state.status === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      <div>
        <SubmitButton size="lg" variant="outline" pendingLabel="Saving…">
          Mark lesson as complete
        </SubmitButton>
      </div>
    </form>
  );
}
