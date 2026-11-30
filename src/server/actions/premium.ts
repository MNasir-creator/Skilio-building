"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import { audit } from "@/server/audit";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { paymentConfig } from "@/server/payments/config";
import { getPaymentProvider } from "@/server/payments/mock";
import { getPrices } from "@/server/premium";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const TOO_MANY: FormState = {
  status: "error",
  message: "Too many attempts. Please wait a few minutes.",
};
const NOT_READY: FormState = {
  status: "error",
  message: "Payments are not set up on this server yet.",
};

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

/** Starts a checkout for a plan; the price comes from the server, never the form. */
export async function startCheckoutAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/premium");
  const plan = z.enum(["monthly", "yearly"]).safeParse(text(formData, "plan"));
  if (!plan.success) return { status: "error", message: "Choose a plan." };
  if (!paymentConfig().ready) return NOT_READY;
  if (!(await limited(user.id, "checkoutPerUser"))) return TOO_MANY;
  const prices = await getPrices();
  const provider = getPaymentProvider();
  const session = await provider.createCheckout({
    userId: user.id,
    plan: plan.data,
    amountCents: plan.data === "monthly" ? prices.monthly : prices.yearly,
  });
  const { error } = await createSupabaseAdminClient().rpc("start_checkout", {
    p_user: user.id,
    p_provider: provider.id,
    p_session_id: session.sessionId,
    p_plan: plan.data,
  });
  if (error) {
    return {
      status: "error",
      message: error.message.includes("already_premium")
        ? "You already have Premium."
        : "Checkout could not start.",
    };
  }
  await audit(user.id, "premium.checkout_start", "checkout", session.sessionId, {
    plan: plan.data,
  });
  redirect(session.url);
}

/**
 * Test mode only: the built-in provider's checkout page. "Pay" and "Decline"
 * send signed provider events through the real webhook path.
 */
export async function completeTestCheckoutAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/premium");
  const sessionId = text(formData, "sessionId");
  const outcome = text(formData, "outcome");
  if (!/^cs_test_[0-9a-f]{24}$/.test(sessionId) || (outcome !== "pay" && outcome !== "decline")) {
    return { status: "error", message: "Unknown checkout." };
  }
  if (!paymentConfig().ready) return NOT_READY;
  if (!(await limited(user.id, "checkoutPerUser"))) return TOO_MANY;
  // The session must be this member's and still open (RLS: own rows only).
  const supabase = await createSupabaseServerClient();
  const { data: session } = await supabase
    .from("checkout_sessions")
    .select("status, expires_at")
    .eq("provider_session_id", sessionId)
    .maybeSingle();
  if (!session || session.status !== "open" || new Date(session.expires_at) < new Date()) {
    return { status: "error", message: "This checkout is no longer open." };
  }
  const provider = getPaymentProvider();
  try {
    if (outcome === "pay") {
      await provider.send("checkout.completed", {
        session_id: sessionId,
        ...provider.newSubscriptionIds(),
      });
    } else {
      await provider.send("checkout.failed", { session_id: sessionId });
    }
  } catch (error) {
    console.error("test checkout failed", error);
    return { status: "error", message: "The payment could not be processed. Please try again." };
  }
  revalidatePath("/", "layout");
  redirect(
    outcome === "pay" ? "/settings/billing?status=success" : "/settings/billing?status=declined",
  );
}

export async function cancelSubscriptionAction(): Promise<FormState> {
  const { user } = await requireOnboardedUser("/settings/billing");
  if (!paymentConfig().ready) return NOT_READY;
  if (!(await limited(user.id, "checkoutPerUser"))) return TOO_MANY;
  const { data } = await createSupabaseAdminClient().rpc("subscription_for_cancel", {
    p_user: user.id,
  });
  const sub = (data as { provider: string; provider_subscription_id: string }[] | null)?.[0];
  if (!sub) return { status: "error", message: "There is no active subscription to cancel." };
  try {
    await getPaymentProvider().cancelAtPeriodEnd(sub.provider_subscription_id);
  } catch (error) {
    console.error("cancel failed", error);
    return { status: "error", message: "Cancelling failed. Please try again." };
  }
  await audit(user.id, "premium.cancel", "subscription", sub.provider_subscription_id);
  revalidatePath("/", "layout");
  return {
    status: "success",
    message: "Cancelled. You keep Premium until the end of the paid period.",
  };
}

export async function claimCertificateAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/certificates");
  const kind = z.enum(["course", "project"]).safeParse(text(formData, "kind"));
  const subject = z.uuid().safeParse(text(formData, "subjectId"));
  if (!kind.success || !subject.success)
    return { status: "error", message: "Unknown certificate." };
  if (!(await limited(user.id, "certificatePerUser"))) return TOO_MANY;
  const { data, error } = await createSupabaseAdminClient().rpc("issue_certificate", {
    p_user: user.id,
    p_kind: kind.data,
    p_subject: subject.data,
  });
  if (error || typeof data !== "string") {
    return {
      status: "error",
      message: error?.message.includes("premium_required")
        ? "Certificates are part of Premium."
        : error?.message.includes("not_completed")
          ? "Finish it first."
          : "The certificate could not be issued.",
    };
  }
  await audit(user.id, "certificate.issue", "certificate", data);
  revalidatePath("/certificates");
  return { status: "success", message: `Certificate ${data} issued.`, values: { code: data } };
}

export async function revokeCertificateAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireOnboardedUser("/admin/certificates");
  if (!(await isAdmin()))
    return { status: "error", message: "You do not have permission to do that." };
  const code = text(formData, "code").trim().toUpperCase();
  const reason = text(formData, "reason").trim().slice(0, 500);
  if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code))
    return { status: "error", fields: { code: "Enter a code like ABCD-EFGH-JKLM." } };
  if (!reason)
    return { status: "error", fields: { reason: "Say why (shown on the public page)." } };
  if (!(await limited(user.id, "adminPerUser"))) return TOO_MANY;
  const { error } = await createSupabaseAdminClient().rpc("revoke_certificate", {
    p_admin: user.id,
    p_code: code,
    p_reason: reason,
  });
  if (error) {
    return {
      status: "error",
      message: error.message.includes("certificate_not_found")
        ? "No active certificate has that code."
        : "That could not be done.",
    };
  }
  revalidatePath(`/verify/${code}`);
  return { status: "success", message: `Certificate ${code} revoked.` };
}
