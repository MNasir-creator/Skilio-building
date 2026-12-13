"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import {
  FILE_TYPES,
  MAX_FILE_BYTES,
  cleanFileName,
  companySchema,
  contactSchema,
  hireRequestSchema,
  itemSchema,
  portfolioSchema,
  qualificationSchema,
  reportSchema,
  reviewSchema,
  sniffFileType,
  uploadRequestSchema,
} from "@/lib/validation/portfolio";
import { usernameSchema } from "@/lib/validation/teams";
import { audit } from "@/server/audit";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Portfolio, hiring, block/report and moderation actions. Owner edits go
 * through RLS with the user's own session; anything that involves another
 * person goes through service_role SQL functions that re-check every rule.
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
  portfolio_adults_only: "Only adult learner accounts can switch a portfolio on.",
  too_many_items: "You have reached the most projects you can add.",
  too_many_qualifications: "You have reached the most qualifications you can add.",
  too_many_files: "You have reached the most files you can upload (20).",
  clients_only: "Only client accounts in good standing can do that.",
  profile_not_found: "This portfolio is not available.",
  request_pending: "You already have a pending request with this person.",
  request_not_found: "Request not found.",
  request_closed: "This request has already been answered.",
  request_not_accepted: "Only accepted requests can be marked as finished.",
  job_not_finished: "You can review once the job is marked as finished.",
  already_reviewed: "You already reviewed this job.",
  invalid_rating: "Choose 1 to 5 stars.",
  cannot_reply: "You can reply once to each review.",
  blocked: "You cannot do that while one of you has blocked the other.",
  user_not_found: "No account has that username.",
  target_not_found: "That is not available to report.",
  not_allowed: "You do not have permission to do that.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  console.error("portfolio action failed", error.code, error.message);
  return fallback;
}

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

function fieldError(issue: z.core.$ZodIssue, values?: Record<string, string>): FormState {
  return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
}

/**
 * Insert-or-update of the user's own single row. (An upsert would need UPDATE
 * on user_id, which the browser role deliberately does not have.)
 */
async function saveOwnRow(
  table: "portfolios" | "portfolio_contacts" | "client_profiles",
  userId: string,
  values: Record<string, unknown>,
) {
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from(table)
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  return existing
    ? supabase.from(table).update(values).eq("user_id", userId)
    : supabase.from(table).insert({ user_id: userId, ...values });
}

const refresh = (username?: string) => {
  revalidatePath("/settings/portfolio");
  if (username) revalidatePath(`/u/${username}`);
};

// ---------------------------------------------------------------------------
// The learner's portfolio
// ---------------------------------------------------------------------------
export async function savePortfolioAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const raw = {
    isPublic: formData.get("isPublic") === "on",
    headline: text(formData, "headline"),
    about: text(formData, "about"),
    city: text(formData, "city"),
    country: text(formData, "country"),
    locationVisibility: text(formData, "locationVisibility"),
    jobStatus: text(formData, "jobStatus"),
    jobStatusVisibility: text(formData, "jobStatusVisibility"),
    qualificationsVisibility: text(formData, "qualificationsVisibility"),
  };
  const values = { ...raw, isPublic: raw.isPublic ? "on" : "" };
  const parsed = portfolioSchema.safeParse(raw);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "portfolioPerUser"))) return { ...TOO_MANY, values };
  const v = parsed.data;
  const { error } = await saveOwnRow("portfolios", user.id, {
    is_public: v.isPublic,
    headline: v.headline,
    about: v.about,
    city: v.city,
    country: v.country,
    location_visibility: v.locationVisibility,
    job_status: v.jobStatus || null,
    job_status_visibility: v.jobStatusVisibility,
    qualifications_visibility: v.qualificationsVisibility,
  });
  if (error)
    return {
      status: "error",
      message: friendly(error, "Your portfolio could not be saved."),
      values,
    };
  await audit(user.id, "portfolio.save", "portfolio", user.id, { is_public: v.isPublic });
  refresh(profile.username ?? undefined);
  return {
    status: "success",
    message: v.isPublic
      ? "Saved. Your portfolio is switched on."
      : "Saved. Your portfolio is private.",
    values,
  };
}

