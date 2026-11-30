"use client";

import { useActionState, useMemo, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { reviewSubmissionAction } from "@/server/actions/projects";

interface Criterion {
  id: string;
  title: string;
  description: string;
  weight: number;
}

const LEVELS = [
  { score: 0, label: "Missing" },
  { score: 1, label: "Weak" },
  { score: 2, label: "Partly" },
  { score: 3, label: "Good" },
  { score: 4, label: "Excellent" },
];

/** Score each rubric criterion 0-4. The preview mirrors the server rule; the server decides. */
export function ReviewForm({
  submissionId,
  rubric,
  passPercent,
}: {
  submissionId: string;
  rubric: Criterion[];
  passPercent: number;
}) {
  const [state, action] = useActionState(reviewSubmissionAction, initialFormState);
  const [scores, setScores] = useState<Record<string, number>>({});
  const preview = useMemo(() => {
    if (rubric.some((c) => scores[c.id] === undefined)) return null;
    const total = rubric.reduce((n, c) => n + scores[c.id]! * c.weight, 0);
    const max = rubric.reduce((n, c) => n + 4 * c.weight, 0);
    const percent = Math.floor((100 * total) / max);
    const zero = rubric.some((c) => scores[c.id] === 0);
    return { percent, passed: percent >= passPercent && !zero, zero };
  }, [rubric, scores, passPercent]);

  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="submissionId" value={submissionId} />
      <FormMessage state={state} />
      {rubric.map((c, i) => (
        <fieldset
          key={c.id}
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
        >
          <legend className="sr-only">{c.title}: score from 0 to 4</legend>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">
                {i + 1}. {c.title}
              </p>
              <p className="text-sm text-muted-foreground">{c.description}</p>
            </div>
            {c.weight > 1 ? (
              <span className="shrink-0 font-mono text-xs text-muted-foreground">×{c.weight}</span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`${c.title} score`}>
            {LEVELS.map((l) => {
              const id = `score-${c.id}-${l.score}`;
              const checked = scores[c.id] === l.score;
              return (
                <label
                  key={l.score}
                  htmlFor={id}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    checked
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  <input
                    id={id}
                    type="radio"
                    name={`score:${c.id}`}
                    value={l.score}
                    required
                    className="sr-only"
                    checked={checked}
                    onChange={() => setScores((s) => ({ ...s, [c.id]: l.score }))}
                  />
                  <span className="font-mono font-semibold">{l.score}</span> {l.label}
                </label>
              );
            })}
          </div>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Comment (optional)</span>
            <Textarea name={`comment:${c.id}`} rows={2} maxLength={1000} />
          </label>
        </fieldset>
      ))}
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Overall feedback</span>
        <Textarea name="comments" rows={4} maxLength={4000} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pendingLabel="Saving review…">Save review</SubmitButton>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {preview
            ? `${preview.percent}% · ${preview.passed ? "this will pass" : preview.zero ? "a part scored 0, so this will not pass" : `below ${passPercent}%, so this will not pass`}`
            : "Score every part to see the result."}
        </p>
      </div>
    </form>
  );
}
