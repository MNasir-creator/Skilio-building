"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { jsonValueSchema } from "@/lib/grading/values";
import type { PublicTestResult, SubmissionStatus } from "@/lib/grading/verdict";
import { requireOnboardedUser } from "@/server/auth";
import { grade, type Verdict } from "@/server/grading/grade";
import { getGrader } from "@/server/grading";
import { consumeRateLimit, RATE_LIMITS } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { xpFeedback } from "@/server/xp-feedback";

export interface SubmitResult {
  status: "idle" | "graded" | "error";
  message?: string;
  submissionId?: string;
  /** XP earned by this submission (first solve only). */
  xpAwarded?: number;
  verdict?: {
    status: SubmissionStatus;
    passed: number;
    total: number;
    runtimeMs: number;
    results: PublicTestResult[];
  };
}

const submitSchema = z.object({
  slug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  code: z
    .string()
    .max(20000, "Your code is too long (20,000 characters at most).")
    .refine((c) => c.trim().length > 0, "Write some code first."),
});

const testRow = z.object({
  position: z.number(),
  args: z.array(jsonValueSchema),
  expected: jsonValueSchema,
});

/**
 * Submit: grade the learner's code against sample AND hidden tests in the
 * sandbox. Hidden tests are read here with the service key and never returned.
 */
export async function submitSolutionAction(slug: string, code: string): Promise<SubmitResult> {
  const { user } = await requireOnboardedUser(`/problems/${encodeURIComponent(slug)}`);
  const input = submitSchema.safeParse({ slug, code });
  if (!input.success) {
    return { status: "error", message: input.error.issues[0]?.message ?? "Invalid submission." };
  }

  const [perMinute, perDay] = [RATE_LIMITS.submitPerUserMinute, RATE_LIMITS.submitPerUserDay];
  if (
    !(await consumeRateLimit(`submit:min:${user.id}`, perMinute.limit, perMinute.windowSeconds))
  ) {
    return {
      status: "error",
      message: "You are submitting very quickly. Wait a minute and try again.",
    };
  }
  if (!(await consumeRateLimit(`submit:day:${user.id}`, perDay.limit, perDay.windowSeconds))) {
    return {
      status: "error",
      message: "You have reached today's submission limit. Try again tomorrow.",
    };
  }

  const grader = getGrader();
  if (!grader) {
    return {
      status: "error",
      message: "Grading is not set up on this server yet. Use Run to test against the examples.",
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: problem } = await admin
    .from("problems")
    .select(
      "id, function_name, time_limit_ms, memory_mb, problem_sample_tests (position, args, expected), problem_hidden_tests (position, args, expected), problem_grading (compare)",
    )
    .eq("slug", input.data.slug)
    .eq("status", "published")
    .maybeSingle();
  if (!problem) return { status: "error", message: "This problem could not be found." };

  const samples = z.array(testRow).safeParse(problem.problem_sample_tests);
  const hidden = z.array(testRow).safeParse(problem.problem_hidden_tests);
  if (!samples.success || !hidden.success) {
    console.error("submit: problem tests are malformed", problem.id);
    return { status: "error", message: "This problem cannot be graded right now." };
  }
  const grading = Array.isArray(problem.problem_grading)
    ? problem.problem_grading[0]
    : problem.problem_grading;

  const xp = await xpFeedback(`problem:${problem.id}:${user.id}`);
  const { data: submissionId, error: startError } = await admin.rpc("start_submission", {
    p_user: user.id,
    p_problem: problem.id,
    p_code: input.data.code,
  });
  if (startError || typeof submissionId !== "string") {
    return {
      status: "error",
      message: startError?.message.includes("submission_in_progress")
        ? "Your previous submission is still being checked. Wait for it to finish."
        : "Your submission could not be started. Try again.",
    };
  }

  const byPos = (a: { position: number }, b: { position: number }) => a.position - b.position;
  let verdict: Verdict;
  try {
    verdict = await grade(
      {
        code: input.data.code,
        functionName: problem.function_name as string,
        timeLimitMs: problem.time_limit_ms as number,
        memoryMb: problem.memory_mb as number,
        compare: grading?.compare ?? {},
        tests: [
          ...samples.data
            .sort(byPos)
            .map((t) => ({ hidden: false, args: t.args, expected: t.expected })),
          ...hidden.data
            .sort(byPos)
            .map((t) => ({ hidden: true, args: t.args, expected: t.expected })),
        ],
      },
      grader,
    );
  } catch (error) {
    console.error(
      `submit: grader ${grader.name} failed`,
      error instanceof Error ? error.message : error,
    );
    verdict = { status: "internal_error", passed: 0, total: 0, runtimeMs: 0, results: [] };
  }

  const { error: finishError } = await admin.rpc("finish_submission", {
    p_submission: submissionId,
    p_status: verdict.status,
    p_passed: verdict.passed,
    p_total: verdict.total,
    p_results: verdict.results,
    p_runtime_ms: verdict.runtimeMs,
  });
  if (finishError) console.error("submit: could not record verdict", finishError.message);

  const xpAwarded = verdict.status === "accepted" && !finishError ? await xp.after() : null;

  revalidatePath(`/problems/${input.data.slug}`);
  revalidatePath("/problems");
  revalidatePath("/dashboard");
  return {
    status: "graded",
    submissionId,
    verdict,
    ...(xpAwarded ? { xpAwarded } : {}),
    ...(verdict.status === "internal_error"
      ? {
          message:
            "We could not grade this submission. It does not count against you. Try again soon.",
        }
      : {}),
  };
}
