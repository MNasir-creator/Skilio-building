import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePythonRunner } from "@/components/problems/use-python-runner";

/** A stand-in for the Pyodide worker. `mode` decides how a run behaves. */
class FakeWorker {
  static instances: FakeWorker[] = [];
  mode: "answer" | "hang" = "answer";
  terminated = false;
  private listeners = new Set<(e: MessageEvent) => void>();
  constructor(mode: "answer" | "hang") {
    this.mode = mode;
    FakeWorker.instances.push(this);
  }
  addEventListener(type: string, fn: (e: MessageEvent) => void) {
    if (type === "message") this.listeners.add(fn);
  }
  removeEventListener(_type: string, fn: (e: MessageEvent) => void) {
    this.listeners.delete(fn);
  }
  private emit(data: unknown) {
    if (this.terminated) return;
    queueMicrotask(() => this.listeners.forEach((fn) => fn({ data } as MessageEvent)));
  }
  postMessage(msg: { type: string; id?: number }) {
    if (msg.type === "init") this.emit({ type: "ready" });
    if (msg.type === "run") {
      this.emit({ type: "started", id: msg.id });
      if (this.mode === "answer") {
        this.emit({
          type: "results",
          id: msg.id,
          results: [{ ok: true, value: 2, stdout: "", ms: 1 }],
        });
      }
    }
  }
  terminate() {
    this.terminated = true;
  }
}

beforeEach(() => {
  FakeWorker.instances = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });

describe("usePythonRunner", () => {
  it("returns results from the worker", async () => {
    const { result } = renderHook(() =>
      usePythonRunner({ createWorker: () => new FakeWorker("answer") as unknown as Worker }),
    );
    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.run("def f(x): return x+1", "f", [{ args: [1] }]);
    });
    expect(outcome).toEqual({
      kind: "results",
      results: [{ ok: true, value: 2, stdout: "", ms: 1 }],
    });
    expect(result.current.phase).toBe("idle");
    expect(FakeWorker.instances[0]!.terminated).toBe(false);
  });

  it("an infinite loop is stopped by the timeout and the worker is killed", async () => {
    const { result } = renderHook(() =>
      usePythonRunner({
        createWorker: () => new FakeWorker("hang") as unknown as Worker,
        runTimeoutMs: 3000,
      }),
    );
    let promise!: Promise<unknown>;
    act(() => {
      promise = result.current.run("while True: pass", "f", [{ args: [] }]);
    });
    await flush();
    expect(result.current.phase).toBe("running");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    await expect(promise).resolves.toEqual({ kind: "timeout", seconds: 3 });
    expect(FakeWorker.instances[0]!.terminated).toBe(true);
    expect(result.current.phase).toBe("idle");
  });

  it("Stop kills a running worker, and the next run starts a fresh one", async () => {
    let mode: "hang" | "answer" = "hang";
    const { result } = renderHook(() =>
      usePythonRunner({ createWorker: () => new FakeWorker(mode) as unknown as Worker }),
    );
    let promise!: Promise<unknown>;
    act(() => {
      promise = result.current.run("while True: pass", "f", [{ args: [] }]);
    });
    await flush();
    act(() => result.current.stop());
    await expect(promise).resolves.toEqual({ kind: "stopped" });
    expect(FakeWorker.instances[0]!.terminated).toBe(true);

    mode = "answer";
    let next: unknown;
    await act(async () => {
      next = await result.current.run("def f(x): return x+1", "f", [{ args: [1] }]);
    });
    expect(FakeWorker.instances).toHaveLength(2);
    expect(next).toMatchObject({ kind: "results" });
  });
});
