"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { sendMessageAction } from "@/server/actions/teams";

interface Message {
  id: number;
  user_id: string | null;
  body: string;
  created_at: string;
}

const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

/**
 * Team chat. New messages arrive live through Supabase Realtime, with a light
 * catch-up every few seconds in case Realtime drops one; the database's RLS
 * decides who receives them (current members only). Messages are plain text
 * (React escapes them) and earn nothing.
 */
export function TeamChat({
  teamId,
  meId,
  names,
  initial,
}: {
  teamId: string;
  meId: string;
  names: Record<string, string>;
  initial: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<"connecting" | "live" | "offline">(() =>
    readPublicEnv().ok ? "connecting" : "offline",
  );
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);

  // Kept in id order without duplicates (a message can arrive live and by catch-up).
  const add = (...incoming: Message[]) =>
    setMessages((prev) => {
      const fresh = incoming.filter((m) => !prev.some((x) => x.id === m.id));
      if (!fresh.length) return prev;
      return [...prev, ...fresh].sort((a, b) => a.id - b.id).slice(-200);
    });
  const lastId = useRef(initial.reduce((max, m) => Math.max(max, m.id), 0));
  useEffect(() => {
    lastId.current = messages.reduce((max, m) => Math.max(max, m.id), lastId.current);
  }, [messages]);

  useEffect(() => {
    if (!readPublicEnv().ok) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    // Realtime can drop a change right after it wakes up from a quiet spell, so
    // the chat also catches up on anything newer than what it already shows
    // (RLS still decides what this member may read).
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from("team_messages")
        .select("id, user_id, body, created_at")
        .eq("team_id", teamId)
        .gt("id", lastId.current)
        .order("id")
        .limit(50);
      if (!cancelled && data?.length) add(...(data as Message[]));
    };
    const timer = window.setInterval(() => void catchUp(), 5000);
    void (async () => {
      // Realtime checks RLS as the signed-in learner, so it needs their token
      // before subscribing (otherwise it listens as an anonymous visitor and
      // receives nothing).
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`team-chat:${teamId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "team_messages",
            filter: `team_id=eq.${teamId}`,
          },
          (payload) => add(payload.new as Message),
        )
        .subscribe((status) => {
          setLive(
            status === "SUBSCRIBED"
              ? "live"
              : status === "CLOSED" || status === "CHANNEL_ERROR"
                ? "offline"
                : "connecting",
          );
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [teamId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = () => {
    const body = draft.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendMessageAction(teamId, body);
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
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {live === "live"
          ? "Live: new messages appear as they are sent."
          : live === "connecting"
            ? "Connecting…"
            : "Not live. Reload to see new messages."}
      </p>
      <ol
        ref={listRef}
        aria-label="Messages"
        tabIndex={0}
        className="flex max-h-[28rem] min-h-48 flex-col gap-3 overflow-y-auto rounded-lg border border-border bg-background p-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {messages.length === 0 ? (
          <li className="m-auto text-sm text-muted-foreground">
            No messages yet. Say hello to your team.
          </li>
        ) : (
          messages.map((m, i) => {
            const mine = m.user_id === meId;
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
                    {m.user_id ? (names[m.user_id] ?? "Former member") : "Deleted account"}{" "}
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
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
