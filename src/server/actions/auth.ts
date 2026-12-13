"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/components/forms/form-state";
import { safeNextPath } from "@/lib/redirect";
import {
  fieldErrors,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validation/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { getClientIp, getOrigin } from "@/server/request";
import { createSupabaseServerClient } from "@/server/supabase/server";

const TOO_MANY: FormState = {
  status: "error",
  message: "Too many attempts. Please wait a few minutes and try again.",
};

/** Supabase could not send an auth email (its hourly email limit). */
const EMAIL_LIMIT =
  "We cannot send emails right now because too many were sent in the last hour. Please try again later, or use Continue with Google.";

const isEmailLimit = (code: string | undefined) =>
  code === "over_email_send_rate_limit" || code === "over_request_rate_limit";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  // People who chose "I want to hire" go on to a hiring setup.
  const onboardingPath = text(formData, "as") === "hire" ? "/onboarding?as=hire" : "/onboarding";
  const parsed = signUpSchema.safeParse({
    email: values.email,
    password: text(formData, "password"),
  });
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };

  const ip = await getClientIp();
  const { limit, windowSeconds } = RATE_LIMITS.signUpPerIp;
  if (!(await consumeRateLimit(`signup:ip:${ip}`, limit, windowSeconds)))
    return { ...TOO_MANY, values };

  const supabase = await createSupabaseServerClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(onboardingPath)}`,
    },
  });

  if (error) {
    if (error.code === "weak_password") {
      return { status: "error", fields: { password: "Choose a stronger password." }, values };
    }
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      // Same answer as a new sign-up, so the form cannot be used to test which emails exist.
      return checkEmail(values);
    }
    console.error("sign-up failed", error.code);
    if (isEmailLimit(error.code)) return { status: "error", message: EMAIL_LIMIT, values };
    return {
      status: "error",
      message: "We could not create your account. Please try again.",
      values,
    };
  }

  if (data.session) redirect(onboardingPath); // email confirmation is off (local development)
  return checkEmail(values);
}

function checkEmail(values: Record<string, string>): FormState {
  return {
    status: "success",
    message:
      "Check your inbox. If this email can be used, we sent a link to confirm it. The link opens in this browser.",
    values,
  };
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const next = safeNextPath(text(formData, "next"));
  const parsed = signInSchema.safeParse({
    email: values.email,
    password: text(formData, "password"),
  });
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };

  const ip = await getClientIp();
  const okIp = await consumeRateLimit(
    `signin:ip:${ip}`,
    RATE_LIMITS.signInPerIp.limit,
    RATE_LIMITS.signInPerIp.windowSeconds,
  );
  const okEmail = await consumeRateLimit(
    `signin:email:${parsed.data.email}`,
    RATE_LIMITS.signInPerEmail.limit,
    RATE_LIMITS.signInPerEmail.windowSeconds,
  );
  if (!okIp || !okEmail) return { ...TOO_MANY, values };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        message:
          "Confirm your email first. Check your inbox (and spam folder) for the link, or send it again below.",
        values: { ...values, unconfirmed: "1" },
      };
    }
    if (isEmailLimit(error.code)) return { ...TOO_MANY, values };
    return {
      status: "error",
      message:
        "The email or password is not correct. If you created your account with Google, use Continue with Google.",
      values,
    };
  }
  // Without a specific page to return to, hiring accounts open their Hire portal.
  if (next === "/dashboard") {
    const { data: profile } = await supabase.from("profiles").select("account_type").maybeSingle();
    if (profile?.account_type === "client") redirect("/hire");
  }
  redirect(next);
}

/**
 * Sends the email confirmation link again. Always the same answer, so the
 * form does not reveal which emails have accounts.
 */
export async function resendConfirmationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };

  const ip = await getClientIp();
  const okIp = await consumeRateLimit(
    `confirm:ip:${ip}`,
    RATE_LIMITS.confirmResendPerIp.limit,
    RATE_LIMITS.confirmResendPerIp.windowSeconds,
  );
  const okEmail = await consumeRateLimit(
    `confirm:email:${parsed.data.email}`,
    RATE_LIMITS.confirmResendPerEmail.limit,
    RATE_LIMITS.confirmResendPerEmail.windowSeconds,
  );
  if (!okIp || !okEmail) return { ...TOO_MANY, values };

  const supabase = await createSupabaseServerClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/onboarding` },
  });
  if (error) {
    console.error("confirmation resend failed", error.code);
    if (isEmailLimit(error.code)) return { status: "error", message: EMAIL_LIMIT, values };
  }
  return {
    status: "success",
    message:
      "If this email has an account waiting for confirmation, we sent a new link. Check your inbox and spam folder.",
    values,
  };
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  const next = safeNextPath(text(formData, "next"));
  const supabase = await createSupabaseServerClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/sign-in?error=google");
  redirect(data.url);
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = { email: text(formData, "email") };
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };

  const ip = await getClientIp();
  const okIp = await consumeRateLimit(
    `reset:ip:${ip}`,
    RATE_LIMITS.passwordResetPerIp.limit,
    RATE_LIMITS.passwordResetPerIp.windowSeconds,
  );
  const okEmail = await consumeRateLimit(
    `reset:email:${parsed.data.email}`,
    RATE_LIMITS.passwordResetPerEmail.limit,
    RATE_LIMITS.passwordResetPerEmail.windowSeconds,
  );
  if (!okIp || !okEmail) return { ...TOO_MANY, values };

  const supabase = await createSupabaseServerClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  if (error) {
    console.error("password reset request failed", error.code);
    if (isEmailLimit(error.code)) return { status: "error", message: EMAIL_LIMIT, values };
  }

  // Always the same answer, so the form does not reveal which emails have accounts.
  return {
    status: "success",
    message:
      "If an account uses this email, we sent a link to reset the password. It opens in this browser.",
    values,
  };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error) };

  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) {
    return { status: "error", message: "This reset link has expired. Request a new one." };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") {
      return {
        status: "error",
        fields: { password: "Choose a password you have not used here before." },
      };
    }
    if (error.code === "weak_password") {
      return { status: "error", fields: { password: "Choose a stronger password." } };
    }
    return { status: "error", message: "We could not change your password. Please try again." };
  }
  redirect("/dashboard?password=updated");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
