"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import { zonedLocalToUtc } from "@/lib/timezones";
import {
  announcementSchema,
  criteriaSchema,
  entrySchema,
  hackathonSchema,
  judgeScoresSchema,
} from "@/lib/validation/hackathons";
import { usernameSchema } from "@/lib/validation/teams";
import { audit } from "@/server/audit";
import { requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Hackathon actions. Each re-checks the session, validates with Zod and
 * rate-limits; the SQL functions check the caller's role and every deadline
 * again with the database clock.
 */

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const isUuid = (v: string) => z.uuid().safeParse(v).success;
const TOO_MANY: FormState = {
  status: "error",
  message: "Too many changes. Please wait a few minutes.",
};

const MESSAGES: Record<string, string> = {
  not_an_organizer: "Only company accounts and admins can create hackathons.",
  not_allowed: "You do not have permission to do that.",
  hackathon_locked: "Results are published, so this event can no longer be changed.",
  scoring_started: "Judges have started scoring, so the rubric can no longer change.",
  admin_approval_needed: "An admin publishes events after checking them.",
  needs_criteria: "Add the judging rubric before publishing.",
  use_publish_results: "Use Publish results to finish the event.",
  not_a_judge: "That person does not have the judge role. An admin can give it to them.",
  judge_is_participant: "That person is taking part in this event, so they cannot judge it.",
  user_not_found: "No account has that username.",
  hackathon_not_found: "This hackathon is not open.",
  registration_not_open: "Registration has not opened yet.",
  registration_closed: "Registration has closed.",
  organizer_or_judge: "Organizers and judges cannot take part in their own event.",
  teams_only: "This hackathon is for teams only.",
  already_registered: "You are already taking part in this hackathon.",
  team_size: "Your team's size is outside this hackathon's limits.",
  member_already_registered: "Someone in your team is already taking part (or judging).",
  registration_not_found: "Registration not found.",
  deadline_passed: "The submission deadline has passed.",
  hackathon_closed: "This hackathon is closed.",
  not_a_judge_here: "You are not a judge for this hackathon.",
  judge_conflict: "You cannot score this entry: you are or were in it.",
  scores_locked: "Results are published, so scores are locked.",
  judging_not_open: "Judging starts after the submission deadline.",
  missing_score: "Score every criterion.",
  invalid_score: "Scores go from 0 to 4.",
  not_publishable: "Results can only be published once, for an approved event.",
  results_published: "Results are already published.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  if (error.code === "23505") return "That web address is already used. Choose another.";
  console.error("hackathon action failed", error.code, error.message);
  return fallback;
}

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

function readEvent(formData: FormData) {
  return {
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    organizerName: text(formData, "organizerName"),
    summary: text(formData, "summary"),
    briefMd: text(formData, "briefMd"),
    prizesMd: text(formData, "prizesMd"),
    registrationOpens: text(formData, "registrationOpens"),
    registrationCloses: text(formData, "registrationCloses"),
    submissionDeadline: text(formData, "submissionDeadline"),
    allowSolo: formData.get("allowSolo") === "on",
    minTeamSize: text(formData, "minTeamSize") || "1",
    maxTeamSize: text(formData, "maxTeamSize") || "6",
  };
}

function eventPayload(v: z.infer<typeof hackathonSchema>, tz: string) {
  const at = (s: string) => zonedLocalToUtc(s, tz)?.toISOString();
  return {
    slug: v.slug,
    title: v.title,
    summary: v.summary,
    organizer_name: v.organizerName,
    brief_md: v.briefMd,
    prizes_md: v.prizesMd,
    registration_opens_at: at(v.registrationOpens),
    registration_closes_at: at(v.registrationCloses),
    submission_deadline: at(v.submissionDeadline),
    allow_solo: v.allowSolo,
    min_team_size: v.minTeamSize,
    max_team_size: v.maxTeamSize,
  };
}

function stringValues(v: ReturnType<typeof readEvent>) {
  return {
    ...v,
    allowSolo: v.allowSolo ? "on" : "",
    minTeamSize: String(v.minTeamSize),
    maxTeamSize: String(v.maxTeamSize),
  };
}

export async function createHackathonAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/organize/new");
  const raw = readEvent(formData);
  const values = stringValues(raw);
  const parsed = hackathonSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return { ...TOO_MANY, values };
  const { data, error } = await createSupabaseAdminClient().rpc("create_hackathon", {
    p_user: user.id,
    p: eventPayload(parsed.data, profile.timezone),
  });
  if (error || typeof data !== "string") {
    return {
      status: "error",
      message: friendly(error, "The hackathon could not be created."),
      values,
    };
  }
  await audit(user.id, "hackathon.create", "hackathon", data, { slug: parsed.data.slug });
  redirect(`/organize/${data}?created=1`);
}

