"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/form-state";
import { hiringNeedsSchema } from "@/lib/validation/hire-portal";
import { requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Saves what kind of talent a client is looking for. Written through RLS with
 * the client's own session; the database only accepts an active adult client.
 */
export async function saveHiringNeedsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, profile } = await requireOnboardedUser("/hire/needs");
  const raw = {
    skills: formData.getAll("skills").filter((v): v is string => typeof v === "string"),
    minLevel: formData.get("minLevel") ?? "",
    jobStatus: formData.get("jobStatus") ?? "",
    country: formData.get("country") ?? "",
    roleNote: formData.get("roleNote") ?? "",
  };
  const values = {
    minLevel: String(raw.minLevel),
    jobStatus: String(raw.jobStatus),
    country: String(raw.country),
    roleNote: String(raw.roleNote),
  };
  if (profile.account_type !== "client")
    return { status: "error", message: "Hiring needs are for hiring accounts." };
  const parsed = hiringNeedsSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { status: "error", fields, values };
  }
  const { limit, windowSeconds } = RATE_LIMITS.settingsPerUser;
  if (!(await consumeRateLimit(`settingsPerUser:${user.id}`, limit, windowSeconds)))
    return { status: "error", message: "Too many changes. Please wait a few minutes.", values };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("client_hiring_needs").upsert({
    user_id: user.id,
    skills: [...new Set(parsed.data.skills)],
    min_level: parsed.data.minLevel ?? null,
    job_status: parsed.data.jobStatus ?? null,
    country: parsed.data.country,
    role_note: parsed.data.roleNote,
  });
  if (error) {
    console.error("hiring needs save failed", error.code, error.message);
    return {
      status: "error",
      message: "Your hiring needs could not be saved. Please try again.",
      values,
    };
  }
  revalidatePath("/hire");
  return {
    status: "success",
    message: "Saved. Discover now shows people who match your needs first.",
    values,
  };
}
