"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  assignJudgeAction,
  createHackathonAction,
  postAnnouncementAction,
  registerAction,
  saveScoresAction,
  setCriteriaAction,
  submitEntryAction,
  updateHackathonAction,
} from "@/server/actions/hackathons";

export interface EventFormValues {
  title: string;
  slug: string;
  organizerName: string;
  summary: string;
  briefMd: string;
  prizesMd: string;
  registrationOpens: string;
  registrationCloses: string;
  submissionDeadline: string;
  allowSolo: boolean;
  minTeamSize: number;
  maxTeamSize: number;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Create (no hackathonId) or edit an event. Times are in the organizer's own time zone. */
export function HackathonForm({
  hackathonId,
  initial,
  timeZone,
}: {
  hackathonId?: string;
  initial: EventFormValues;
  timeZone: string;
}) {
  const [state, action] = useActionState(
    hackathonId ? updateHackathonAction : createHackathonAction,
    initialFormState,
  );
  const v = state.values;
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(hackathonId));
  const str = (k: keyof EventFormValues) => v?.[k] ?? String(initial[k]);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {hackathonId ? <input type="hidden" name="hackathonId" value={hackathonId} /> : null}
      <FormMessage state={state} />
      <Field id="h-title" label="Title" error={state.fields?.title}>
        {(p) => (
          <Input
            {...p}
            name="title"
            maxLength={120}
            defaultValue={str("title")}
            required
            onChange={(e) => {
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        )}
      </Field>
      <Field
        id="h-slug"
        label="Web address"
        hint={
          hackathonId
            ? "The address stays fixed once the event exists."
            : `/hackathons/${slug || "your-event"}`
        }
        error={state.fields?.slug}
      >
        {(p) => (
          <Input
            {...p}
            name="slug"
            maxLength={80}
            value={slug}
            readOnly={Boolean(hackathonId)}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            autoCapitalize="none"
            className="font-mono"
          />
        )}
      </Field>
      <Field
        id="h-org"
        label="Organised by"
        hint="Your company or community name, shown on the event."
        error={state.fields?.organizerName}
      >
        {(p) => (
          <Input
            {...p}
            name="organizerName"
            maxLength={80}
            defaultValue={str("organizerName")}
            required
          />
        )}
      </Field>
      <Field id="h-summary" label="One-line summary" error={state.fields?.summary}>
        {(p) => <Input {...p} name="summary" maxLength={300} defaultValue={str("summary")} />}
      </Field>
      <Field
        id="h-brief"
        label="Brief"
        hint="What to build, the data, the rules. Markdown works."
        error={state.fields?.briefMd}
      >
        {(p) => (
          <Textarea
            {...p}
            name="briefMd"
            rows={8}
            maxLength={30000}
            defaultValue={str("briefMd")}
          />
        )}
      </Field>
      <Field id="h-prizes" label="Prizes (optional)" error={state.fields?.prizesMd}>
        {(p) => (
          <Textarea
            {...p}
            name="prizesMd"
            rows={3}
            maxLength={5000}
            defaultValue={str("prizesMd")}
          />
        )}
      </Field>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">Dates ({timeZone})</legend>
        <p className="text-sm text-muted-foreground">
          The server enforces these: nobody can register or submit outside them.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="h-opens" label="Registration opens" error={state.fields?.registrationOpens}>
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="registrationOpens"
                defaultValue={str("registrationOpens")}
                required
              />
            )}
          </Field>
          <Field id="h-closes" label="Registration closes" error={state.fields?.registrationCloses}>
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="registrationCloses"
                defaultValue={str("registrationCloses")}
                required
              />
            )}
          </Field>
          <Field
            id="h-deadline"
            label="Submission deadline"
            error={state.fields?.submissionDeadline}
          >
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="submissionDeadline"
                defaultValue={str("submissionDeadline")}
                required
              />
            )}
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">Who can enter</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="allowSolo"
            defaultChecked={v ? v.allowSolo === "on" : initial.allowSolo}
            className="size-4 accent-primary"
          />
          Allow people to enter alone
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="h-min" label="Smallest team" error={state.fields?.minTeamSize}>
            {(p) => (
              <Input
                {...p}
                type="number"
                min={1}
                max={10}
                name="minTeamSize"
                defaultValue={str("minTeamSize")}
              />
            )}
          </Field>
          <Field id="h-max" label="Largest team" error={state.fields?.maxTeamSize}>
            {(p) => (
              <Input
                {...p}
                type="number"
                min={1}
                max={10}
                name="maxTeamSize"
                defaultValue={str("maxTeamSize")}
              />
            )}
          </Field>
        </div>
      </fieldset>

      <SubmitButton className="w-fit" pendingLabel="Saving…">
        {hackathonId ? "Save changes" : "Create draft"}
      </SubmitButton>
    </form>
  );
}

