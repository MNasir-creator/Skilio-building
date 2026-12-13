"use client";

import { useActionState, useState, useTransition } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { ChatThread, type Message } from "@/components/chat/chat-thread";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  connectAction,
  removeAvatarAction,
  saveCommunityAction,
  sendDirectMessageAction,
  uploadAvatarAction,
} from "@/server/actions/community";

export function CommunitySettingsForm({
  initial,
  canList,
}: {
  initial: {
    isListed: boolean;
    headline: string;
    openToCollaborate: boolean;
    collaborateNote: string;
  };
  canList: boolean;
}) {
  const [state, action] = useActionState(saveCommunityAction, initialFormState);
  const v = state.values;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <label
        className={cn(
          "flex items-start gap-3 rounded-xl border p-4",
          canList ? "border-border" : "border-dashed border-border opacity-70",
        )}
      >
        <input
          type="checkbox"
          name="isListed"
          defaultChecked={v ? v.isListed === "on" : initial.isListed}
          disabled={!canList}
          className="mt-1 size-4 accent-primary"
        />
        <span className="flex flex-col gap-1">
          <span className="font-medium">Show me in Community</span>
          <span className="text-sm text-muted-foreground">
            {canList
              ? "Signed-in adult members can find you, see your stats and skills, and send you a connection request. Your email is never shown."
              : "Community is for adult learner accounts."}
          </span>
        </span>
      </label>
      <Field
        id="cm-headline"
        label="Headline"
        hint="For example: Python learner, into data visualisation"
        error={state.fields?.headline}
      >
        {(p) => (
          <Input
            {...p}
            name="headline"
            maxLength={120}
            defaultValue={v?.headline ?? initial.headline}
          />
        )}
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="openToCollaborate"
          defaultChecked={v ? v.openToCollaborate === "on" : initial.openToCollaborate}
          className="size-4 accent-primary"
        />
        I am open to collaborate on projects
      </label>
      <Field
        id="cm-note"
        label="What would you like to work on? (optional)"
        error={state.fields?.collaborateNote}
      >
        {(p) => (
          <Textarea
            {...p}
            name="collaborateNote"
            rows={2}
            maxLength={300}
            defaultValue={v?.collaborateNote ?? initial.collaborateNote}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save community settings
      </SubmitButton>
    </form>
  );
}

export function AvatarForm({ hasAvatar }: { hasAvatar: boolean }) {
  const [state, action] = useActionState(uploadAvatarAction, initialFormState);
  const [removing, startRemove] = useTransition();
  const [removed, setRemoved] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <FormMessage state={removed ? { status: "success", message: removed } : state} />
      <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-0 flex-1">
          <Field
            id="avatar"
            label="Profile picture"
            hint="PNG, JPG or WebP, up to 2 MB."
            error={state.fields?.avatar}
          >
            {(p) => (
              <Input
                {...p}
                name="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="h-auto py-2 file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:text-sm"
              />
            )}
          </Field>
        </div>
        <SubmitButton pendingLabel="Uploading…">Upload picture</SubmitButton>
      </form>
      {hasAvatar ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          disabled={removing}
          onClick={() =>
            startRemove(async () => {
              const r = await removeAvatarAction();
              setRemoved(r.message ?? null);
            })
          }
        >
          <Trash2 className="size-4" aria-hidden="true" /> Remove picture
        </Button>
      ) : null}
    </div>
  );
}

export function ConnectForm({ username, name }: { username: string; name: string }) {
  const [state, action] = useActionState(connectAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={state} />
      <Field id="connect-note" label={`Note to ${name} (optional)`} error={state.fields?.note}>
        {(p) => (
          <Textarea
            {...p}
            name="note"
            rows={2}
            maxLength={300}
            placeholder="Say why you would like to connect"
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        <UserPlus className="size-4" aria-hidden="true" /> Send connection request
      </SubmitButton>
    </form>
  );
}

/** A conversation with an accepted connection. */
export function DirectChat({
  connectionId,
  meId,
  otherName,
  initial,
  disabled,
}: {
  connectionId: string;
  meId: string;
  otherName: string;
  initial: Message[];
  disabled?: string;
}) {
  return (
    <ChatThread
      table="direct_messages"
      scopeColumn="connection_id"
      scopeId={connectionId}
      send={(body) => sendDirectMessageAction(connectionId, body)}
      meId={meId}
      otherName={otherName}
      initial={initial}
      disabled={disabled}
    />
  );
}
