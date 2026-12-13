import "server-only";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Returns true if the action may go ahead. Fails CLOSED: if the limiter
 * cannot be reached, the action is refused rather than left unlimited.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.rpc("consume_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) {
      console.error("rate limit check failed", error.message);
      return false;
    }
    return data === true;
  } catch (error) {
    console.error("rate limit check failed", error);
    return false;
  }
}

export const RATE_LIMITS = {
  signInPerIp: { limit: 20, windowSeconds: 600 },
  signInPerEmail: { limit: 8, windowSeconds: 600 },
  // Friends often share one connection (home, school, office).
  signUpPerIp: { limit: 10, windowSeconds: 3600 },
  confirmResendPerIp: { limit: 5, windowSeconds: 3600 },
  confirmResendPerEmail: { limit: 3, windowSeconds: 3600 },
  passwordResetPerIp: { limit: 5, windowSeconds: 3600 },
  passwordResetPerEmail: { limit: 3, windowSeconds: 3600 },
  settingsPerUser: { limit: 30, windowSeconds: 600 },
  adminPerUser: { limit: 60, windowSeconds: 600 },
  submitPerUserMinute: { limit: 10, windowSeconds: 60 },
  submitPerUserDay: { limit: 200, windowSeconds: 86400 },
  teamCreatePerUser: { limit: 5, windowSeconds: 86400 },
  teamInvitePerUser: { limit: 30, windowSeconds: 3600 },
  teamWritePerUser: { limit: 120, windowSeconds: 600 },
  chatPerUser: { limit: 30, windowSeconds: 60 },
  projectSubmitPerUser: { limit: 10, windowSeconds: 3600 },
  reviewPerUser: { limit: 60, windowSeconds: 3600 },
  hackathonOrganizePerUser: { limit: 120, windowSeconds: 3600 },
  hackathonJoinPerUser: { limit: 30, windowSeconds: 3600 },
  judgeScorePerUser: { limit: 300, windowSeconds: 3600 },
  portfolioPerUser: { limit: 120, windowSeconds: 3600 },
  uploadPerUser: { limit: 30, windowSeconds: 3600 },
  hireRequestPerUserDay: { limit: 20, windowSeconds: 86400 },
  hireActionPerUser: { limit: 60, windowSeconds: 3600 },
  reportPerUserDay: { limit: 10, windowSeconds: 86400 },
  blockPerUser: { limit: 30, windowSeconds: 3600 },
  avatarPerUser: { limit: 10, windowSeconds: 3600 },
  connectionRequestPerUserDay: { limit: 20, windowSeconds: 86400 },
  connectionActionPerUser: { limit: 60, windowSeconds: 3600 },
  directMessagePerUserMinute: { limit: 20, windowSeconds: 60 },
  hireMessagePerUserMinute: { limit: 20, windowSeconds: 60 },
  hireCallPerUser: { limit: 20, windowSeconds: 600 },
  hireCallSignalPerUser: { limit: 60, windowSeconds: 600 },
  callServersPerUser: { limit: 40, windowSeconds: 600 },
  checkoutPerUser: { limit: 10, windowSeconds: 3600 },
  tutorPerUserMinute: { limit: 6, windowSeconds: 60 },
  certificatePerUser: { limit: 20, windowSeconds: 3600 },
  removalRequestPerIp: { limit: 5, windowSeconds: 3600 },
} as const;