const hireVisibilitySchema = z.object({ on: z.enum(["1", "0"]) });

/**
 * One-click "Let hirers find me" switch on the Get hired page. Only changes
 * is_public; the database still refuses it for anyone under 18 or not a learner.
 */
export async function setHireVisibilityAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/get-hired");
  const parsed = hireVisibilitySchema.safeParse({ on: formData.get("on") });
  if (!parsed.success) return { status: "error", message: "Something went wrong. Try again." };
  if (profile.account_type !== "learner") {
    return { status: "error", message: "Only learner accounts can be hired." };
  }
  if (!(await limited(user.id, "portfolioPerUser"))) return TOO_MANY;
  const on = parsed.data.on === "1";
  const { error } = await saveOwnRow("portfolios", user.id, { is_public: on });
  if (error) {
    return {
      status: "error",
      message: error.message.includes("portfolio_adults_only")
        ? "Only adults (18 or older) can be shown to hirers."
        : friendly(error, "That did not save. Try again."),
    };
  }
  await audit(user.id, "portfolio.visibility", "portfolio", user.id, { is_public: on });
  refresh(profile.username ?? undefined);
  revalidatePath("/get-hired");
  revalidatePath("/dashboard");
  return {
    status: "success",
    message: on ? "Hirers can now find you." : "You are hidden from hirers.",
  };
}

export async function saveContactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/portfolio");
  const values = { email: text(formData, "email").trim(), phone: text(formData, "phone").trim() };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "portfolioPerUser"))) return { ...TOO_MANY, values };
  const { error } = await saveOwnRow("portfolio_contacts", user.id, {
    email: parsed.data.email,
    phone: parsed.data.phone || null,
  });
  if (error)
    return {
      status: "error",
      message: friendly(error, "Contact details could not be saved."),
      values,
    };
  revalidatePath("/settings/portfolio");
  return {
    status: "success",
    message: "Saved. Only clients whose request you accept will see these.",
    values,
  };
}

export async function addItemAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const values = {
    title: text(formData, "title"),
    description: text(formData, "description"),
    url: text(formData, "url"),
  };
  const parsed = itemSchema.safeParse(values);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "portfolioPerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("portfolio_items").insert({
    user_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    url: parsed.data.url || null,
  });
  if (error)
    return { status: "error", message: friendly(error, "The project could not be added."), values };
  refresh(profile.username ?? undefined);
  return { status: "success", message: "Project added." };
}

export async function addQualificationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const values = {
    title: text(formData, "title"),
    institution: text(formData, "institution"),
    year: text(formData, "year").trim(),
  };
  const parsed = qualificationSchema.safeParse(values);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "portfolioPerUser"))) return { ...TOO_MANY, values };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("qualifications").insert({
    user_id: user.id,
    title: parsed.data.title,
    institution: parsed.data.institution,
    year: parsed.data.year === "" ? null : parsed.data.year,
  });
  if (error)
    return {
      status: "error",
      message: friendly(error, "The qualification could not be added."),
      values,
    };
  refresh(profile.username ?? undefined);
  return { status: "success", message: "Qualification added." };
}

