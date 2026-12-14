"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, Play, RotateCcw, Send, Square } from "lucide-react";
import { Celebration } from "@/components/game/celebration";
import { CodeEditor } from "@/components/problems/code-editor";
import { TutorPanel } from "@/components/premium/tutor-panel";
import { VerdictBadge } from "@/components/problems/status-badge";
import { SampleResult, VerdictResults, type SampleView } from "@/components/problems/test-results";
import { usePythonRunner, type RunOutcome } from "@/components/problems/use-python-runner";
import { Button } from "@/components/ui/button";
import { compareOptionsSchema, valuesMatch, type JsonValue } from "@/lib/grading/values";
import { cn } from "@/lib/utils";
import { submitSolutionAction, type SubmitResult } from "@/server/actions/problems";

export interface WorkspaceProblem {
  slug: string;
  title: string;
  functionName: string;
  starterCode: string;
  samples: { args: JsonValue[]; expected: JsonValue }[];
  compare: unknown;
}

type Panel =
  | { kind: "none" }
  | { kind: "run"; outcome: RunOutcome }
  | { kind: "submit"; result: SubmitResult };

const draftKey = (slug: string) => `problem-draft:${slug}`;

function readDraft(slug: string): string | null {
  try {
    return window.localStorage.getItem(draftKey(slug));
  } catch {
    return null;
  }
}
function writeDraft(slug: string, code: string | null) {
  try {
    if (code === null) window.localStorage.removeItem(draftKey(slug));
    else window.localStorage.setItem(draftKey(slug), code);
  } catch {
    // Private mode or storage blocked: drafts are a convenience only.
  }
}

/** Turns browser run results into per-example views (a preview only: Run awards nothing). */
export function runViews(
  outcome: Extract<RunOutcome, { kind: "results" }>,
  samples: WorkspaceProblem["samples"],
  compare: unknown,
): SampleView[] {
  const opts = compareOptionsSchema.safeParse(compare ?? {});
  const options = opts.success ? opts.data : compareOptionsSchema.parse({});
  return samples.map((s, i) => {
    const r = outcome.results[i];
    const base = { n: i + 1, args: s.args, expected: s.expected, stdout: r?.stdout };
    if (!r) return { ...base, status: "runtime_error", error: "No result." };
    if (r.ok) {
      return {
        ...base,
        actual: r.value,
        status: valuesMatch(s.expected, r.value ?? null, options) ? "passed" : "wrong_answer",
      };
    }
    return {
      ...base,
      status: r.error === "OutputLimit" ? "output_limit" : "runtime_error",
      error: `${r.error ?? "Error"}: ${r.message ?? ""}`.trim(),
    };
  });
}

