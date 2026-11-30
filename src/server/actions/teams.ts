"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import {
  contributionSchema,
  messageSchema,
  repoSchema,
  taskSchema,
  teamSchema,
  usernameSchema,
} from "@/lib/validation/teams";
import { requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { getOrigin } from "@/server/request";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Team actions. Each re-checks the session, validates with Zod and rate-limits.
 * Sensitive changes (membership, roles, invites, chat, accepting contributions)
 * go through service_role SQL functions that check the team role again; the
 * task board, links and logging your own contribution are RLS-checked writes.
 */

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const uuid = (v: string) => z.uuid().safeParse(v).success;
const TOO_MANY: FormState = {
  status: "error",
  message: "Too many changes. Please wait a few minutes.",
};

const MESSAGES: Record<string, string> = {
  not_allowed: "You do not have permission to do that in this team.",
  user_not_found: "No learner has that username.",
  already_member: "That person is already in the team.",
  team_full: "The team is full.",
  invite_not_found: "This invite is no longer valid.",
  invite_expired: "This invite has expired. Ask for a new one.",
  owner_must_hand_over: "Make someone else the owner before you leave.",
  invalid_member: "That person is not in the team.",
  own_contribution: "Someone else in the team must accept your contribution.",
  contribution_not_pending: "That contribution was already decided.",
  not_onboarded: "Finish setting up your account first.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string): string {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  console.error("team action failed", error.code, error.message);
  return fallback;
}

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

export async function createTeamAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/teams");
  const values = { name: text(formData, "name"), description: text(formData, "description") };
  const parsed = teamSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      fields: { [String(parsed.error.issues[0]!.path[0])]: parsed.error.issues[0]!.message },
      values,
    };
  }
  if (!(await limited(user.id, "teamCreatePerUser"))) return { ...TOO_MANY, values };
  const { data, error } = await createSupabaseAdminClient().rpc("create_team", {
    p_user: user.id,
    p_name: parsed.data.name,
    p_description: parsed.data.description,
  });
  if (error || typeof data !== "string") {
    return { status: "error", message: friendly(error, "The team could not be created."), values };
  }
  redirect(`/teams/${data}`);
}

export async function inviteByUsernameAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  const username = usernameSchema.safeParse(text(formData, "username"));
  if (!uuid(teamId)) return { status: "error", message: "Unknown team." };
  if (!username.success)
    return { status: "error", fields: { username: username.error.issues[0]!.message } };
  if (!(await limited(user.id, "teamInvitePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("invite_by_username", {
    p_actor: user.id,
    p_team: teamId,
    p_username: username.data,
  });
  if (error)
    return {
      status: "error",
      fields: { username: friendly(error, "The invite could not be sent.") },
    };
  revalidatePath(`/teams/${teamId}`);
  return {
    status: "success",
    message: `Invited @${username.data}. They will see it on their Teams page.`,
  };
}

export async function createInviteLinkAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId)) return { status: "error", message: "Unknown team." };
  if (!(await limited(user.id, "teamInvitePerUser"))) return TOO_MANY;
  // Only a hash is stored, so the link cannot be read back from the database.
  const token = randomBytes(24).toString("base64url");
  const hash = createHash("sha256").update(token).digest("hex");
  const { error } = await createSupabaseAdminClient().rpc("create_invite_link", {
    p_actor: user.id,
    p_team: teamId,
    p_token_hash: hash,
  });
  if (error) return { status: "error", message: friendly(error, "The link could not be created.") };
  revalidatePath(`/teams/${teamId}`);
  return {
    status: "success",
    message: "New invite link. It works for 7 days; making another one turns this one off.",
    values: { link: `${await getOrigin()}/teams/join/${token}` },
  };
}

export async function respondToInviteAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/teams");
  const inviteId = text(formData, "inviteId");
  const accept = text(formData, "decision") === "accept";
  if (!uuid(inviteId)) return { status: "error", message: "Unknown invite." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const { data, error } = await createSupabaseAdminClient().rpc("respond_to_invite", {
    p_user: user.id,
    p_invite: inviteId,
    p_accept: accept,
  });
  if (error)
    return { status: "error", message: friendly(error, "We could not answer the invite.") };
  revalidatePath("/teams");
  if (accept && typeof data === "string") redirect(`/teams/${data}`);
  return { status: "success", message: "Invite declined." };
}

export async function joinByLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = text(formData, "token");
  const { user } = await requireOnboardedUser(`/teams/join/${encodeURIComponent(token)}`);
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token))
    return { status: "error", message: "This invite link is not valid." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const hash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await createSupabaseAdminClient().rpc("join_by_link", {
    p_user: user.id,
    p_token_hash: hash,
  });
  if (error || typeof data !== "string") {
    return { status: "error", message: friendly(error, "We could not add you to the team.") };
  }
  redirect(`/teams/${data}`);
}

export async function setRoleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const target = text(formData, "userId");
  const role = text(formData, "role");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId) || !uuid(target) || !["owner", "maintainer", "member"].includes(role)) {
    return { status: "error", message: "Invalid change." };
  }
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("set_team_role", {
    p_actor: user.id,
    p_team: teamId,
    p_user: target,
    p_role: role,
  });
  if (error) return { status: "error", message: friendly(error, "The role could not be changed.") };
  revalidatePath(`/teams/${teamId}`);
  return {
    status: "success",
    message: role === "owner" ? "Ownership handed over." : "Role updated.",
  };
}

export async function removeMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const target = text(formData, "userId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId) || !uuid(target)) return { status: "error", message: "Invalid change." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("remove_team_member", {
    p_actor: user.id,
    p_team: teamId,
    p_user: target,
  });
  if (error) return { status: "error", message: friendly(error, "That could not be done.") };
  revalidatePath("/teams");
  if (target === user.id) redirect("/teams");
  revalidatePath(`/teams/${teamId}`);
  return { status: "success", message: "Removed from the team." };
}

