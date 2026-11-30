"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HARNESS_PY } from "@/generated/grader-files";
import {
  PYODIDE_INDEX_URL,
  RUN_LOAD_TIMEOUT_MS,
  RUN_MAX_STDOUT_CHARS,
  RUN_TIMEOUT_MS,
} from "@/config/runtime";
import type { JsonValue } from "@/lib/grading/values";

export type RunnerPhase = "idle" | "loading" | "running";

export interface BrowserTestResult {
  ok: boolean;
  value?: JsonValue;
  error?: string;
  message?: string;
  stdout: string;
  ms: number;
}

export type RunOutcome =
  | { kind: "results"; results: BrowserTestResult[] }
  | { kind: "timeout"; seconds: number }
  | { kind: "stopped" }
  | { kind: "error"; message: string };

type WorkerMessage =
  | { type: "ready" }
  | { type: "started"; id: number }
  | { type: "results"; id: number; results: BrowserTestResult[] }
  | { type: "error"; id?: number; message: string };

export interface RunnerOptions {
  /** Creates the worker. Overridable in tests. */
  createWorker?: () => Worker;
  runTimeoutMs?: number;
  loadTimeoutMs?: number;
}

const defaultWorker = () => new Worker("/workers/python-run.js");

/**
 * Runs code in Pyodide inside a Web Worker. A run that takes longer than the
 * timeout, or that the learner stops, is ended with worker.terminate(), which
 * stops even an infinite loop. The next run starts a fresh worker.
 */
export function usePythonRunner(options: RunnerOptions = {}) {
  const {
    createWorker = defaultWorker,
    runTimeoutMs = RUN_TIMEOUT_MS,
    loadTimeoutMs = RUN_LOAD_TIMEOUT_MS,
  } = options;
  const [phase, setPhase] = useState<RunnerPhase>("idle");
  const workerRef = useRef<Worker | null>(null);
  const readyRef = useRef<Promise<void> | null>(null);
  const pendingRef = useRef<{ settle: (o: RunOutcome) => void; timer?: number } | null>(null);
  const idRef = useRef(0);

  const kill = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    readyRef.current = null;
  }, []);

  const finish = useCallback(
    (outcome: RunOutcome, terminate: boolean) => {
      const pending = pendingRef.current;
      if (!pending) return;
      window.clearTimeout(pending.timer);
      pendingRef.current = null;
      if (terminate) kill();
      setPhase("idle");
      pending.settle(outcome);
    },
    [kill],
  );

  useEffect(() => () => kill(), [kill]);

  const ensureWorker = useCallback((): Promise<void> => {
    if (workerRef.current && readyRef.current) return readyRef.current;
    const worker = createWorker();
    workerRef.current = worker;
    readyRef.current = new Promise<void>((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerMessage>) => {
        if (event.data.type === "ready") {
          worker.removeEventListener("message", onMessage);
          resolve();
        } else if (event.data.type === "error") {
          worker.removeEventListener("message", onMessage);
          reject(new Error(event.data.message));
        }
      };
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", () => reject(new Error("Python could not start.")));
    });
    worker.postMessage({ type: "init", indexURL: PYODIDE_INDEX_URL, harness: HARNESS_PY });
    return readyRef.current;
  }, [createWorker]);

  const run = useCallback(
    (code: string, functionName: string, tests: { args: JsonValue[] }[]): Promise<RunOutcome> => {
      if (pendingRef.current) finish({ kind: "stopped" }, true);
      return new Promise<RunOutcome>((settle) => {
        const id = ++idRef.current;
        pendingRef.current = { settle };
        setPhase("loading");
        // Loading Python and packages has its own, longer limit.
        pendingRef.current.timer = window.setTimeout(
          () =>
            finish(
              {
                kind: "error",
                message: "Python took too long to load. Check your connection and try again.",
              },
              true,
            ),
          loadTimeoutMs,
        );

        ensureWorker()
          .then(() => {
            const worker = workerRef.current;
            if (!worker || pendingRef.current?.settle !== settle) return;
            const onMessage = (event: MessageEvent<WorkerMessage>) => {
              const msg = event.data;
              if ("id" in msg && msg.id !== id) return;
              if (msg.type === "started") {
                setPhase("running");
                const pending = pendingRef.current;
                if (!pending) return;
                window.clearTimeout(pending.timer);
                pending.timer = window.setTimeout(
                  () => finish({ kind: "timeout", seconds: runTimeoutMs / 1000 }, true),
                  runTimeoutMs,
                );
              } else if (msg.type === "results") {
                worker.removeEventListener("message", onMessage);
                finish({ kind: "results", results: msg.results }, false);
              } else if (msg.type === "error") {
                worker.removeEventListener("message", onMessage);
                finish({ kind: "error", message: msg.message }, true);
              }
            };
            worker.addEventListener("message", onMessage);
            worker.postMessage({
              type: "run",
              id,
              code,
              functionName,
              tests,
              maxStdout: RUN_MAX_STDOUT_CHARS,
            });
          })
          .catch(() => {
            finish(
              {
                kind: "error",
                message:
                  "Python could not be loaded in your browser. Check your connection and try again.",
              },
              true,
            );
          });
      });
    },
    [ensureWorker, finish, loadTimeoutMs, runTimeoutMs],
  );

  const stop = useCallback(() => finish({ kind: "stopped" }, true), [finish]);

  return { phase, run, stop };
}
