"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface Message {
  id: number;
  sender_id: string | null;
  body: string;
  created_at: string;
}

const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export type SendResult =
  | { ok: true; message: { id: number; sender_id: string; body: string; created_at: string } }
  | { ok: false; error: string };

/**
 * A one-to-one conversation. Live through Supabase Realtime (RLS: the two
 * people only), plus a catch-up every few seconds in case Realtime drops one.
 * Used by community connections and by client-learner hire requests.
 */
export function ChatThread({
  table,
  scopeColumn,
  scopeId,
  send: sendMessage,
  meId,
  otherName,
  initial,
  disabled,
}: {
  /** The messages table (read through RLS). */
  table: "direct_messages" | "hire_messages";
  /** Column that ties a message to this conversation. */
  scopeColumn: "connection_id" | "request_id";
  scopeId: string;
  send: (body: string) => Promise<SendResult>;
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
        .from(table)
        .select("id, sender_id, body, created_at")
        .eq(scopeColumn, scopeId)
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
        .channel(`${table}:${scopeId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table,
            filter: `${scopeColumn}=eq.${scopeId}`,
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
  }, [table, scopeColumn, scopeId]);

  const send = () => {
    const body = draft.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendMessage(body);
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