export async function addTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  const values = { title: text(formData, "title"), assignee: text(formData, "assignee") };
  const parsed = taskSchema.safeParse(values);
  if (!uuid(teamId)) return { status: "error", message: "Unknown team." };
  if (!parsed.success)
    return { status: "error", fields: { title: parsed.error.issues[0]!.message }, values };
  if (!(await limited(user.id, "teamWritePerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("team_tasks").insert({
    team_id: teamId,
    title: parsed.data.title,
    created_by: user.id,
    assignee_id: parsed.data.assignee || null,
  });
  if (error) return { status: "error", message: "The task could not be added.", values };
  revalidatePath(`/teams/${teamId}`);
  return { status: "success" };
}

export async function updateTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const taskId = text(formData, "taskId");
  const status = text(formData, "status");
  const op = text(formData, "op");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId) || !uuid(taskId)) return { status: "error", message: "Unknown task." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const supabase = await createSupabaseServerClient();
  const query =
    op === "delete"
      ? supabase.from("team_tasks").delete().eq("id", taskId).eq("team_id", teamId).select("id")
      : ["todo", "doing", "done"].includes(status)
        ? supabase
            .from("team_tasks")
            .update({ status })
            .eq("id", taskId)
            .eq("team_id", teamId)
            .select("id")
        : null;
  if (!query) return { status: "error", message: "Unknown change." };
  const { data, error } = await query;
  if (error || !data?.length) return { status: "error", message: "The task could not be changed." };
  revalidatePath(`/teams/${teamId}`);
  return { status: "success" };
}

export async function sendMessageAction(
  teamId: string,
  body: string,
): Promise<
  | { ok: true; message: { id: number; user_id: string; body: string; created_at: string } }
  | { ok: false; error: string }
> {
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  const parsed = messageSchema.safeParse(body);
  if (!uuid(teamId)) return { ok: false, error: "Unknown team." };
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "chatPerUser"))) {
    return { ok: false, error: "You are sending messages very quickly. Wait a moment." };
  }
  const { data, error } = await createSupabaseAdminClient().rpc("send_team_message", {
    p_user: user.id,
    p_team: teamId,
    p_body: parsed.data,
  });
  if (error || typeof data !== "number")
    return { ok: false, error: friendly(error, "The message was not sent.") };
  return {
    ok: true,
    message: {
      id: data,
      user_id: user.id,
      body: parsed.data,
      created_at: new Date().toISOString(),
    },
  };
}

export async function addRepoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  const values = { url: text(formData, "url"), projectId: text(formData, "projectId") };
  const parsed = repoSchema.safeParse(values);
  if (!uuid(teamId)) return { status: "error", message: "Unknown team." };
  if (!parsed.success)
    return { status: "error", fields: { url: parsed.error.issues[0]!.message }, values };
  if (!(await limited(user.id, "teamWritePerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("team_repos").insert({
    team_id: teamId,
    url: parsed.data.url.replace(/\/$/, ""),
    project_id: parsed.data.projectId || null,
    added_by: user.id,
  });
  if (error) {
    return {
      status: "error",
      fields: {
        url:
          error.code === "23505"
            ? "That repository is already linked."
            : "The link could not be added.",
      },
      values,
    };
  }
  revalidatePath(`/teams/${teamId}`);
  return { status: "success", message: "Repository linked." };
}

export async function removeRepoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const repoId = text(formData, "repoId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId) || !uuid(repoId)) return { status: "error", message: "Unknown link." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("team_repos")
    .delete()
    .eq("id", repoId)
    .eq("team_id", teamId)
    .select("id");
  if (error || !data?.length) return { status: "error", message: "You cannot remove that link." };
  revalidatePath(`/teams/${teamId}`);
  return { status: "success" };
}

export async function logContributionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  // "p:<id>" logs work on a team project, "h:<id>" on a hackathon entry.
  const target = text(formData, "target");
  const kind = target.slice(0, 2);
  const values = {
    projectId: kind === "p:" || kind === "h:" ? target.slice(2) : "",
    title: text(formData, "title"),
    description: text(formData, "description"),
    link: text(formData, "link"),
  };
  const parsed = contributionSchema.safeParse(values);
  if (!uuid(teamId)) return { status: "error", message: "Unknown team." };
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return {
      status: "error",
      fields: { [String(issue.path[0])]: issue.message },
      values: { ...values, target },
    };
  }
  if (!(await limited(user.id, "teamWritePerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contributions").insert({
    team_id: teamId,
    project_id: kind === "p:" ? parsed.data.projectId : null,
    hackathon_id: kind === "h:" ? parsed.data.projectId : null,
    user_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    link: parsed.data.link || null,
  });
  if (error) return { status: "error", message: "The contribution could not be saved.", values };
  revalidatePath(`/teams/${teamId}`);
  return { status: "success", message: "Logged. An owner or maintainer will review it." };
}

export async function reviewContributionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const teamId = text(formData, "teamId");
  const contributionId = text(formData, "contributionId");
  const accept = text(formData, "decision") === "accept";
  const { user } = await requireOnboardedUser(`/teams/${teamId}`);
  if (!uuid(teamId) || !uuid(contributionId))
    return { status: "error", message: "Unknown contribution." };
  if (!(await limited(user.id, "teamWritePerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("review_contribution", {
    p_actor: user.id,
    p_contribution: contributionId,
    p_accept: accept,
  });
  if (error) return { status: "error", message: friendly(error, "That could not be saved.") };
  revalidatePath(`/teams/${teamId}`);
  return { status: "success", message: accept ? "Accepted." : "Rejected." };
}
