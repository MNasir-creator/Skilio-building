"use client";

import { useId, useState } from "react";
import { LoaderCircle, Play, RotateCcw, Square } from "lucide-react";
import { usePythonRunner, type RunOutcome } from "@/components/problems/use-python-runner";
import { Button } from "@/components/ui/button";

/** Runs the example as a script: the code executes, then an empty helper is called. */
export const TRY_IT_FUNCTION = "__try_it__";
export function asScript(code: string) {
  return `${code}\n\ndef ${TRY_IT_FUNCTION}():\n    return None\n`;
}

type Output =
  | { kind: "none" }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string; stdout: string };

export function describeOutcome(outcome: RunOutcome): Output {
  if (outcome.kind === "stopped") return { kind: "error", text: "Stopped.", stdout: "" };
  if (outcome.kind === "timeout")
    return {
      kind: "error",
      text: `Your code ran for more than ${outcome.seconds} seconds, so it was stopped.`,
      stdout: "",
    };
  if (outcome.kind === "error") return { kind: "error", text: outcome.message, stdout: "" };
  const r = outcome.results[0];
  if (!r) return { kind: "error", text: "Nothing ran.", stdout: "" };
  if (!r.ok)
    return {
      kind: "error",
      text: `${r.error ?? "Error"}: ${r.message ?? "Something went wrong."}`,
      stdout: r.stdout,
    };
  return { kind: "ok", text: r.stdout };
}

/**
 * "Try it yourself": edit a Python example and run it in the browser.
 * Practice only: it runs locally in Pyodide and awards nothing.
 */
export function TryIt({ initialCode }: { initialCode: string }) {
  const id = useId();
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<Output>({ kind: "none" });
  const runner = usePythonRunner();
  const busy = runner.phase !== "idle";

  const run = async () => {
    setOutput({ kind: "none" });
    const outcome = await runner.run(asScript(code), TRY_IT_FUNCTION, [{ args: [] }]);
    setOutput(describeOutcome(outcome));
  };

  return (
    <div className="border-t border-border bg-card">
      <label htmlFor={`${id}-code`} className="sr-only">
        Your code
      </label>
      <textarea
        id={`${id}-code`}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!busy) void run();
          }
        }}
        spellCheck={false}
        rows={Math.min(18, Math.max(4, code.split("\n").length + 1))}
        className="block w-full resize-y bg-card px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2">
        {busy ? (
          <Button type="button" size="sm" variant="secondary" onClick={runner.stop}>
            <Square aria-hidden="true" /> Stop
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={run}>
            <Play aria-hidden="true" /> Run code
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setCode(initialCode);
            setOutput({ kind: "none" });
          }}
          disabled={busy || code === initialCode}
        >
          <RotateCcw aria-hidden="true" /> Reset
        </Button>
        <p aria-live="polite" className="ml-auto text-xs text-muted-foreground">
          {runner.phase === "loading" ? (
            <span className="inline-flex items-center gap-1.5">
              <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> Loading Python…
            </span>
          ) : runner.phase === "running" ? (
            "Running…"
          ) : (
            "Runs in your browser. Practice only, no XP."
          )}
        </p>
      </div>
      {output.kind !== "none" ? (
        <div className="border-t border-border bg-muted px-4 py-3" aria-live="polite">
          <p className="pb-1 text-xs font-semibold text-muted-foreground">Result</p>
          {output.kind === "error" && output.stdout ? (
            <div className="font-mono text-sm whitespace-pre-wrap">{output.stdout}</div>
          ) : null}
          {output.kind === "ok" ? (
            <div className="font-mono text-sm whitespace-pre-wrap">
              {output.text || "(no output: add print() to see values)"}
            </div>
          ) : (
            <p role="alert" className="font-mono text-sm whitespace-pre-wrap text-destructive">
              {output.text}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