/** Deletes one of the owner's items or qualifications, and its stored files. */
export async function deletePortfolioEntryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const kind = text(formData, "kind");
  const id = text(formData, "id");
  if (!isUuid(id) || (kind !== "item" && kind !== "qualification" && kind !== "file")) {
    return { status: "error", message: "Unknown entry." };
  }
  if (!(await limited(user.id, "portfolioPerUser"))) return TOO_MANY;
  const admin = createSupabaseAdminClient();
  // Files attached to it (owner checked by user_id) leave storage first.
  const column = kind === "item" ? "item_id" : kind === "qualification" ? "qualification_id" : "id";
  const { data: files } = await admin
    .from("portfolio_files")
    .select("id, storage_path")
    .eq("user_id", user.id)
    .eq(column, id);
  if (files?.length) {
    await admin.storage.from("portfolio").remove(files.map((f) => f.storage_path as string));
    await admin
      .from("portfolio_files")
      .delete()
      .in(
        "id",
        files.map((f) => f.id as string),
      );
  }
  if (kind !== "file") {
    const supabase = await createSupabaseServerClient();
    const table = kind === "item" ? "portfolio_items" : "qualifications";
    const { error } = await supabase.from(table).delete().eq("id", id).eq("user_id", user.id);
    if (error) return { status: "error", message: "That could not be removed." };
  }
  refresh(profile.username ?? undefined);
  return { status: "success" };
}

// ---------------------------------------------------------------------------
// Files: the browser uploads straight to the private bucket with a one-time
// link for a path the server chose; the server then checks the bytes.
// ---------------------------------------------------------------------------
export async function startUploadAction(input: {
  target: "item" | "qualification";
  targetId: string;
  fileName: string;
  size: number;
  mime: string;
}): Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }> {
  const { user } = await requireOnboardedUser("/settings/portfolio");
  const parsed = uploadRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "uploadPerUser"))) return { ok: false, message: TOO_MANY.message! };
  const supabase = await createSupabaseServerClient();
  const table = parsed.data.target === "item" ? "portfolio_items" : "qualifications";
  const { data: owned } = await supabase
    .from(table)
    .select("id")
    .eq("id", parsed.data.targetId)
    .maybeSingle();
  if (!owned) return { ok: false, message: "Add the project or qualification first." };
  const { count } = await supabase
    .from("portfolio_files")
    .select("id", { count: "exact", head: true });
  if ((count ?? 0) >= 20) return { ok: false, message: MESSAGES.too_many_files! };
  const ext = FILE_TYPES[parsed.data.mime];
  const path = `${user.id}/${randomUUID()}.${ext}`;
  const { data, error } = await createSupabaseAdminClient()
    .storage.from("portfolio")
    .createSignedUploadUrl(path);
  if (error || !data) {
    console.error("upload link failed", error?.message);
    return { ok: false, message: "Uploads are not available right now." };
  }
  return { ok: true, path: data.path, token: data.token };
}

export async function finishUploadAction(input: {
  path: string;
  target: "item" | "qualification";
  targetId: string;
  fileName: string;
}): Promise<{ ok: boolean; message: string }> {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const admin = createSupabaseAdminClient();
  const bucket = admin.storage.from("portfolio");
  const pathOk = new RegExp(`^${user.id}/[0-9a-f-]{36}\\.(pdf|png|jpg|webp)$`).test(input.path);
  if (
    !pathOk ||
    !isUuid(input.targetId) ||
    (input.target !== "item" && input.target !== "qualification")
  ) {
    return { ok: false, message: "Unknown upload." };
  }
  const reject = async (message: string) => {
    await bucket.remove([input.path]);
    return { ok: false, message };
  };
  const { data: blob, error } = await bucket.download(input.path);
  if (error || !blob) return { ok: false, message: "The upload did not arrive. Please try again." };
  if (blob.size > MAX_FILE_BYTES) return reject("Files can be up to 10 MB.");
  const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
  const mime = sniffFileType(head);
  // The file must really be what its name says (no renamed HTML or scripts).
  if (!mime || FILE_TYPES[mime] !== input.path.split(".").pop()) {
    return reject("Upload a PDF, PNG, JPG or WebP file.");
  }
  const { error: insertError } = await admin.from("portfolio_files").insert({
    user_id: user.id,
    item_id: input.target === "item" ? input.targetId : null,
    qualification_id: input.target === "qualification" ? input.targetId : null,
    storage_path: input.path,
    file_name: cleanFileName(input.fileName),
    mime_type: mime,
    size_bytes: blob.size,
  });
  if (insertError) return reject(friendly(insertError, "The file could not be saved."));
  await audit(user.id, "portfolio.file_upload", "portfolio_file", input.path, {
    size: blob.size,
    mime,
  });
  refresh(profile.username ?? undefined);
  return { ok: true, message: "File uploaded." };
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------
export async function saveCompanyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/settings/company");
  if (profile.account_type !== "client") return { status: "error", message: MESSAGES.clients_only };
  const values = { companyName: text(formData, "companyName"), website: text(formData, "website") };
  const parsed = companySchema.safeParse(values);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "portfolioPerUser"))) return { ...TOO_MANY, values };
  const { error } = await saveOwnRow("client_profiles", user.id, {
    company_name: parsed.data.companyName,
    website: parsed.data.website || null,
  });
  if (error)
    return { status: "error", message: "Your company details could not be saved.", values };
  revalidatePath("/settings/company");
  return { status: "success", message: "Saved.", values };
}

