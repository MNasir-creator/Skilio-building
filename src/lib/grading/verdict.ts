import type { JsonValue } from "@/lib/grading/values";

export const SUBMISSION_STATUSES = [
  "running",
  "accepted",
  "wrong_answer",
  "runtime_error",
  "time_limit",
  "output_limit",
  "internal_error",
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export type TestStatus =
  "passed" | "wrong_answer" | "runtime_error" | "time_limit" | "output_limit";

/**
 * What a learner may see about one test. Sample tests show everything; hidden
 * tests show only their number and status word (no inputs, outputs or errors,
 * which could leak the hidden data).
 */
export type PublicTestResult =
  | {
      kind: "sample";
      n: number;
      status: TestStatus;
      args: JsonValue[];
      expected: JsonValue;
      actual?: JsonValue;
      error?: string;
    }
  | { kind: "hidden"; n: number; status: TestStatus };

export const STATUS_LABELS: Record<SubmissionStatus | TestStatus, string> = {
  running: "Checking",
  accepted: "Accepted",
  passed: "Passed",
  wrong_answer: "Wrong answer",
  runtime_error: "Error",
  time_limit: "Time limit",
  output_limit: "Output limit",
  internal_error: "Not graded",
};

/** The first failing test decides the overall status. */
export function overallStatus(statuses: TestStatus[]): SubmissionStatus {
  const failed = statuses.find((s) => s !== "passed");
  return failed ?? "accepted";
}
