"use client";

import { startTransition, useActionState, useState } from "react";
import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";
import { InlineCode } from "@/components/content/inline-code";
import { Celebration } from "@/components/game/celebration";
import { Button } from "@/components/ui/button";
import { submitQuizAction, type QuizResult } from "@/server/actions/learn";
import type { QuizQuestion } from "@/server/content";
import { cn } from "@/lib/utils";

const initial: QuizResult = { status: "idle" };

/** Renders the questions only. Correct answers are never sent to this component before grading. */
export function QuizForm({
  quizId,
  lessonSlug,
  passPercent,
  questions,
  alreadyPassed,
}: {
  quizId: string;
  lessonSlug: string;
  passPercent: number;
  questions: QuizQuestion[];
  alreadyPassed: boolean;
}) {
  const [state, dispatch, pending] = useActionState(submitQuizAction, initial);
  // Controlled inputs: React resets uncontrolled form fields after an action,
  // which would wipe the learner's answers between attempts.
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const toggle = (questionId: string, optionId: string, multiple: boolean) =>
    setSelected((prev) => {
      const current = prev[questionId] ?? [];
      if (!multiple) return { ...prev, [questionId]: [optionId] };
      return {
        ...prev,
        [questionId]: current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      };
    });
  const byQuestion = new Map(state.results?.map((r) => [r.questionId, r]) ?? []);

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        // Submit manually: a form `action` makes React reset the answers afterwards.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <input type="hidden" name="quizId" value={quizId} />
      <input type="hidden" name="lessonSlug" value={lessonSlug} />

      {/* Unmounted while checking, so passing again plays it again. */}
      {state.status === "graded" && state.passed && !pending ? <Celebration /> : null}

      {state.status === "graded" ? (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-1 rounded-xl border p-4",
            state.passed
              ? "border-primary/40 bg-accent text-accent-foreground"
              : "border-destructive/30 bg-destructive/5",
          )}
        >
          <p className="font-semibold">
            {state.passed ? "Passed" : "Not passed yet"}: {state.correctCount} of {state.totalCount}{" "}
            correct ({state.scorePercent}%)
            {state.xpAwarded ? (
              <span className="ml-2 font-mono text-primary">+{state.xpAwarded} XP</span>
            ) : null}
          </p>
          <p className="text-sm">
            {state.passed
              ? "Correct answers and explanations are shown below. You can now mark the lesson as complete."
              : `You need ${state.passPercent}% to pass. Questions marked wrong are shown below. Try again.`}
          </p>
        </div>
      ) : state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          {state.message}
        </p>
      ) : alreadyPassed ? (
        <p className="rounded-xl border border-primary/30 bg-accent p-4 text-sm text-accent-foreground">
          You have already passed this quiz. You can take it again for practice.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Answer every question. You need {passPercent}% to pass.
        </p>
      )}

      <ol className="flex flex-col gap-5">
        {questions.map((q, index) => {
          const r = byQuestion.get(q.id);
          const inputType = q.kind === "multiple" ? "checkbox" : "radio";
          return (
            <li key={q.id}>
              <fieldset
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border border-border bg-card p-5",
                  r && (r.correct ? "border-primary/50" : "border-destructive/50"),
                )}
              >
                <legend className="sr-only">Question {index + 1}</legend>
                <div className="flex items-start gap-3">
                  <span className="font-mono text-sm text-muted-foreground">{index + 1}.</span>
                  <p className="flex-1 font-medium">
                    <InlineCode text={q.prompt} />
                  </p>
                  {r ? (
                    r.correct ? (
                      <span className="inline-flex items-center gap-1 text-sm text-primary">
                        <CheckCircle2 className="size-4" aria-hidden="true" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm text-destructive">
                        <XCircle className="size-4" aria-hidden="true" /> Wrong
                      </span>
                    )
                  ) : null}
                </div>
                {q.kind === "multiple" ? (
                  <p className="text-xs text-muted-foreground">Choose all that apply.</p>
                ) : null}
                <div className="flex flex-col gap-2">
                  {q.options.map((o) => {
                    const isCorrectOption = r?.correctOptionIds?.includes(o.id);
                    return (
                      <label
                        key={o.id}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-sm transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          isCorrectOption && "border-primary",
                        )}
                      >
                        <input
                          type={inputType}
                          name={`q:${q.id}`}
                          value={o.id}
                          checked={(selected[q.id] ?? []).includes(o.id)}
                          onChange={() => toggle(q.id, o.id, q.kind === "multiple")}
                          className="size-4 accent-[var(--primary)]"
                        />
                        <span className="font-mono">{o.text}</span>
                        {isCorrectOption ? (
                          <span className="ml-auto text-xs font-medium text-primary">
                            Correct answer
                          </span>
                        ) : null}
                      </label>
                    );
                  })}
                </div>
                {r?.explanation ? (
                  <p className="text-sm text-muted-foreground">{r.explanation}</p>
                ) : null}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div>
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Checking…
            </>
          ) : state.status === "graded" ? (
            "Submit again"
          ) : (
            "Check my answers"
          )}
        </Button>
      </div>
    </form>
  );
}
