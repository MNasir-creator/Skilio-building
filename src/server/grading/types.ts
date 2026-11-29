import "server-only";
import type { JsonValue } from "@/lib/grading/values";

/** What goes INTO the sandbox: code and test inputs. Never expected outputs. */
export interface RunnerJob {
  nonce: string;
  code: string;
  function: string;
  limits: { timeout_s: number; memory_mb: number; output_bytes: number };
  tests: { id: string; args: JsonValue[] }[];
}

/** A sandbox backend. It only runs the job and hands back raw (untrusted) stdout. */
export interface Grader {
  readonly name: string;
  run(job: RunnerJob): Promise<{ stdout: string }>;
}

export class GraderUnavailableError extends Error {}

/** Cap on how much sandbox output the server will even look at. */
export const MAX_SANDBOX_STDOUT = 2 * 1024 * 1024;
