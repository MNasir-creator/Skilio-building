"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  addRepoAction,
  addTaskAction,
  createInviteLinkAction,
  createTeamAction,
  inviteByUsernameAction,
  logContributionAction,
} from "@/server/actions/teams";

export function CreateTeamForm() {
  const [state, action] = useActionState(createTeamAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="team-name" label="Team name" error={state.fields?.name}>
        {(p) => (
          <Input
            {...p}
            name="name"
            maxLength={60}
            defaultValue={state.values?.name ?? ""}
            required
          />
        )}
      </Field>
      <Field
        id="team-description"
        label="What will you build? (optional)"
        error={state.fields?.description}
      >
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={2}
            maxLength={500}
            defaultValue={state.values?.description ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Creating…">
        Create team
      </SubmitButton>
    </form>
  );
}

export function InviteForm({ teamId }: { teamId: string }) {
  const [state, action] = useActionState(inviteByUsernameAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id="invite-username" label="Invite by username" error={state.fields?.username}>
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
        <SubmitButton variant="outline" pendingLabel="Inviting…">
          Send invite
        </SubmitButton>
      </div>
      {state.status === "success" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function InviteLinkForm({ teamId }: { teamId: string }) {
  const [state, action] = useActionState(createInviteLinkAction, initialFormState);
  const [copied, setCopied] = useState(false);
  const link = state.values?.link;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      {link ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            readOnly
            value={link}
            aria-label="Invite link"
            className="min-w-0 flex-1 font-mono text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      ) : null}
      <SubmitButton variant="outline" size="sm" className="w-fit" pendingLabel="Creating…">
        {link ? "Make a new link" : "Create invite link"}
      </SubmitButton>
    </form>
  );
}

export function AddTaskForm({
  teamId,
  members,
}: {
  teamId: string;
  members: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(addTaskAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <div className="min-w-0 flex-1">
        <Field id="task-title" label="New task" error={state.fields?.title}>
          {(p) => (
            <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
          )}
        </Field>
      </div>
      <Field id="task-assignee" label="Assign to">
        {(p) => (
          <Select {...p} name="assignee" defaultValue={state.values?.assignee ?? ""}>
            <option value="">Nobody yet</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <SubmitButton pendingLabel="Adding…">Add task</SubmitButton>
      {state.status === "error" && state.message ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RepoForm({
  teamId,
  projects,
}: {
  teamId: string;
  projects: { id: string; title: string }[];
}) {
  const [state, action] = useActionState(addRepoAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Field id="repo-url" label="GitHub repository" error={state.fields?.url}>
            {(p) => (
              <Input
                {...p}
                name="url"
                type="url"
                inputMode="url"
                placeholder="https://github.com/team/project"
                defaultValue={state.values?.url ?? ""}
              />
            )}
          </Field>
        </div>
        <Field id="repo-project" label="For project">
          {(p) => (
            <Select {...p} name="projectId" defaultValue={state.values?.projectId ?? ""}>
              <option value="">Any</option>
              {projects.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.title}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <SubmitButton variant="outline" pendingLabel="Linking…">
          Link repository
        </SubmitButton>
      </div>
    </form>
  );
}

export function ContributionForm({
  teamId,
  projects,
  hackathons = [],
}: {
  teamId: string;
  projects: { id: string; title: string }[];
  hackathons?: { id: string; title: string }[];
}) {
  const [state, action] = useActionState(logContributionAction, initialFormState);
  const first = projects[0] ? `p:${projects[0].id}` : hackathons[0] ? `h:${hackathons[0].id}` : "";
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="contrib-project" label="For" error={state.fields?.projectId}>
          {(p) => (
            <Select {...p} name="target" defaultValue={state.values?.target ?? first}>
              {projects.length ? (
                <optgroup label="Team projects">
                  {projects.map((pr) => (
                    <option key={pr.id} value={`p:${pr.id}`}>
                      {pr.title}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {hackathons.length ? (
                <optgroup label="Hackathons">
                  {hackathons.map((h) => (
                    <option key={h.id} value={`h:${h.id}`}>
                      {h.title}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </Select>
          )}
        </Field>
        <Field id="contrib-title" label="What did you do?" error={state.fields?.title}>
          {(p) => (
            <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
          )}
        </Field>
      </div>
      <Field
        id="contrib-link"
        label="Link (optional: pull request, commit or repository)"
        error={state.fields?.link}
      >
        {(p) => (
          <Input
            {...p}
            name="link"
            type="url"
            inputMode="url"
            placeholder="https://github.com/team/project/pull/1"
            defaultValue={state.values?.link ?? ""}
          />
        )}
      </Field>
      <Field id="contrib-description" label="Details (optional)" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={2}
            defaultValue={state.values?.description ?? ""}
          />
        )}
      </Field>
      <SubmitButton variant="outline" className="w-fit" pendingLabel="Saving…">
        Log contribution
      </SubmitButton>
    </form>
  );
}
