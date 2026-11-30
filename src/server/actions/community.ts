"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import {
  AVATAR_TYPES,
  checkAvatar,
  communitySettingsSchema,
  connectionNoteSchema,
  messageSchema,
} from "@/lib/validation/community";
import { usernameSchema } from "@/lib/validation/teams";
import { audit } from "@/server/audit";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Community actions. Owner settings go through RLS with the user's session;
 * pictures, connections and messages go through service_role SQL functions
 * that re-check age, listing, blocks and connection status.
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
  community_adults_only: "The community is for adult learner accounts.",
  adults_only: "The community is for members aged 18 and over.",
  profile_not_found: "This profile is not available.",
  already_connected: "You are already connected, or a request is waiting.",
  recently_declined: "They declined recently. You can ask again later.",
  connection_not_found: "Connection not found.",
  connection_closed: "This request has already been answered.",
  not_connected: "You can message once they accept your request.",
  blocked: "You cannot do that while one of you has blocked the other.",
  invalid_message: "Messages can be 1 to 2,000 characters.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  console.error("community action failed", error.code, error.message);
  return fallback;
}

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

export async function saveCommunityAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/profile");
  const raw = {
    isListed: formData.get("isListed") === "on",
    headline: text(formData, "headline"),
    openToCollaborate: formData.get("openToCollaborate") === "on",
    collaborateNote: text(formData, "collaborateNote"),
  };
  const values = {
    ...raw,
    isListed: raw.isListed ? "on" : "",
    openToCollaborate: raw.openToCollaborate ? "on" : "",
  };
  const parsed = communitySettingsSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  if (!(await limited(user.id, "settingsPerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const row = {
    is_listed: parsed.data.isListed,
    headline: parsed.data.headline,
    open_to_collaborate: parsed.data.openToCollaborate,
    collaborate_note: parsed.data.collaborateNote,
  };
  const { data: existing } = await supabase
    .from("community_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  const { error } = existing
    ? await supabase.from("community_profiles").update(row).eq("user_id", user.id)
    : await supabase.from("community_profiles").insert({ user_id: user.id, ...row });
  if (error)
    return {
      status: "error",
      message: friendly(error, "Your community settings could not be saved."),
      values,
    };
  revalidatePath("/settings/profile");
  if (profile.username) revalidatePath(`/people/${profile.username}`);
  return {
    status: "success",
    message: parsed.data.isListed
      ? "Saved. Signed-in members can now find you in Community."
      : "Saved. You are not listed in Community.",
    values,
  };
}

/** Uploads a checked picture to the private bucket and points the profile at it. */
export async function uploadAvatarAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/profile");
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0)
    return { status: "error", fields: { avatar: "Choose a picture." } };
  if (!(await limited(user.id, "avatarPerUser"))) return TOO_MANY;
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const checked = checkAvatar(head, file.size);
  if (!checked.ok) return { status: "error", fields: { avatar: checked.message } };
  const admin = createSupabaseAdminClient();
  const path = `${user.id}/${randomUUID()}.${AVATAR_TYPES[checked.mime]}`;
  const { error: uploadError } = await admin.storage
    .from("avatars")
    .upload(path, file, { contentType: checked.mime, upsert: false });
  if (uploadError) {
    console.error("avatar upload failed", uploadError.message);
    return { status: "error", message: "Your picture could not be uploaded. Please try again." };
  }
  const { data: old, error } = await admin.rpc("set_avatar", { p_user: user.id, p_path: path });
  if (error) {
    await admin.storage.from("avatars").remove([path]);
    return { status: "error", message: "Your picture could not be saved." };
  }
  if (typeof old === "string" && old) await admin.storage.from("avatars").remove([old]);
  await audit(user.id, "profile.avatar", "profile", user.id, {
    size: file.size,
    mime: checked.mime,
  });
  revalidatePath("/", "layout");
  return { status: "success", message: "Picture updated." };
}

export async function removeAvatarAction(): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/profile");
  if (!(await limited(user.id, "avatarPerUser"))) return TOO_MANY;
  const admin = createSupabaseAdminClient();
  const { data: old } = await admin.rpc("set_avatar", { p_user: user.id, p_path: null });
  if (typeof old === "string" && old) await admin.storage.from("avatars").remove([old]);
  revalidatePath("/", "layout");
  return { status: "success", message: "Picture removed." };
}