export async function sendHireRequestAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const username = text(formData, "username");
  const { user } = await requireOnboardedUser(`/u/${username}`);
  const values = { title: text(formData, "title"), message: text(formData, "message") };
  const parsed = hireRequestSchema.safeParse(values);
  if (!usernameSchema.safeParse(username).success)
    return { status: "error", message: "Unknown person." };
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "hireRequestPerUserDay"))) {
    return {
      status: "error",
      message: "You have sent many requests today. Try again tomorrow.",
      values,
    };
  }
  const { error } = await createSupabaseAdminClient().rpc("send_hire_request", {
    p_client: user.id,
    p_username: username,
    p_title: parsed.data.title,
    p_message: parsed.data.message,
  });
  if (error)
    return { status: "error", message: friendly(error, "The request could not be sent."), values };
  revalidatePath("/requests");
  revalidatePath("/hire", "layout");
  return { status: "success", message: "Request sent. You will be notified when they answer." };
}

export async function hireRequestStepAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/requests");
  const id = text(formData, "requestId");
  const step = text(formData, "step");
  if (!isUuid(id)) return { status: "error", message: "Unknown request." };
  if (!(await limited(user.id, "hireActionPerUser"))) return TOO_MANY;
  const db = createSupabaseAdminClient();
  const { error } =
    step === "accept" || step === "decline"
      ? await db.rpc("respond_hire_request", {
          p_learner: user.id,
          p_request: id,
          p_accept: step === "accept",
        })
      : step === "withdraw"
        ? await db.rpc("withdraw_hire_request", { p_client: user.id, p_request: id })
        : step === "complete"
          ? await db.rpc("complete_hire_request", { p_user: user.id, p_request: id })
          : { error: { message: "unknown_step" } };
  if (error) return { status: "error", message: friendly(error, "That could not be done.") };
  await audit(user.id, `hire_request.${step}`, "hire_request", id);
  revalidatePath("/requests");
  revalidatePath("/hire", "layout");
  return { status: "success" };
}

export async function leaveReviewAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/requests");
  const id = text(formData, "requestId");
  const values = { rating: text(formData, "rating"), comment: text(formData, "comment") };
  const parsed = reviewSchema.safeParse(values);
  if (!isUuid(id)) return { status: "error", message: "Unknown request." };
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "hireActionPerUser"))) return { ...TOO_MANY, values };
  const { error } = await createSupabaseAdminClient().rpc("leave_review", {
    p_client: user.id,
    p_request: id,
    p_rating: parsed.data.rating,
    p_comment: parsed.data.comment,
  });
  if (error)
    return { status: "error", message: friendly(error, "Your review could not be saved."), values };
  revalidatePath("/requests");
  revalidatePath("/hire", "layout");
  return { status: "success", message: "Thank you. Your review is on their portfolio." };
}

