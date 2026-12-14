"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, Search, Shuffle } from "lucide-react";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/server/problems";

export interface ProblemRow {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  difficulty: Difficulty;
  isSample: boolean;
  solved: boolean;
}

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const LABEL: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
const BAR: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-destructive",
};

/** Solved count with one bar per difficulty, like a scoreboard. */
function Progress({ rows, signedIn }: { rows: ProblemRow[]; signedIn: boolean }) {
  const solved = rows.filter((r) => r.solved).length;
  return (
    <section
      aria-labelledby="solved-title"
      className="order-first flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:order-none"
    >
      <div>
        <h2 id="solved-title" className="text-sm font-medium text-muted-foreground">
          Solved
        </h2>
        <p className="font-display text-5xl font-bold tabular-nums">
          {solved}
          <span className="font-sans text-lg font-normal text-muted-foreground">
            {" "}
            / {rows.length}
          </span>
        </p>
        {!signedIn ? (
          <p className="mt-1 text-sm text-muted-foreground">Sign in to keep track.</p>
        ) : null}
      </div>
      <ul className="flex flex-col gap-3">
        {DIFFICULTIES.map((d) => {
          const all = rows.filter((r) => r.difficulty === d);
          const done = all.filter((r) => r.solved).length;
          const pct = all.length ? Math.round((100 * done) / all.length) : 0;
          return (
            <li key={d} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{LABEL[d]}</span>
                <span className="text-muted-foreground tabular-nums">
                  {done}/{all.length}
                </span>
              </div>
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-border/70">
                <div className={cn("h-full rounded-full", BAR[d])} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const selectClass =
  "h-10 rounded-full border border-input bg-card px-4 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function ProblemList({ rows, signedIn }: { rows: ProblemRow[]; signedIn: boolean }) {
  const id = useId();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"" | Difficulty>("");
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<"" | "solved" | "todo">("");
  const topics = useMemo(() => [...new Set(rows.map((r) => r.topic))].sort(), [rows]);

  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!q || r.title.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)) &&
      (!difficulty || r.difficulty === difficulty) &&
      (!topic || r.topic === topic) &&
      (!status || (status === "solved" ? r.solved : !r.solved)),
  );
  const filtered = Boolean(q || difficulty || topic || status);

  /** A random problem from what is on screen, unsolved ones first. */
  const surprise = () => {
    const unsolved = shown.filter((r) => !r.solved);
    const pool = unsolved.length ? unsolved : shown;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/problems/${pick.slug}`);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div role="search" className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-56">
            <label htmlFor={`${id}-q`} className="sr-only">
              Search problems
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id={`${id}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problems"
              className={cn(selectClass, "w-full pl-10")}
            />
          </div>
          <label htmlFor={`${id}-d`} className="sr-only">
            Difficulty
          </label>
          <select
            id={`${id}-d`}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as "" | Difficulty)}
            className={selectClass}
          >
            <option value="">All levels</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {LABEL[d]}
              </option>
            ))}
          </select>
          <label htmlFor={`${id}-t`} className="sr-only">
            Topic
          </label>
          <select
            id={`${id}-t`}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={selectClass}
          >
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {signedIn ? (
            <>
              <label htmlFor={`${id}-s`} className="sr-only">
                Status
              </label>
              <select
                id={`${id}-s`}
                value={status}
                onChange={(e) => setStatus(e.target.value as "" | "solved" | "todo")}
                className={selectClass}
              >
                <option value="">Any status</option>
                <option value="todo">To do</option>
                <option value="solved">Solved</option>
              </select>
            </>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={surprise}
            disabled={shown.length === 0}
            className="h-10 rounded-full"
          >
            <Shuffle aria-hidden="true" className="size-4" /> Surprise me
          </Button>
        </div>

        <p aria-live="polite" className="text-sm text-muted-foreground">
          {filtered
            ? `${shown.length} of ${rows.length} problems`
            : `${rows.length} ${rows.length === 1 ? "problem" : "problems"}`}
        </p>

        {shown.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border p-6">
            <p className="font-medium">No problems match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDifficulty("");
                setTopic("");
                setStatus("");
              }}
              className="m-link py-1 text-sm font-medium text-primary focus-visible:outline-none"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div
              aria-hidden="true"
              className="hidden grid-cols-[4.5rem_minmax(0,1fr)_8rem_5.5rem] gap-4 border-b border-border bg-muted px-5 py-2.5 text-xs font-semibold text-muted-foreground sm:grid"
            >
              <span>Status</span>
              <span>Title</span>
              <span>Topic</span>
              <span className="text-right">Difficulty</span>
            </div>
            <ul className="divide-y divide-border">
              {shown.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/problems/${p.slug}`}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:grid-cols-[4.5rem_minmax(0,1fr)_8rem_5.5rem]"
                  >
                    <span className="order-3 col-span-2 sm:order-none sm:col-span-1">
                      {p.solved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success-foreground">
                          <CircleCheck className="size-4" aria-hidden="true" /> Solved
                        </span>
                      ) : (
                        <span className="sr-only">Not solved yet</span>
                      )}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold group-hover:text-primary">{p.title}</span>
                        {p.isSample ? <Badge variant="sample">Sample</Badge> : null}
                      </span>
                      <span className="truncate text-sm text-muted-foreground">{p.summary}</span>
                    </span>
                    <span className="hidden text-sm text-muted-foreground sm:block">{p.topic}</span>
                    <span className="justify-self-end">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <Progress rows={rows} signedIn={signedIn} />
    </div>
  );
}
