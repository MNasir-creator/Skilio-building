import "server-only";
import { readPublicEnv } from "@/lib/env";
import {
  parseIceServers,
  type CallSession,
  type EndCallReason,
  type IceServer,
} from "@/lib/validation/hire-chat";
import { getSessionUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { liveKitConfig, liveKitTokenFor } from "@/server/livekit";
import { cloudflareTurnServer, turnServerFor } from "@/server/turn";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";
import type { RequestStatus } from "@/server/portfolio";

export type HireMessage = {
  id: number;
  sender_id: string | null;
  body: string;
  created_at: string;
};

export interface HireConversation {
  meId: string;
  request: {
    id: string;
    title: string;
    status: RequestStatus;
    role: "client" | "learner";
  };
  other: { id: string; name: string; username: string | null; hasAvatar: boolean };
  blocked: boolean;
  messages: HireMessage[];
}

/** The call settings for a signed-in, onboarded person. No passwords in it. */
export function callSessionFor(meId: string): NonNullable<CallSession> {
  return { meId, iceServers: getIceServers(), transport: liveKitConfig() ? "livekit" : "p2p" };
}

/** Public STUN servers for video calls. They hold no passwords. */
export function getIceServers(): IceServer[] {
  return parseIceServers(process.env.WEBRTC_ICE_SERVERS);
}

/**
 * The servers for one call: the public STUN list plus, when a relay is set
 * up (our own relay, else Cloudflare's), a TURN entry with a short-lived
 * password made for this person only.
 */
export async function getCallIceServers(userId: string): Promise<IceServer[]> {
  const turn =
    turnServerFor(userId, process.env.WEBRTC_TURN_URLS, process.env.WEBRTC_TURN_SECRET) ??
    (await cloudflareTurnServer(
      process.env.CLOUDFLARE_TURN_KEY_ID,
      process.env.CLOUDFLARE_TURN_API_TOKEN,
    ));
  return turn ? [...getIceServers(), turn] : getIceServers();
}

/**
 * Hangs up a call for `userId`. Shared by the server action and the
 * page-close beacon. Errors are reported as plain text.
 */
export async function endHireCall(
  userId: string,
  callId: string,
  reason?: EndCallReason,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { limit, windowSeconds } = RATE_LIMITS.hireCallSignalPerUser;
  if (!(await consumeRateLimit(`hireCallSignalPerUser:${userId}`, limit, windowSeconds))) {
    return { ok: false, error: "Too many call actions. Please wait a moment." };
  }
  const { error } = await createSupabaseAdminClient().rpc("end_hire_call", {
    p_user: userId,
    p_call: callId,
    p_reason: reason ?? null,
  });
  if (error) {
    if (error.message.includes("call_not_found"))
      return { ok: false, error: "This call is not available." };
    console.error("end hire call failed", error.code, error.message);
    return { ok: false, error: "The call could not be ended." };
  }
  return { ok: true };
}

/**
 * A LiveKit join pass for one call. Only the caller or the callee of a call
 * that is live right now gets one (a ringing, ended or someone else's call
 * gets nothing), and only while LiveKit is set up.
 */
export async function getLiveKitJoin(
  userId: string,
  callId: string,
): Promise<{ ok: true; url: string; token: string } | { ok: false; error: string }> {
  const config = liveKitConfig();
  if (!config) return { ok: false, error: "Video calls are not set up on this server." };
  const { limit, windowSeconds } = RATE_LIMITS.callServersPerUser;
  if (!(await consumeRateLimit(`livekit:${userId}`, limit, windowSeconds))) {
    return { ok: false, error: "Too many call actions. Please wait a moment." };
  }
  const { data, error } = await createSupabaseAdminClient()
    .from("hire_calls")
    .select("id")
    .eq("id", callId)
    .eq("status", "active")
    .or(`caller_id.eq.${userId},callee_id.eq.${userId}`)
    .maybeSingle();
  if (error) {
    console.error("livekit join check failed", error.code, error.message);
    return { ok: false, error: "The call could not connect." };
  }
  if (!data) return { ok: false, error: "This call has already ended." };
  return { ok: true, url: config.url, token: await liveKitTokenFor(config, userId, callId) };
}

/**
 * The conversation on one hire request, or null when the viewer is not one of
 * its two sides (RLS decides) or the request was never accepted.
 */
export async function getHireConversation(requestId: string): Promise<HireConversation | null> {
  if (!readPublicEnv().ok) return null;
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data: r } = await supabase
    .from("hire_requests")
    .select("id, title, status, client_id, learner_id")
    .eq("id", requestId)
    .maybeSingle();
  if (!r || (r.status !== "accepted" && r.status !== "completed")) return null;
  const role = r.client_id === user.id ? "client" : "learner";
  const otherId: string = role === "client" ? r.learner_id : r.client_id;

  const admin = createSupabaseAdminClient();
  const [{ data: messages }, { data: profile }, { data: company }, { data: blocks }] =
    await Promise.all([
      supabase
        .from("hire_messages")
        .select("id, sender_id, body, created_at")
        .eq("request_id", requestId)
        .order("id", { ascending: false })
        .limit(200),
      // Name and picture flag of the other side only; never contact details.
      admin
        .from("profiles")
        .select("username, display_name, avatar_path")
        .eq("id", otherId)
        .maybeSingle(),
      admin.from("client_profiles").select("company_name").eq("user_id", otherId).maybeSingle(),
      admin
        .from("blocks")
        .select("blocker_id")
        .or(
          `and(blocker_id.eq.${user.id},blocked_id.eq.${otherId}),and(blocker_id.eq.${otherId},blocked_id.eq.${user.id})`,
        )
        .limit(1),
      supabase.rpc("mark_hire_chat_read", { p_request: requestId }),
    ]);

  return {
    meId: user.id,
    request: { id: r.id, title: r.title, status: r.status as RequestStatus, role },
    other: {
      id: otherId,
      name:
        company?.company_name || profile?.display_name || profile?.username || "Deleted account",
      username: profile?.username ?? null,
      hasAvatar: Boolean(profile?.avatar_path),
    },
    blocked: Boolean(blocks?.length),
    messages: ((messages ?? []) as HireMessage[]).reverse(),
  };
}