interface CriterionRow {
  key: number;
  title: string;
  description: string;
  weight: number;
}

export function CriteriaForm({
  hackathonId,
  initial,
  locked,
}: {
  hackathonId: string;
  initial: { title: string; description: string; weight: number }[];
  locked: boolean;
}) {
  const [state, action] = useActionState(setCriteriaAction, initialFormState);
  const [rows, setRows] = useState<CriterionRow[]>(() =>
    (initial.length ? initial : [{ title: "", description: "", weight: 1 }]).map((r, i) => ({
      ...r,
      key: i,
    })),
  );
  const [next, setNext] = useState(rows.length);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <FormMessage state={state} />
      <ol className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <li
            key={r.key}
            className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-[1fr_6rem_auto] sm:items-end"
          >
            <div className="flex flex-col gap-3">
              <Field id={`c-title-${r.key}`} label={`Criterion ${i + 1}`}>
                {(p) => (
                  <Input
                    {...p}
                    name={`title:${i}`}
                    defaultValue={r.title}
                    maxLength={120}
                    disabled={locked}
                  />
                )}
              </Field>
              <Field id={`c-desc-${r.key}`} label="What judges look for">
                {(p) => (
                  <Input
                    {...p}
                    name={`description:${i}`}
                    defaultValue={r.description}
                    maxLength={1000}
                    disabled={locked}
                  />
                )}
              </Field>
            </div>
            <Field id={`c-weight-${r.key}`} label="Weight">
              {(p) => (
                <Select
                  {...p}
                  name={`weight:${i}`}
                  defaultValue={String(r.weight)}
                  disabled={locked}
                >
                  {[1, 2, 3, 4, 5].map((w) => (
                    <option key={w} value={w}>
                      ×{w}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={locked || rows.length === 1}
              onClick={() => setRows(rows.filter((x) => x.key !== r.key))}
              aria-label={`Remove criterion ${i + 1}`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      {locked ? (
        <p className="text-sm text-muted-foreground">
          Judges have started scoring, so the rubric is locked.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rows.length >= 10}
            onClick={() => {
              setRows([...rows, { key: next, title: "", description: "", weight: 1 }]);
              setNext(next + 1);
            }}
          >
            <Plus className="size-4" aria-hidden="true" /> Add criterion
          </Button>
          <SubmitButton size="sm" pendingLabel="Saving…">
            Save rubric
          </SubmitButton>
        </div>
      )}
    </form>
  );
}

export function AnnouncementForm({ hackathonId }: { hackathonId: string }) {
  const [state, action] = useActionState(postAnnouncementAction, initialFormState);
  return (
    <form
      action={action}
      className="flex flex-col gap-4"
      noValidate
      key={state.status === "success" ? state.message : "form"}
    >
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <FormMessage state={state} />
      <Field id="a-title" label="Announcement title" error={state.fields?.title}>
        {(p) => (
          <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
        )}
      </Field>
      <Field
        id="a-body"
        label="Message"
        hint="Markdown works. Everyone can read announcements."
        error={state.fields?.body}
      >
        {(p) => (
          <Textarea
            {...p}
            name="body"
            rows={3}
            maxLength={5000}
            defaultValue={state.values?.body ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" size="sm" pendingLabel="Posting…">
        Post announcement
      </SubmitButton>
    </form>
  );
}

export function AssignJudgeForm({ hackathonId }: { hackathonId: string }) {
  const [state, action] = useActionState(assignJudgeAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="judge-username"
            label="Add a judge by username"
            hint="They need the judge role (an admin gives it). People taking part cannot judge."
            error={state.fields?.username}
          >
            {(p) => (
              <Input
                {...p}
                name="username"
                placeholder="username"
                autoCapitalize="none"
                autoComplete="off"
              />
            )}
          </Field>
        </div>
        <SubmitButton variant="outline" pendingLabel="Adding…">
          Add judge
        </SubmitButton>
      </div>
      {state.status === "success" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RegisterForm({
  hackathonId,
  slug,
  allowSolo,
  teams,
}: {
  hackathonId: string;
  slug: string;
  allowSolo: boolean;
  teams: { id: string; name: string; memberCount: number }[];
}) {
  const [state, action] = useActionState(registerAction, initialFormState);
  const options = [
    ...(allowSolo ? [{ value: "", label: "Just me" }] : []),
    ...teams.map((t) => ({
      value: t.id,
      label: `${t.name} (${t.memberCount} ${t.memberCount === 1 ? "member" : "members"})`,
    })),
  ];
  if (options.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This hackathon is for teams. Ask a team owner or maintainer to register, or create a team
        first.
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="reg-as"
            label="Take part as"
            hint={teams.length ? "Only teams you own or maintain are listed." : undefined}
          >
            {(p) => (
              <Select {...p} name="teamId" defaultValue={options[0]!.value}>
                {options.map((o) => (
                  <option key={o.value || "solo"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <SubmitButton pendingLabel="Registering…">Register</SubmitButton>
      </div>
    </form>
  );
}

export function EntryForm({
  registrationId,
  slug,
  initial,
}: {
  registrationId: string;
  slug: string;
  initial: { repoUrl: string; demoUrl: string; description: string } | null;
}) {
  const [state, action] = useActionState(submitEntryAction, initialFormState);
  const v = state.values ?? initial ?? { repoUrl: "", demoUrl: "", description: "" };
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="registrationId" value={registrationId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      <Field id="e-repo" label="GitHub repository" error={state.fields?.repoUrl}>
        {(p) => (
          <Input
            {...p}
            name="repoUrl"
            type="url"
            placeholder="https://github.com/you/project"
            defaultValue={v.repoUrl}
          />
        )}
      </Field>
      <Field id="e-demo" label="Demo link (optional)" error={state.fields?.demoUrl}>
        {(p) => (
          <Input
            {...p}
            name="demoUrl"
            type="url"
            placeholder="https://…"
            defaultValue={v.demoUrl}
          />
        )}
      </Field>
      <Field id="e-desc" label="What you built" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={4}
            maxLength={4000}
            defaultValue={v.description}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        {initial ? "Update entry" : "Submit entry"}
      </SubmitButton>
    </form>
  );
}

export function ScoreForm({
  hackathonId,
  entryId,
  criteria,
  saved,
}: {
  hackathonId: string;
  entryId: string;
  criteria: { id: string; title: string; description: string; weight: number }[];
  saved: { scores: Record<string, number>; comments: string };
}) {
  const [state, action] = useActionState(saveScoresAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <input type="hidden" name="entryId" value={entryId} />
      <FormMessage state={state} />
      {criteria.map((c) => (
        <fieldset key={c.id} className="flex flex-col gap-2 rounded-xl border border-border p-4">
          <legend className="px-1 font-medium">
            {c.title} <span className="text-sm font-normal text-muted-foreground">×{c.weight}</span>
          </legend>
          {c.description ? <p className="text-sm text-muted-foreground">{c.description}</p> : null}
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="radio"
                  name={`score:${c.id}`}
                  value={s}
                  defaultChecked={saved.scores[c.id] === s}
                  required
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Field
        id="s-comments"
        label="Feedback for the entrants"
        hint="They see it without your name once results are out."
      >
        {(p) => (
          <Textarea
            {...p}
            name="comments"
            rows={4}
            maxLength={4000}
            defaultValue={saved.comments}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save scores
      </SubmitButton>
    </form>
  );
}