export async function updateHackathonAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const { user, profile } = await requireOnboardedUser(`/organize/${id}`);
  const raw = readEvent(formData);
  const values = stringValues(raw);
  const parsed = hackathonSchema.safeParse(raw);
  if (!isUuid(id)) return { status: "error", message: "Unknown hackathon." };
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return { ...TOO_MANY, values };
  const payload: Record<string, unknown> = eventPayload(parsed.data, profile.timezone);
  delete payload.slug; // the web address stays fixed once created
  const { error } = await createSupabaseAdminClient().rpc("update_hackathon", {
    p_user: user.id,
    p_hackathon: id,
    p: payload,
  });
  if (error)
    return { status: "error", message: friendly(error, "The changes could not be saved."), values };
  await audit(user.id, "hackathon.update", "hackathon", id);
  revalidatePath(`/organize/${id}`);
  revalidatePath("/hackathons", "layout");
  return { status: "success", message: "Saved.", values };
}

export async function setCriteriaAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  const rows = [];
  for (let i = 0; i < 10; i += 1) {
    const title = text(formData, `title:${i}`).trim();
    if (!title) continue;
    rows.push({
      title,
      description: text(formData, `description:${i}`),
      weight: text(formData, `weight:${i}`) || "1",
    });
  }
  const parsed = criteriaSchema.safeParse(rows);
  if (!isUuid(id)) return { status: "error", message: "Unknown hackathon." };
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("set_hackathon_criteria", {
    p_user: user.id,
    p_hackathon: id,
    p_criteria: parsed.data,
  });
  if (error) return { status: "error", message: friendly(error, "The rubric could not be saved.") };
  revalidatePath(`/organize/${id}`);
  return { status: "success", message: "Rubric saved." };
}

export async function setHackathonStatusAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const status = text(formData, "status");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  if (!isUuid(id) || !["draft", "pending_review", "published", "cancelled"].includes(status)) {
    return { status: "error", message: "Unknown change." };
  }
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("set_hackathon_status", {
    p_user: user.id,
    p_hackathon: id,
    p_status: status,
  });
  if (error)
    return { status: "error", message: friendly(error, "The status could not be changed.") };
  await audit(user.id, "hackathon.status", "hackathon", id, { status });
  revalidatePath(`/organize/${id}`);
  revalidatePath("/organize");
  revalidatePath("/hackathons", "layout");
  return { status: "success", message: status === "published" ? "Published." : "Updated." };
}

export async function postAnnouncementAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  const values = { title: text(formData, "title"), body: text(formData, "body") };
  const parsed = announcementSchema.safeParse(values);
  if (!isUuid(id)) return { status: "error", message: "Unknown hackathon." };
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return { ...TOO_MANY, values };
  const { error } = await createSupabaseAdminClient().rpc("post_announcement", {
    p_user: user.id,
    p_hackathon: id,
    p_title: parsed.data.title,
    p_body: parsed.data.body,
  });
  if (error)
    return {
      status: "error",
      message: friendly(error, "The announcement could not be posted."),
      values,
    };
  revalidatePath(`/organize/${id}`);
  revalidatePath("/hackathons", "layout");
  return { status: "success", message: "Announcement posted." };
}

export async function assignJudgeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  const username = usernameSchema.safeParse(text(formData, "username"));
  if (!isUuid(id)) return { status: "error", message: "Unknown hackathon." };
  if (!username.success)
    return { status: "error", fields: { username: username.error.issues[0]!.message } };
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("assign_judge", {
    p_user: user.id,
    p_hackathon: id,
    p_username: username.data,
  });
  if (error)
    return {
      status: "error",
      fields: { username: friendly(error, "The judge could not be added.") },
    };
  await audit(user.id, "hackathon.judge_assign", "hackathon", id, { username: username.data });
  revalidatePath(`/organize/${id}`);
  return { status: "success", message: `@${username.data} is now a judge for this event.` };
}

export async function removeJudgeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const judge = text(formData, "judgeId");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  if (!isUuid(id) || !isUuid(judge)) return { status: "error", message: "Unknown judge." };
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("remove_judge", {
    p_user: user.id,
    p_hackathon: id,
    p_judge: judge,
  });
  if (error)
    return { status: "error", message: friendly(error, "The judge could not be removed.") };
  await audit(user.id, "hackathon.judge_remove", "hackathon", id, { judge });
  revalidatePath(`/organize/${id}`);
  return { status: "success" };
}