export async function replyToReviewAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/requests");
  const id = text(formData, "reviewId");
  const reply = text(formData, "reply").trim();
  if (!isUuid(id)) return { status: "error", message: "Unknown review." };
  if (!reply || reply.length > 2000) {
    return { status: "error", fields: { reply: "Write a reply of up to 2,000 characters." } };
  }
  if (!(await limited(user.id, "hireActionPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("reply_to_review", {
    p_learner: user.id,
    p_review: id,
    p_reply: reply,
  });
  if (error) return { status: "error", message: friendly(error, "Your reply could not be saved.") };
  revalidatePath("/requests");
  revalidatePath("/hire", "layout");
  if (profile.username) revalidatePath(`/u/${profile.username}`);
  return { status: "success", message: "Reply posted." };
}

// ---------------------------------------------------------------------------
// Block and report
// ---------------------------------------------------------------------------
export async function blockAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/requests");
  const username = text(formData, "username");
  if (!usernameSchema.safeParse(username).success)
    return { status: "error", message: "Unknown person." };
  if (!(await limited(user.id, "blockPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("block_user", {
    p_user: user.id,
    p_username: username,
  });
  if (error)
    return { status: "error", message: friendly(error, "That person could not be blocked.") };
  await audit(user.id, "block", "user", username);
  revalidatePath("/requests");
  revalidatePath("/hire", "layout");
  revalidatePath(`/u/${username}`);
  return { status: "success", message: `@${username} is blocked. You will not see each other.` };
}

export async function unblockAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/privacy");
  const id = text(formData, "userId");
  if (!isUuid(id)) return { status: "error", message: "Unknown person." };
  if (!(await limited(user.id, "blockPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("unblock_user", {
    p_user: user.id,
    p_target: id,
  });
  if (error) return { status: "error", message: "That person could not be unblocked." };
  revalidatePath("/settings/privacy");
  return { status: "success" };
}

export async function reportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/requests");
  const values = {
    kind: text(formData, "kind"),
    targetId: text(formData, "targetId"),
    reason: text(formData, "reason"),
    details: text(formData, "details"),
  };
  const parsed = reportSchema.safeParse(values);
  if (!parsed.success) return fieldError(parsed.error.issues[0]!, values);
  if (!(await limited(user.id, "reportPerUserDay"))) {
    return {
      status: "error",
      message: "You have sent many reports today. Try again tomorrow.",
      values,
    };
  }
  const { error } = await createSupabaseAdminClient().rpc("file_report", {
    p_reporter: user.id,
    p_kind: parsed.data.kind,
    p_target: parsed.data.targetId,
    p_reason: parsed.data.reason,
    p_details: parsed.data.details,
  });
  if (error)
    return { status: "error", message: friendly(error, "Your report could not be sent."), values };
  return { status: "success", message: "Thank you. A moderator will look at it." };
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export async function markAllReadAction(): Promise<FormState> {
  await requireOnboardedUser("/notifications");
  const supabase = await createSupabaseServerClient();
  await supabase.rpc("mark_notifications_read", { p_ids: null });
  revalidatePath("/notifications");
  revalidatePath("/", "layout");
  return { status: "success" };
}

// ---------------------------------------------------------------------------
// Moderation
// ---------------------------------------------------------------------------
const MODERATION = [
  "dismiss",
  "hide_portfolio",
  "show_portfolio",
  "hide_review",
  "show_review",
  "suspend_hiring",
  "restore_hiring",
] as const;

export async function moderateAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboardedUser("/admin/moderation");
  if (!(await isAdmin())) return { status: "error", message: MESSAGES.not_allowed };
  const action = text(formData, "action");
  const target = text(formData, "targetId");
  const report = text(formData, "reportId");
  if (
    !(MODERATION as readonly string[]).includes(action) ||
    !isUuid(target) ||
    (report && !isUuid(report))
  ) {
    return { status: "error", message: "Unknown action." };
  }
  if (!(await limited(user.id, "adminPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("moderate", {
    p_admin: user.id,
    p_action: action,
    p_target: target,
    p_reason: text(formData, "reason").slice(0, 500),
    p_report: report || null,
  });
  if (error) return { status: "error", message: friendly(error, "That could not be done.") };
  revalidatePath("/admin/moderation");
  return { status: "success", message: "Done." };
}
