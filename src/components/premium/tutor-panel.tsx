"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Lightbulb, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

interface Turn {
  mode: "hint" | "answer";
  text: string;
}

/**
 * AI Tutor Plus. Hints first; a full answer opens after two hints on this
 * task. Every rule is checked again on the server (/api/tutor).
 */
export function TutorPanel({
  contextKind,
  contextId,
  premium,
  getCode,
}: {
  contextKind: "lesson" | "problem";
  contextId: string;
  premium: boolean;
  /** Reads the learner's current code from the editor, when there is one. */
  getCode?: () => string;
}) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const hints = turns.filter((t) => t.mode === "hint").length;

  if (!premium) {
    return (
      <aside
        aria-labelledby="tutor-title"
        className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-5"
      >
        <h2 id="tutor-title" className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4 text-primary" aria-hidden="true" /> AI Tutor Plus
        </h2>
        <p className="text-sm text-muted-foreground">
          Stuck? Premium members get step-by-step hints on lessons and problems, then a full
          walkthrough.
        </p>
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link href="/premium">See Premium</Link>
        </Button>
      </aside>
    );
  }

  const ask = (mode: "hint" | "answer") =>
    start(async () => {
      setError(null);
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contextKind, contextId, mode, question, code: getCode?.() ?? "" }),
      });
      const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (!res.ok || !body.text) {
        setError(body.error ?? "The tutor is not available right now.");
        return;
      }
      setTurns((t) => [...t, { mode, text: body.text! }]);
      setQuestion("");
    });

  return (
    <aside
      aria-labelledby="tutor-title"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id="tutor-title" className="flex items-center gap-2 font-semibold">
        <Sparkles className="size-4 text-primary" aria-hidden="true" /> AI Tutor Plus
      </h2>
      {turns.length ? (
        <ol className="flex flex-col gap-2" aria-live="polite">
          {turns.map((t, i) => (
            <li key={i} className="rounded-lg bg-muted px-3 py-2 text-sm whitespace-pre-line">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                {t.mode === "hint" ? "Hint" : "Full walkthrough"}
              </span>
              {t.text}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ask about this task. You get hints first, then a full walkthrough.
        </p>
      )}
      <label htmlFor={`tutor-q-${contextId}`} className="text-sm font-medium">
        Your question (optional)
      </label>
      <Textarea
        id={`tutor-q-${contextId}`}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={2}
        maxLength={1000}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={pending} onClick={() => ask("hint")}>
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lightbulb className="size-4" aria-hidden="true" />
          )}
          Get a hint
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending || hints < 2}
          onClick={() => ask("answer")}
        >
          Show full walkthrough
        </Button>
      </div>
      {hints < 2 ? (
        <p className="text-xs text-muted-foreground">
          The full walkthrough opens after two hints on this task.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </aside>
  );
}
