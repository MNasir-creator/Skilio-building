"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/forms/form-state";
import { reviewSchema, submitProjectSchema } from "@/lib/validation/teams";
import { requireOnboardedUser, requireReviewer } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};

const MESSAGES: Record<string, string> = {
  project_not_found: "This project is not available.",
  solo_project: "This project is done alone, not as a team.",
  not_allowed: "Only the team's owner or a maintainer can submit for the team.",
  already_verified: "This project is already verified.",
  submission_open: "A submission for this project is already waiting for review.",
  review_conflict: "You cannot review this: it is your own or your team's work.",
  not_a_reviewer: "Only mentors can review projects.",
  submission_not_open: "This submission was already reviewed.",
  missing_score: "Score every part of the rubric.",
  invalid_score: "Scores go from 0 to 4.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  console.error("project action failed", error.code, error.message);
  return fallback;
}

export async function submitProjectAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const slug = text(formData, "slug");
  const { user } = await requireOnboardedUser(`/projects/${slug}`);
  const values = {
    projectId: text(formData, "projectId"),
    teamId: text(formData, "teamId"),
    repoUrl: text(formData, "repoUrl"),
    notes: text(formData, "notes"),
  };
  const parsed = submitProjectSchema.safeParse(values);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  const { limit, windowSeconds } = RATE_LIMITS.projectSubmitPerUser;
  if (!(await consumeRateLimit(`project-submit:${user.id}`, limit, windowSeconds))) {
    return { status: "error", message: "Too many submissions. Try again later.", values };
  }
  const { error } = await createSupabaseAdminClient().rpc("submit_project", {
    p_user: user.id,
    p_project: parsed.data.projectId,
    p_team: parsed.data.teamId || null,
    p_repo_url: parsed.data.repoUrl.replace(/\/$/, ""),
    p_notes: parsed.data.notes,
  });
  if (error)
    return {
      status: "error",
      message: friendly(error, "The project could not be submitted."),
      values,
    };
  revalidatePath(`/projects/${slug}`);
  return { status: "success", message: "Submitted. A mentor will review it." };
}

export async function reviewSubmissionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireReviewer();
  const scores: Record<string, { score: number; comment: string }> = {};
  for (const [key, value] of formData.entries()) {
    const m = key.match(/^score:(.+)$/);
    if (m && typeof value === "string") {
      scores[m[1]!] = { score: Number(value), comment: text(formData, `comment:${m[1]}`) };
    }
  }
  const parsed = reviewSchema.safeParse({
    submissionId: text(formData, "submissionId"),
    comments: text(formData, "comments"),
    scores,
  });
  if (!parsed.success)
    return { status: "error", message: "Score every part of the rubric from 0 to 4." };
  const { limit, windowSeconds } = RATE_LIMITS.reviewPerUser;
  if (!(await consumeRateLimit(`review:${user.id}`, limit, windowSeconds))) {
    return { status: "error", message: "Too many reviews. Try again later." };
  }
  const { error } = await createSupabaseAdminClient().rpc("review_submission", {
    p_reviewer: user.id,
    p_submission: parsed.data.submissionId,
    p_scores: parsed.data.scores,
    p_comments: parsed.data.comments,
  });
  if (error) return { status: "error", message: friendly(error, "The review could not be saved.") };
  revalidatePath("/review");
  redirect("/review?done=1");
}