export async function connectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const username = text(formData, "username");
  const { user } = await requireOnboardedUser(`/people/${username}`);
  const note = connectionNoteSchema.safeParse(text(formData, "note"));
  if (!usernameSchema.safeParse(username).success)
    return { status: "error", message: "Unknown person." };
  if (!note.success) return { status: "error", fields: { note: note.error.issues[0]!.message } };
  if (!(await limited(user.id, "connectionRequestPerUserDay"))) {
    return { status: "error", message: "You have sent many requests today. Try again tomorrow." };
  }
  const { error } = await createSupabaseAdminClient().rpc("send_connection_request", {
    p_user: user.id,
    p_username: username,
    p_note: note.data,
  });
  if (error)
    return { status: "error", message: friendly(error, "Your request could not be sent.") };
  revalidatePath(`/people/${username}`);
  revalidatePath("/messages");
  return { status: "success", message: "Request sent. You can message once they accept." };
}

export async function connectionStepAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/messages");
  const id = text(formData, "connectionId");
  const step = text(formData, "step");
  if (!isUuid(id) || !["accept", "decline", "remove"].includes(step))
    return { status: "error", message: "Unknown request." };
  if (!(await limited(user.id, "connectionActionPerUser"))) return TOO_MANY;
  const db = createSupabaseAdminClient();
  const { error } =
    step === "remove"
      ? await db.rpc("remove_connection", { p_user: user.id, p_connection: id })
      : await db.rpc("respond_connection", {
          p_user: user.id,
          p_connection: id,
          p_accept: step === "accept",
        });
  if (error) return { status: "error", message: friendly(error, "That could not be done.") };
  await audit(user.id, `connection.${step}`, "connection", id);
  revalidatePath("/messages");
  if (step === "accept") redirect(`/messages/${id}`);
  if (step === "remove") redirect("/messages");
  return { status: "success" };
}

export async function sendDirectMessageAction(
  connectionId: string,
  body: string,
): Promise<
  | { ok: true; message: { id: number; sender_id: string; body: string; created_at: string } }
  | { ok: false; error: string }
> {
  const { user } = await requireOnboardedUser("/messages");
  const parsed = messageSchema.safeParse(body);
  if (!isUuid(connectionId)) return { ok: false, error: "Unknown conversation." };
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "directMessagePerUserMinute"))) {
    return { ok: false, error: "You are sending messages quickly. Wait a moment." };
  }
  const { data, error } = await createSupabaseAdminClient().rpc("send_direct_message", {
    p_user: user.id,
    p_connection: connectionId,
    p_body: parsed.data,
  });
  if (error || typeof data !== "number")
    return { ok: false, error: friendly(error, "Your message could not be sent.") };
  return {
    ok: true,
    message: {
      id: data,
      sender_id: user.id,
      body: parsed.data,
      created_at: new Date().toISOString(),
    },
  };
}

export async function moderateCommunityAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/admin/moderation");
  if (!(await isAdmin()))
    return { status: "error", message: "You do not have permission to do that." };
  const target = text(formData, "targetId");
  const hide = text(formData, "hide") === "1";
  const report = text(formData, "reportId");
  if (!isUuid(target) || (report && !isUuid(report)))
    return { status: "error", message: "Unknown action." };
  if (!(await limited(user.id, "adminPerUser"))) return TOO_MANY;
  const db = createSupabaseAdminClient();
  const reason = text(formData, "reason").slice(0, 500);
  const { error } = await db.rpc("moderate_community", {
    p_admin: user.id,
    p_target: target,
    p_hide: hide,
    p_reason: reason,
  });
  if (error)
    return {
      status: "error",
      message: "That could not be done (the person may have no community profile).",
    };
  if (report) {
    await db
      .from("reports")
      .update({
        status: "actioned",
        resolution: reason || (hide ? "Community profile hidden" : "Community profile shown"),
        resolved_by: user.id,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", report)
      .eq("status", "open");
  }
  revalidatePath("/admin/moderation");
  return { status: "success", message: "Done." };
}
