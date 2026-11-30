"use client";

import { useActionState, useState } from "react";
import { Markdown } from "@/components/content/markdown";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Textarea } from "@/components/ui/input";
import { updateLessonAction } from "@/server/actions/content-admin";
import { cn } from "@/lib/utils";

export function LessonEditor({
  lesson,
}: {
  lesson: {
    id: string;
    title: string;
    slug: string;
    summary: string;
    body_md: string;
    estimated_minutes: number;
  };
}) {
  const [state, action] = useActionState(updateLessonAction, initialFormState);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [body, setBody] = useState(lesson.body_md);
  const v = (key: string, fallback: string) => state.values?.[key] ?? fallback;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="id" value={lesson.id} />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
        <Field id="title" label="Title" error={state.fields?.title}>
          {(p) => <Input {...p} name="title" defaultValue={v("title", lesson.title)} />}
        </Field>
        <Field
          id="estimatedMinutes"
          label="Minutes to complete"
          error={state.fields?.estimatedMinutes}
        >
          {(p) => (
            <Input
              {...p}
              name="estimatedMinutes"
              type="number"
              min={1}
              max={240}
              defaultValue={v("estimatedMinutes", String(lesson.estimated_minutes))}
            />
          )}
        </Field>
      </div>
      <Field
        id="slug"
        label="Web address"
        hint={`/learn/lesson/${lesson.slug}`}
        error={state.fields?.slug}
      >
        {(p) => <Input {...p} name="slug" defaultValue={v("slug", lesson.slug)} />}
      </Field>
      <Field id="summary" label="Summary" error={state.fields?.summary}>
        {(p) => <Input {...p} name="summary" defaultValue={v("summary", lesson.summary)} />}
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="bodyMd" className="text-sm font-medium">
            Lesson text (Markdown)
          </label>
          <div
            role="tablist"
            aria-label="Editor view"
            className="inline-flex rounded-md border border-border p-0.5 text-sm"
          >
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "min-h-8 rounded px-3 capitalize focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  tab === t
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          id="bodyMd"
          name="bodyMd"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={cn("min-h-[28rem] font-mono text-sm", tab !== "write" && "hidden")}
          aria-invalid={state.fields?.bodyMd ? true : undefined}
          spellCheck
        />
        {tab === "preview" ? (
          <div className="min-h-[28rem] rounded-md border border-border bg-background p-5">
            <Markdown source={body} />
          </div>
        ) : null}
        <p className="text-sm text-muted-foreground">
          Use ## for headings, `code` for inline code and ```python fences for code blocks. HTML is
          not rendered.
        </p>
        {state.fields?.bodyMd ? (
          <p className="text-sm text-destructive">{state.fields.bodyMd}</p>
        ) : null}
      </div>

      <div>
        <SubmitButton>Save lesson</SubmitButton>
      </div>
    </form>
  );
}
