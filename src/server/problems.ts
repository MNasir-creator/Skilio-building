import "server-only";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import { jsonValueSchema, type JsonValue } from "@/lib/grading/values";
import type { PublicTestResult, SubmissionStatus } from "@/lib/grading/verdict";
import { getSessionUser } from "@/server/auth";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Learner-facing problem reads, made with the caller's own session, so RLS
 * applies: drafts and other learners' submissions are invisible, and hidden
 * tests / reference solutions cannot be selected at all.
 */

export type Difficulty = "easy" | "medium" | "hard";

export interface ProblemListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  topic: string;
  difficulty: Difficulty;
  is_sample: boolean;
}

export interface SampleTest {
  position: number;
  args: JsonValue[];
  expected: JsonValue;
}

export interface ProblemDetail extends ProblemListItem {
  statement_md: string;
  function_name: string;
  starter_code: string;
  time_limit_ms: number;
  samples: SampleTest[];
}

export interface SubmissionRow {
  id: string;
  status: SubmissionStatus;
  passed: number | null;
  total: number | null;
  runtime_ms: number | null;
  created_at: string;
  code: string;
  results: PublicTestResult[];
}

const configured = () => readPublicEnv().ok;
const LIST_COLUMNS = "id, slug, title, summary, topic, difficulty, is_sample";

export async function listProblems(): Promise<ProblemListItem[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("problems")
    .select(LIST_COLUMNS)
    .eq("status", "published")
    .order("position");
  if (error) {
    console.error("problems: list failed", error.message);
    throw new Error("Could not load problems.");
  }
  return (data ?? []) as ProblemListItem[];
}

export async function getProblem(slug: string): Promise<ProblemDetail | null> {
  if (
    !configured() ||
    !z
      .string()
      .max(80)
      .regex(/^[a-z0-9-]+$/)
      .safeParse(slug).success
  )
    return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("problems")
    .select(
      `${LIST_COLUMNS}, statement_md, function_name, starter_code, time_limit_ms, problem_sample_tests (position, args, expected)`,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.error("problems: read failed", error.message);
    throw new Error("Could not load this problem.");
  }
  if (!data) return null;
  const { problem_sample_tests, ...rest } = data as unknown as Omit<ProblemDetail, "samples"> & {
    problem_sample_tests: SampleTest[];
  };
  const samples = z
    .array(
      z.object({ position: z.number(), args: z.array(jsonValueSchema), expected: jsonValueSchema }),
    )
    .parse(problem_sample_tests ?? [])
    .sort((a, b) => a.position - b.position);
  return { ...rest, samples };
}

/** Problem ids the signed-in learner has solved (empty when signed out). */
export async function getSolvedProblemIds(): Promise<Set<string>> {
  if (!configured() || !(await getSessionUser())) return new Set();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("submissions").select("problem_id").eq("status", "accepted");
  return new Set((data ?? []).map((r) => r.problem_id as string));
}

/** The signed-in learner's own submissions for one problem, newest first. */
export async function getOwnSubmissions(problemId: string, limit = 20): Promise<SubmissionRow[]> {
  if (!configured() || !(await getSessionUser())) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("id, status, passed, total, runtime_ms, created_at, code, results")
    .eq("problem_id", problemId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("problems: submissions read failed", error.message);
    throw new Error("Could not load your submissions.");
  }
  return (data ?? []) as SubmissionRow[];
}

/**
 * Comparison settings (tolerance, ignore index) so Run in the browser judges
 * the examples the same way the server does. Not secret, but stored next to
 * the reference solution, so only this one column is read, with the service key.
 */
export async function getCompareOptions(problemId: string): Promise<unknown> {
  if (!configured()) return {};
  try {
    const { createSupabaseAdminClient } = await import("@/server/supabase/admin");
    const { data } = await createSupabaseAdminClient()
      .from("problem_grading")
      .select("compare")
      .eq("problem_id", problemId)
      .maybeSingle();
    return data?.compare ?? {};
  } catch {
    // Without the server key Run falls back to default comparison (Submit is unaffected).
    return {};
  }
}

/**
 * The detailed explanation, read with the learner's own session: RLS only
 * returns it after they have an accepted submission for this problem.
 * "locked" when signed out or not solved yet, "none" when the problem has none.
 */
export type Explanation =
  { state: "unlocked"; markdown: string } | { state: "locked" } | { state: "none" };

export async function getExplanation(problemId: string): Promise<Explanation> {
  if (!configured() || !(await getSessionUser())) return { state: "locked" };
  const supabase = await createSupabaseServerClient();
  const { count } = await supabase
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("problem_id", problemId)
    .eq("status", "accepted");
  if (!count) return { state: "locked" };
  const { data, error } = await supabase
    .from("problem_explanations")
    .select("explanation_md")
    .eq("problem_id", problemId)
    .maybeSingle();
  if (error) {
    console.error("problems: explanation read failed", error.message);
    return { state: "locked" };
  }
  return data ? { state: "unlocked", markdown: data.explanation_md as string } : { state: "none" };
}
