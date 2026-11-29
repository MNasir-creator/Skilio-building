import "server-only";
import { randomBytes } from "node:crypto";
import { compareOptionsSchema, valuesMatch, type JsonValue } from "@/lib/grading/values";
import {
  overallStatus,
  type PublicTestResult,
  type SubmissionStatus,
  type TestStatus,
} from "@/lib/grading/verdict";
import { parseRunnerOutput } from "@/server/grading/parse";
import type { Grader, RunnerJob } from "@/server/grading/types";

export interface GradeTest {
  hidden: boolean;
  args: JsonValue[];
  expected: JsonValue;
}

export interface GradeInput {
  code: string;
  functionName: string;
  timeLimitMs: number;
  memoryMb: number;
  /** Sample tests first, then hidden tests. */
  tests: GradeTest[];
  /** Comparison settings from problem_grading; validated here (a bad config throws). */
  compare?: unknown;
}

export interface Verdict {
  status: SubmissionStatus;
  passed: number;
  total: number;
  runtimeMs: number;
  results: PublicTestResult[];
}

/** Per test: what the learner's code may print or return before it counts as too much. */
export const OUTPUT_BYTES_PER_TEST = 256 * 1024;

/**
 * Grades code against tests. The sandbox only ever receives the code and the
 * test INPUTS. Expected outputs stay here; the verdict is decided here.
 */
export async function grade(input: GradeInput, grader: Grader): Promise<Verdict> {
  const compare = compareOptionsSchema.parse(input.compare ?? {});
  const nonce = randomBytes(16).toString("hex");
  // Opaque ids: the sandbox cannot tell sample tests from hidden ones.
  const ids = input.tests.map((_, i) => `${i}-${randomBytes(4).toString("hex")}`);
  const job: RunnerJob = {
    nonce,
    code: input.code,
    function: input.functionName,
    limits: {
      timeout_s: input.timeLimitMs / 1000,
      memory_mb: input.memoryMb,
      output_bytes: OUTPUT_BYTES_PER_TEST,
    },
    tests: input.tests.map((t, i) => ({ id: ids[i]!, args: t.args })),
  };

  const { stdout } = await grader.run(job);
  const results = parseRunnerOutput(stdout, nonce, ids);
  if (!results) {
    return {
      status: "internal_error",
      passed: 0,
      total: input.tests.length,
      runtimeMs: 0,
      results: [],
    };
  }

  let sampleN = 0;
  let hiddenN = 0;
  const statuses: TestStatus[] = [];
  const publicResults: PublicTestResult[] = input.tests.map((test, i) => {
    const r = results[i]!;
    let status: TestStatus;
    if (r.status === "ok")
      status = valuesMatch(test.expected, r.value, compare) ? "passed" : "wrong_answer";
    else status = r.status;
    statuses.push(status);
    if (test.hidden) return { kind: "hidden", n: ++hiddenN, status };
    return {
      kind: "sample",
      n: ++sampleN,
      status,
      args: test.args,
      expected: test.expected,
      ...(r.status === "ok" ? { actual: r.value } : {}),
      ...(r.status === "runtime_error"
        ? { error: `${r.error}: ${r.message ?? ""}`.trim().slice(0, 500) }
        : {}),
    };
  });

  return {
    status: overallStatus(statuses),
    passed: statuses.filter((s) => s === "passed").length,
    total: statuses.length,
    runtimeMs: results.reduce((sum, r) => sum + r.ms, 0),
    results: publicResults,
  };
}
