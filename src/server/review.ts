import "server-only";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export interface QueueItem {
  submission_id: string;
  project_title: string;
  project_kind: "guided" | "real_world";
  team_name: string | null;
  submitter_username: string | null;
  repo_url: string;
  created_at: string;
}

/** Open submissions this reviewer may review. The database filters out every conflict. */
export async function getReviewQueue(reviewerId: string): Promise<QueueItem[]> {
  const { data, error } = await createSupabaseAdminClient().rpc("review_queue", {
    p_reviewer: reviewerId,
  });
  if (error) {
    console.error("review: queue failed", error.message);
    throw new Error("Could not load the review queue.");
  }
  return (data ?? []) as QueueItem[];
}

export interface ReviewTarget extends QueueItem {
  notes: string;
  project_slug: string;
  pass_percent: number;
  rubric: { id: string; position: number; title: string; description: string; weight: number }[];
  contributions: { username: string | null; title: string; link: string | null }[];
}

/** One submission, only if it is in this reviewer's queue (so conflicts give "not found"). */
export async function getReviewTarget(
  reviewerId: string,
  submissionId: string,
): Promise<ReviewTarget | null> {
  if (!z.uuid().safeParse(submissionId).success) return null;
  const queue = await getReviewQueue(reviewerId);
  const item = queue.find((q) => q.submission_id === submissionId);
  if (!item) return null;
  const admin = createSupabaseAdminClient();
  const { data: sub } = await admin
    .from("project_submissions")
    .select(
      "notes, team_id, project_id, projects (slug, pass_percent, rubric_criteria (id, position, title, description, weight))",
    )
    .eq("id", submissionId)
    .maybeSingle();
  if (!sub) return null;
  const project = (Array.isArray(sub.projects) ? sub.projects[0] : sub.projects) as unknown as {
    slug: string;
    pass_percent: number;
    rubric_criteria: ReviewTarget["rubric"];
  };
  let contributions: ReviewTarget["contributions"] = [];
  if (sub.team_id) {
    const { data: rows } = await admin
      .from("contributions")
      .select("title, link, user_id")
      .eq("team_id", sub.team_id)
      .eq("project_id", sub.project_id)
      .eq("status", "accepted");
    const ids = [...new Set((rows ?? []).map((r) => r.user_id as string))];
    const { data: profiles } = ids.length
      ? await admin.from("profiles").select("id, username").in("id", ids)
      : { data: [] as { id: string; username: string }[] };
    const names = new Map((profiles ?? []).map((p) => [p.id, p.username]));
    contributions = (rows ?? []).map((r) => ({
      username: names.get(r.user_id) ?? null,
      title: r.title,
      link: r.link,
    }));
  }
  return {
    ...item,
    notes: sub.notes,
    project_slug: project.slug,
    pass_percent: project.pass_percent,
    rubric: [...(project.rubric_criteria ?? [])].sort((a, b) => a.position - b.position),
    contributions,
  };
}
