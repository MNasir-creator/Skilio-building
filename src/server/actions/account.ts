"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/forms/form-state";
import { TIMEZONE_CHANGE_COOLDOWN_DAYS } from "@/lib/timezones";
import { ADULT_AGE, ageInYears } from "@/lib/age";
import {
  fieldErrors,
  isUnderMinimumAge,
  onboardingSchema,
  privacySchema,
  profileSchema,
  timezoneSchema,
} from "@/lib/validation/auth";
import { getOwnProfile, requireOnboardedUser, requireUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function settingsAllowed(userId: string) {
  const { limit, windowSeconds } = RATE_LIMITS.settingsPerUser;
  return consumeRateLimit(`settings:${userId}`, limit, windowSeconds);
}

const TOO_MANY: FormState = {
  status: "error",
  message: "Too many changes. Please wait a few minutes.",
};

export async function completeOnboardingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser("/onboarding");
  const profile = await getOwnProfile();
  if (profile?.onboarded_at) redirect("/dashboard");

  const values = {
    username: text(formData, "username"),
    displayName: text(formData, "displayName"),
    dateOfBirth: text(formData, "dateOfBirth"),
    timezone: text(formData, "timezone"),
    accountType: text(formData, "accountType"),
    findable: formData.get("findable") === "on" ? "on" : "",
  };

  // Under 13: refuse and keep nothing. The account that was just created is removed.
  if (/^\d{4}-\d{2}-\d{2}$/.test(values.dateOfBirth) && isUnderMinimumAge(values.dateOfBirth)) {
    const admin = createSupabaseAdminClient();
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) console.error("under-13 account removal failed", error.message);
    redirect("/sign-up?blocked=age");
  }

  const parsed = onboardingSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  if (!(await settingsAllowed(user.id))) return { ...TOO_MANY, values };

  const admin = createSupabaseAdminClient();
  const { error } = await admin.rpc("complete_onboarding", {
    p_user: user.id,
    p_username: parsed.data.username,
    p_display_name: parsed.data.displayName ?? "",
    p_date_of_birth: parsed.data.dateOfBirth,
    p_timezone: parsed.data.timezone,
    p_account_type: parsed.data.accountType,
  });
  if (error) {
    if (error.code === "23505") {
      return { status: "error", fields: { username: "This username is taken." }, values };
    }
    if (error.message.includes("already onboarded")) redirect("/dashboard");
    console.error("onboarding failed", error.code, error.message);
    return {
      status: "error",
      message: "We could not save your details. Please try again.",
      values,
    };
  }
  if (
    parsed.data.accountType === "learner" &&
    values.findable === "on" &&
    ageInYears(parsed.data.dateOfBirth) >= ADULT_AGE
  ) {
    // User-scoped client: RLS limits this to the new user's own row, and the
    // database refuses it for anyone under 18. Failing here never blocks sign-up.
    const supabase = await createSupabaseServerClient();
    const { error: listError } = await supabase
      .from("portfolios")
      .insert({ user_id: user.id, is_public: true });
    if (listError) console.error("onboarding: listing for hirers failed", listError.code);
  }
  redirect(parsed.data.accountType === "client" ? "/hire?welcome=1" : "/dashboard?welcome=1");
}

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/profile");
  const values = { displayName: text(formData, "displayName"), bio: text(formData, "bio") };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  if (!(await settingsAllowed(user.id))) return { ...TOO_MANY, values };

  // User-scoped client: RLS guarantees this can only touch the caller's own row.
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName, bio: parsed.data.bio })
    .eq("id", user.id);
  if (error) return { status: "error", message: "We could not save your profile.", values };
  revalidatePath("/settings/profile");
  return { status: "success", message: "Profile saved.", values };
}

export async function updatePrivacyAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/privacy");
  const parsed = privacySchema.safeParse({
    leaderboardVisible: formData.get("leaderboardVisible") === "on",
  });
  if (!parsed.success) return { status: "error", message: "Invalid setting." };
  if (!(await settingsAllowed(user.id))) return TOO_MANY;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("privacy_settings")
    .update({ leaderboard_visible: parsed.data.leaderboardVisible })
    .eq("user_id", user.id);
  if (error) return { status: "error", message: "We could not save your privacy settings." };
  revalidatePath("/settings/privacy");
  return { status: "success", message: "Privacy settings saved." };
}

export async function changeTimezoneAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/privacy");
  const values = { timezone: text(formData, "timezone") };
  const parsed = timezoneSchema.safeParse(values.timezone);
  if (!parsed.success)
    return { status: "error", fields: { timezone: parsed.error.issues[0]!.message }, values };
  if (!(await settingsAllowed(user.id))) return { ...TOO_MANY, values };

  const admin = createSupabaseAdminClient();
  // The cooldown is a game value (game_settings); the constant is only a fallback.
  const { data: setting } = await admin
    .from("game_settings")
    .select("value")
    .eq("key", "streak.timezone_cooldown_days")
    .maybeSingle();
  const cooldownDays = setting ? Number(setting.value) : TIMEZONE_CHANGE_COOLDOWN_DAYS;
  const { error } = await admin.rpc("change_timezone", {
    p_user: user.id,
    p_timezone: parsed.data,
    p_cooldown_days: cooldownDays,
  });
  if (error) {
    if (error.message.includes("timezone_change_too_soon")) {
      const nextDate = error.details ? new Date(error.details).toISOString().slice(0, 10) : null;
      return {
        status: "error",
        fields: {
          timezone: `You can change your time zone once every ${cooldownDays} days${
            nextDate ? `. Next change possible on ${nextDate}` : ""
          }.`,
        },
        values,
      };
    }
    return { status: "error", message: "We could not change your time zone.", values };
  }
  revalidatePath("/settings/privacy");
  return { status: "success", message: "Time zone saved.", values };
}
