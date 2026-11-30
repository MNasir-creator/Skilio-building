"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Send, Trash2, UserPlus } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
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

interface Message {
  id: number;
  sender_id: string | null;
  body: string;
  created_at: string;
}

const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

/**
 * A one-to-one conversation. Live through Supabase Realtime (RLS: the two
 * people only), plus a catch-up every few seconds in case Realtime drops one.
 */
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
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);
  const lastId = useRef(initial.reduce((m, x) => Math.max(m, x.id), 0));

  const add = (...incoming: Message[]) =>
    setMessages((prev) => {
      const fresh = incoming.filter((m) => !prev.some((x) => x.id === m.id));
      if (!fresh.length) return prev;
      return [...prev, ...fresh].sort((a, b) => a.id - b.id).slice(-300);
    });

  useEffect(() => {
    lastId.current = messages.reduce((m, x) => Math.max(m, x.id), lastId.current);
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!readPublicEnv().ok) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from("direct_messages")
        .select("id, sender_id, body, created_at")
        .eq("connection_id", connectionId)
        .gt("id", lastId.current)
        .order("id")
        .limit(50);
      if (!cancelled && data?.length) add(...(data as Message[]));
    };
    const timer = window.setInterval(() => void catchUp(), 5000);
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`dm:${connectionId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "direct_messages",
            filter: `connection_id=eq.${connectionId}`,
          },
          (payload) => add(payload.new as Message),
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [connectionId]);

  const send = () => {
    const body = draft.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendDirectMessageAction(connectionId, body);
      if (result.ok) {
        add(result.message);
        setDraft("");
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <ol
        ref={listRef}
        aria-label={`Messages with ${otherName}`}
        tabIndex={0}
        className="flex max-h-[32rem] min-h-64 flex-col gap-3 overflow-y-auto rounded-xl border border-border bg-background p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {messages.length === 0 ? (
          <li className="m-auto text-sm text-muted-foreground">No messages yet. Say hello.</li>
        ) : (
          messages.map((m, i) => {
            const mine = m.sender_id === meId;
            const d = new Date(m.created_at);
            const newDay =
              i === 0 || new Date(messages[i - 1]!.created_at).toDateString() !== d.toDateString();
            return (
              <li key={m.id} className="flex flex-col gap-1">
                {newDay ? (
                  <span className="mx-auto text-xs text-muted-foreground">{day.format(d)}</span>
                ) : null}
                <div
                  className={
                    mine
                      ? "ml-auto max-w-[85%] rounded-lg bg-accent px-3 py-2 text-accent-foreground"
                      : "mr-auto max-w-[85%] rounded-lg bg-muted px-3 py-2"
                  }
                >
                  <p className="text-xs font-medium">
                    {mine ? "You" : otherName}{" "}
                    <time dateTime={m.created_at} className="font-normal opacity-70">
                      {time.format(d)}
                    </time>
                  </p>
                  <p className="text-sm break-words whitespace-pre-wrap">{m.body}</p>
                </div>
              </li>
            );
          })
        )}
      </ol>
      {disabled ? (
        <p className="text-sm text-muted-foreground">{disabled}</p>
      ) : (
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Textarea
            aria-label="Message"
            value={draft}
            maxLength={2000}
            rows={2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            className="min-w-0 flex-1 resize-none"
          />
          <Button type="submit" disabled={pending || !draft.trim()}>
            <Send className="size-4" aria-hidden="true" /> Send
          </Button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