export function ProblemWorkspace({
  problem,
  canSubmit,
  signInHref,
  description,
  history,
  historyCount,
  explanation,
  explanationUnlocked = false,
  tutor,
}: {
  problem: WorkspaceProblem;
  canSubmit: boolean;
  signInHref: string;
  description: ReactNode;
  history: ReactNode;
  historyCount: number;
  /** Detailed walkthrough; the server only sends it once the learner passed. */
  explanation?: ReactNode;
  explanationUnlocked?: boolean;
  /** AI Tutor Plus for signed-in members (the server checks Premium again). */
  tutor?: { problemId: string; premium: boolean };
}) {
  const router = useRouter();
  const [code, setCode] = useState(problem.starterCode);
  const [tab, setTab] = useState<"description" | "submissions" | "explanation">("description");
  const [panel, setPanel] = useState<Panel>({ kind: "none" });
  const [submitting, startSubmit] = useTransition();
  const runner = usePythonRunner();
  const resultsRef = useRef<HTMLDivElement>(null);
  const ids = useId();

  // Restore an unsent draft for this problem (per browser).
  useEffect(() => {
    const saved = readDraft(problem.slug);
    // Syncing from browser storage after mount (it cannot be read during server render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== null && saved !== problem.starterCode) setCode(saved);
  }, [problem.slug, problem.starterCode]);

  const changeCode = useCallback(
    (next: string) => {
      setCode(next);
      writeDraft(problem.slug, next === problem.starterCode ? null : next);
    },
    [problem.slug, problem.starterCode],
  );

  const busy = runner.phase !== "idle" || submitting;

  const onRun = useCallback(async () => {
    if (runner.phase !== "idle" || submitting) return;
    setPanel({ kind: "none" });
    const outcome = await runner.run(
      code,
      problem.functionName,
      problem.samples.map((s) => ({ args: s.args })),
    );
    setPanel({ kind: "run", outcome });
    resultsRef.current?.focus();
  }, [code, problem.functionName, problem.samples, runner, submitting]);

  const onSubmit = () => {
    if (busy) return;
    setPanel({ kind: "none" });
    startSubmit(async () => {
      let result: SubmitResult;
      try {
        result = await submitSolutionAction(problem.slug, code);
      } catch {
        result = {
          status: "error",
          message: "Your code could not be sent. Check your connection and try again.",
        };
      }
      setPanel({ kind: "submit", result });
      resultsRef.current?.focus();
      if (result.status === "graded") router.refresh();
    });
  };

  type TabId = "description" | "submissions" | "explanation";
  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: "Description" },
    {
      id: "submissions",
      label: historyCount > 0 ? `Submissions (${historyCount})` : "Submissions",
    },
  ];
  if (explanation)
    tabs.push({
      id: "explanation",
      label: explanationUnlocked ? "Explanation" : "Explanation (locked)",
    });

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Left: statement and history */}
      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card lg:max-h-[calc(100dvh-7.5rem)]">
        <div
          role="tablist"
          aria-label="Problem"
          className="flex gap-1 border-b border-border bg-muted p-1.5"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`${ids}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`${ids}-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                "min-h-9 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                tab === t.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div
          id={`${ids}-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`${ids}-tab-${tab}`}
          className="min-w-0 flex-1 overflow-y-auto p-5"
        >
          {tab === "description" ? description : tab === "submissions" ? history : explanation}
        </div>
      </section>

      {/* Right: editor, actions, results */}
      <section aria-label="Code" className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-3 py-1.5">
            <span className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Code</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                Python 3
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => changeCode(problem.starterCode)}
              disabled={busy || code === problem.starterCode}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
            </Button>
          </div>
          <div className="h-[22rem] min-w-0 lg:h-[26rem]">
            <CodeEditor
              value={code}
              onChange={changeCode}
              label={`Code for ${problem.title}`}
              onRun={onRun}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2.5">
            {runner.phase === "idle" ? (
              <Button type="button" variant="secondary" onClick={onRun} disabled={submitting}>
                <Play className="size-4" aria-hidden="true" /> Run
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={runner.stop}>
                <Square className="size-4" aria-hidden="true" /> Stop
              </Button>
            )}
            {canSubmit ? (
              <Button type="button" onClick={onSubmit} disabled={busy}>
                {submitting ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {submitting ? "Checking…" : "Submit"}
              </Button>
            ) : (
              <Button asChild>
                <Link href={signInHref}>Sign in to submit</Link>
              </Button>
            )}
            <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
              {runner.phase === "loading"
                ? "Loading Python in your browser…"
                : runner.phase === "running"
                  ? "Running the examples…"
                  : submitting
                    ? "Checking your code against all tests…"
                    : "Run tries the examples in your browser. Submit checks all tests on our server."}
            </p>
          </div>
        </div>

        <div
          ref={resultsRef}
          tabIndex={-1}
          aria-live="polite"
          className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 focus-visible:outline-none"
        >
          <ResultsPanel panel={panel} problem={problem} />
        </div>
        {tutor ? (
          <TutorPanel
            contextKind="problem"
            contextId={tutor.problemId}
            premium={tutor.premium}
            getCode={() => code}
          />
        ) : null}
      </section>
    </div>
  );
}

function ResultsPanel({ panel, problem }: { panel: Panel; problem: WorkspaceProblem }) {
  if (panel.kind === "none") {
    return (
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">Results</h3>
        <p className="text-sm text-muted-foreground">
          Run your code to see how it does on the examples. When it looks right, Submit it.
        </p>
      </div>
    );
  }
  if (panel.kind === "run") {
    const o = panel.outcome;
    if (o.kind === "timeout" || o.kind === "stopped" || o.kind === "error") {
      const text =
        o.kind === "timeout"
          ? `Your code ran for more than ${o.seconds} seconds, so it was stopped. Look for a loop that never ends.`
          : o.kind === "stopped"
            ? "Stopped. Python will restart on your next run."
            : o.message;
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium">Run</h3>
            <VerdictBadge status={o.kind === "timeout" ? "time_limit" : "runtime_error"} />
          </div>
          <p
            role={o.kind === "stopped" ? undefined : "alert"}
            className="text-sm text-muted-foreground"
          >
            {text}
          </p>
        </div>
      );
    }
    const views = runViews(o, problem.samples, problem.compare);
    const passed = views.filter((v) => v.status === "passed").length;
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-medium">Run on the examples</h3>
          <span className="text-sm text-muted-foreground">
            {passed} of {views.length} match
          </span>
        </div>
        <ul className="flex flex-col gap-3">
          {views.map((v) => (
            <SampleResult key={v.n} r={v} />
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          Run is a practice check in your browser and does not count. Submit to be graded.
        </p>
      </div>
    );
  }
  const r = panel.result;
  if (r.status !== "graded" || !r.verdict) {
    return (
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Submit</h3>
        <p role="alert" className="text-sm text-destructive">
          {r.message ?? "Something went wrong."}
        </p>
      </div>
    );
  }
  const v = r.verdict;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-base font-semibold">Submission</h3>
        <VerdictBadge status={v.status} />
        <span className="text-sm text-muted-foreground">
          {v.passed} of {v.total} tests passed
        </span>
      </div>
      {v.status === "accepted" ? <Celebration /> : null}
      {v.status === "accepted" ? (
        <p className="text-sm">
          Every test passed, including the hidden ones. Well done.
          {r.xpAwarded ? (
            <span className="ml-2 font-semibold text-primary">+{r.xpAwarded} XP</span>
          ) : null}
        </p>
      ) : null}
      {r.message ? <p className="text-sm text-muted-foreground">{r.message}</p> : null}
      <VerdictResults results={v.results} />
    </div>
  );
}
