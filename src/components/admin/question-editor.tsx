"use client";

import { useActionState, useId } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  deleteQuestionAction,
  saveQuestionAction,
  updatePassPercentAction,
} from "@/server/actions/content-admin";
import { OPTION_IDS } from "@/lib/validation/content";

export interface EditableQuestion {
  id: string;
  prompt: string;
  kind: "single" | "multiple";
  options: { id: string; text: string }[];
  correct_option_ids: string[];
  explanation: string;
}

export function QuestionEditor({
  lessonId,
  question,
  number,
}: {
  lessonId: string;
  question?: EditableQuestion;
  number?: number;
}) {
  const [state, action] = useActionState(saveQuestionAction, initialFormState);
  const [delState, deleteAction] = useActionState(deleteQuestionAction, initialFormState);
  const uid = useId();
  const optionText = (id: string) => question?.options.find((o) => o.id === id)?.text ?? "";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="lessonId" value={lessonId} />
        {question ? <input type="hidden" name="questionId" value={question.id} /> : null}
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{question ? `Question ${number}` : "New question"}</h3>
        </div>
        <FormMessage state={state} />
        <Field id={`${uid}-prompt`} label="Question" error={state.fields?.prompt}>
          {(p) => (
            <Textarea
              {...p}
              name="prompt"
              className="min-h-20"
              defaultValue={question?.prompt ?? ""}
            />
          )}
        </Field>
        <Field id={`${uid}-kind`} label="Answer type">
          {(p) => (
            <Select {...p} name="kind" defaultValue={question?.kind ?? "single"}>
              <option value="single">One correct answer</option>
              <option value="multiple">Several correct answers</option>
            </Select>
          )}
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">
            Options (leave unused ones empty; tick the correct ones)
          </legend>
          {OPTION_IDS.map((id) => (
            <div key={id} className="flex items-center gap-3">
              <input
                type="checkbox"
                name="correct"
                value={id}
                id={`${uid}-correct-${id}`}
                defaultChecked={question?.correct_option_ids.includes(id)}
                className="size-4 accent-[var(--primary)]"
                aria-label={`Option ${id.toUpperCase()} is correct`}
              />
              <label
                htmlFor={`${uid}-opt-${id}`}
                className="w-5 font-mono text-sm text-muted-foreground"
              >
                {id.toUpperCase()}
              </label>
              <Input
                id={`${uid}-opt-${id}`}
                name={`option_${id}`}
                defaultValue={optionText(id)}
                className="h-10"
              />
            </div>
          ))}
          {state.fields?.options ? (
            <p className="text-sm text-destructive">{state.fields.options}</p>
          ) : null}
          {state.fields?.correct ? (
            <p className="text-sm text-destructive">{state.fields.correct}</p>
          ) : null}
        </fieldset>
        <Field
          id={`${uid}-explanation`}
          label="Explanation (shown only after a learner passes)"
          error={state.fields?.explanation}
        >
          {(p) => (
            <Textarea
              {...p}
              name="explanation"
              className="min-h-16"
              defaultValue={question?.explanation ?? ""}
            />
          )}
        </Field>
        <div>
          <SubmitButton size="sm">{question ? "Save question" : "Add question"}</SubmitButton>
        </div>
      </form>
      {question ? (
        <form action={deleteAction} className="border-t border-border pt-3">
          <input type="hidden" name="lessonId" value={lessonId} />
          <input type="hidden" name="questionId" value={question.id} />
          <FormMessage state={delState} />
          <SubmitButton
            size="sm"
            variant="ghost"
            className="text-destructive"
            pendingLabel="Removing…"
          >
            Remove question {number}
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}

export function PassPercentForm({
  lessonId,
  passPercent,
}: {
  lessonId: string;
  passPercent: number;
}) {
  const [state, action] = useActionState(updatePassPercentAction, initialFormState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <input type="hidden" name="lessonId" value={lessonId} />
      <Field id="passPercent" label="Pass mark (%)" error={state.fields?.passPercent}>
        {(p) => (
          <Input
            {...p}
            name="passPercent"
            type="number"
            min={1}
            max={100}
            defaultValue={passPercent}
            className="w-28"
          />
        )}
      </Field>
      <SubmitButton size="sm" variant="outline">
        Save pass mark
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