export async function publishResultsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const { user } = await requireOnboardedUser(`/organize/${id}`);
  if (!isUuid(id)) return { status: "error", message: "Unknown hackathon." };
  if (!(await limited(user.id, "hackathonOrganizePerUser"))) return TOO_MANY;
  const { data, error } = await createSupabaseAdminClient().rpc("publish_hackathon_results", {
    p_user: user.id,
    p_hackathon: id,
  });
  if (error)
    return { status: "error", message: friendly(error, "The results could not be published.") };
  await audit(user.id, "hackathon.publish_results", "hackathon", id, { ranked: data });
  revalidatePath(`/organize/${id}`);
  revalidatePath("/hackathons", "layout");
  revalidatePath("/dashboard");
  return {
    status: "success",
    message: `Results published: ${data} ranked entries. Medals are awarded.`,
  };
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = text(formData, "hackathonId");
  const slug = text(formData, "slug");
  const team = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/hackathons/${slug}`);
  if (!isUuid(id) || (team !== "" && !isUuid(team)))
    return { status: "error", message: "Unknown choice." };
  if (!(await limited(user.id, "hackathonJoinPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("register_for_hackathon", {
    p_user: user.id,
    p_hackathon: id,
    p_team: team || null,
  });
  if (error) return { status: "error", message: friendly(error, "You could not be registered.") };
  revalidatePath(`/hackathons/${slug}`);
  return {
    status: "success",
    message: "You are registered. Submit your entry before the deadline.",
  };
}

export async function withdrawAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const registration = text(formData, "registrationId");
  const slug = text(formData, "slug");
  const { user } = await requireOnboardedUser(`/hackathons/${slug}`);
  if (!isUuid(registration)) return { status: "error", message: "Unknown registration." };
  if (!(await limited(user.id, "hackathonJoinPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("withdraw_registration", {
    p_user: user.id,
    p_registration: registration,
  });
  if (error) return { status: "error", message: friendly(error, "That could not be done.") };
  revalidatePath(`/hackathons/${slug}`);
  return { status: "success", message: "You have withdrawn." };
}

export async function submitEntryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const registration = text(formData, "registrationId");
  const slug = text(formData, "slug");
  const { user } = await requireOnboardedUser(`/hackathons/${slug}`);
  const values = {
    repoUrl: text(formData, "repoUrl"),
    demoUrl: text(formData, "demoUrl"),
    description: text(formData, "description"),
  };
  const parsed = entrySchema.safeParse(values);
  if (!isUuid(registration)) return { status: "error", message: "Unknown registration." };
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  if (!(await limited(user.id, "hackathonJoinPerUser"))) return { ...TOO_MANY, values };
  const { error } = await createSupabaseAdminClient().rpc("submit_hackathon_entry", {
    p_user: user.id,
    p_registration: registration,
    p_repo_url: parsed.data.repoUrl.replace(/\/$/, ""),
    p_demo_url: parsed.data.demoUrl,
    p_description: parsed.data.description,
  });
  if (error)
    return { status: "error", message: friendly(error, "Your entry could not be saved."), values };
  revalidatePath(`/hackathons/${slug}`);
  return {
    status: "success",
    message: "Entry saved. You can update it until the deadline.",
    values,
  };
}

export async function saveScoresAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const entry = text(formData, "entryId");
  const hackathon = text(formData, "hackathonId");
  const { user } = await requireOnboardedUser(`/judge/${hackathon}`);
  const scores: Record<string, number> = {};
  for (const [key, value] of formData.entries()) {
    const m = key.match(/^score:(.+)$/);
    if (m && typeof value === "string") scores[m[1]!] = Number(value);
  }
  const parsed = judgeScoresSchema.safeParse(scores);
  if (!isUuid(entry) || !isUuid(hackathon)) return { status: "error", message: "Unknown entry." };
  if (!parsed.success) return { status: "error", message: "Score every criterion from 0 to 4." };
  if (!(await limited(user.id, "judgeScorePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("save_judge_scores", {
    p_judge: user.id,
    p_entry: entry,
    p_scores: parsed.data,
    p_comments: text(formData, "comments").slice(0, 4000),
  });
  if (error)
    return { status: "error", message: friendly(error, "Your scores could not be saved.") };
  revalidatePath(`/judge/${hackathon}`);
  redirect(`/judge/${hackathon}?saved=1`);
}
