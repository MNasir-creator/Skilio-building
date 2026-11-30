import "server-only";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/server/supabase/server";

export type ProjectKind = "guided" | "real_world";

export interface ProjectListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  kind: ProjectKind;
  team_allowed: boolean;
  is_sample: boolean;
}

export interface Criterion {
  id: string;
  position: number;
  title: string;
  description: string;
  weight: number;
}

export interface ProjectDetail extends ProjectListItem {
  brief_md: string;
  pass_percent: number;
  steps: { id: string; position: number; title: string; body_md: string }[];
  rubric: Criterion[];
}

export interface SubmissionView {
  id: string;
  team_id: string | null;
  repo_url: string;
  notes: string;
  status: "submitted" | "passed" | "failed";
  score_percent: number | null;
  created_at: string;
  review: {
    passed: boolean;
    score_percent: number;
    comments: string;
    scores: { criterion_id: string; score: number; comment: string }[];
  } | null;
}

const configured = () => readPublicEnv().ok;
const LIST = "id, slug, title, summary, kind, team_allowed, is_sample";

export async function listProjects(): Promise<ProjectListItem[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("projects").select(LIST).order("position");
  if (error) {
    console.error("projects: list failed", error.message);
    throw new Error("Could not load projects.");
  }
  return (data ?? []) as ProjectListItem[];
}

export async function getProject(slug: string): Promise<ProjectDetail | null> {
  if (!configured() || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `${LIST}, brief_md, pass_percent, project_steps (id, position, title, body_md), rubric_criteria (id, position, title, description, weight)`,
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("projects: read failed", error.message);
    throw new Error("Could not load this project.");
  }
  if (!data) return null;
  const { project_steps, rubric_criteria, ...rest } = data as unknown as ProjectDetail & {
    project_steps: ProjectDetail["steps"];
    rubric_criteria: Criterion[];
  };
  const byPos = <T extends { position: number }>(a: T, b: T) => a.position - b.position;
  return {
    ...rest,
    steps: [...(project_steps ?? [])].sort(byPos),
    rubric: [...(rubric_criteria ?? [])].sort(byPos),
  };
}

/** The learner's own and their teams' submissions for a project, newest first (RLS-limited). */
export async function getVisibleSubmissions(projectId: string): Promise<SubmissionView[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("project_submissions")
    .select(
      "id, team_id, repo_url, notes, status, score_percent, created_at, reviews (passed, score_percent, comments, review_scores (criterion_id, score, comment))",
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) {
    console.error("projects: submissions read failed", error.message);
    return [];
  }
  type Row = Omit<SubmissionView, "review"> & {
    reviews:
      | {
          passed: boolean;
          score_percent: number;
          comments: string;
          review_scores: { criterion_id: string; score: number; comment: string }[] | null;
        }
      | { passed: boolean; score_percent: number; comments: string; review_scores: null }[]
      | null;
  };
  return ((data ?? []) as unknown as Row[]).map(({ reviews, ...rest }) => {
    // One review per submission (unique), returned as an object or a one-item list.
    const review = Array.isArray(reviews) ? reviews[0] : reviews;
    return {
      ...rest,
      review: review
        ? {
            passed: review.passed,
            score_percent: review.score_percent,
            comments: review.comments,
            scores: review.review_scores ?? [],
          }
        : null,
    };
  });
}

/** Project ids the learner has verified (solo or with a team). */
export async function getVerifiedProjectIds(): Promise<Set<string>> {
  if (!configured()) return new Set();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("project_completions").select("project_id");
  return new Set((data ?? []).map((r) => r.project_id as string));
}
