import "server-only";
import { readPublicEnv } from "@/lib/env";
import { getSessionUser } from "@/server/auth";
import { getGameSettings, settingValue } from "@/server/game";
import { paymentConfig } from "@/server/payments/config";
import { createSupabaseServerClient } from "@/server/supabase/server";

export interface PremiumState {
  isPremium: boolean;
  plan: "monthly" | "yearly" | null;
  status: "active" | "past_due" | "canceled" | "expired" | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

const FREE: PremiumState = {
  isPremium: false,
  plan: null,
  status: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
};

/** The signed-in member's Premium state, decided by the database. */
export async function getMyPremium(): Promise<PremiumState> {
  if (!readPublicEnv().ok) return FREE;
  const user = await getSessionUser();
  if (!user) return FREE;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("my_premium");
  const row = (
    data as
      | {
          is_premium: boolean;
          plan: PremiumState["plan"];
          status: PremiumState["status"];
          current_period_end: string | null;
          cancel_at_period_end: boolean | null;
        }[]
      | null
  )?.[0];
  if (error || !row) return FREE;
  return {
    isPremium: row.is_premium,
    plan: row.plan,
    status: row.status,
    currentPeriodEnd: row.current_period_end,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
  };
}

export async function getPrices() {
  const settings = await getGameSettings();
  return {
    monthly: settingValue(settings, "premium.price_monthly_cents", 900),
    yearly: settingValue(settings, "premium.price_yearly_cents", 9000),
  };
}

export function paymentsReady() {
  return paymentConfig().ready;
}

export async function getCheckoutSession(sessionId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("checkout_sessions")
    .select("id, provider_session_id, plan, amount_cents, status, expires_at")
    .eq("provider_session_id", sessionId)
    .maybeSingle();
  return data as {
    id: string;
    provider_session_id: string;
    plan: "monthly" | "yearly";
    amount_cents: number;
    status: "open" | "completed" | "failed" | "expired";
    expires_at: string;
  } | null;
}

export async function getMyAiUsage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("my_ai_usage");
  const row = (
    data as
      { today: number; this_month: number; daily_limit: number; monthly_limit: number }[] | null
  )?.[0];
  return row ?? { today: 0, this_month: 0, daily_limit: 30, monthly_limit: 300 };
}
