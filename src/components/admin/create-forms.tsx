"use client";

import { useActionState, useId } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState, type FormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import {
  createCourseAction,
  createLessonAction,
  createModuleAction,
  createPathAction,
} from "@/server/actions/content-admin";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** A small collapsible "add" form used throughout the content tree. */
function AddForm({
  summary,
  action,
  hidden,
  fields,
  submitLabel,
}: {
  summary: string;
  action: Action;
  hidden: Record<string, string>;
  fields: { name: string; label: string; hint?: string }[];
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const idPrefix = useId();
  return (
    <details className="group rounded-lg border border-dashed border-border px-3 py-2 text-sm open:bg-muted/40">
      <summary className="cursor-pointer list-none font-medium text-primary [&::-webkit-details-marker]:hidden">
        + {summary}
      </summary>
      <form action={formAction} className="mt-3 flex flex-col gap-3 pb-2" noValidate>
        {Object.entries(hidden).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <FormMessage state={state} />
        {fields.map((f) => (
          <Field
            key={f.name}
            id={`${idPrefix}-${f.name}`}
            label={f.label}
            hint={f.hint}
            error={state.fields?.[f.name]}
          >
            {(p) => (
              <Input
                {...p}
                name={f.name}
                defaultValue={state.status === "error" ? state.values?.[f.name] : ""}
              />
            )}
          </Field>
        ))}
        <div>
          <SubmitButton size="sm">{submitLabel}</SubmitButton>
        </div>
      </form>
    </details>
  );
}

const slugHint = "Lowercase words joined by hyphens, e.g. python-basics. Used in the web address.";

export function NewPathForm() {
  return (
    <AddForm
      summary="Add a learning path"
      action={createPathAction}
      hidden={{}}
      submitLabel="Create path"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
        { name: "summary", label: "Summary" },
      ]}
    />
  );
}

export function NewCourseForm({ pathId }: { pathId: string }) {
  return (
    <AddForm
      summary="Add a course"
      action={createCourseAction}
      hidden={{ pathId }}
      submitLabel="Create course"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
        { name: "summary", label: "Summary" },
      ]}
    />
  );
}

export function NewModuleForm({ courseId }: { courseId: string }) {
  return (
    <AddForm
      summary="Add a module"
      action={createModuleAction}
      hidden={{ courseId }}
      submitLabel="Create module"
      fields={[{ name: "title", label: "Title" }]}
    />
  );
}

export function NewLessonForm({ moduleId }: { moduleId: string }) {
  return (
    <AddForm
      summary="Add a lesson"
      action={createLessonAction}
      hidden={{ moduleId }}
      submitLabel="Create and edit lesson"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
      ]}
    />
  );
}
