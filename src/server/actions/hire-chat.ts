"use server";

import { z } from "zod";
import { messageSchema, sdpSchema } from "@/lib/validation/hire-chat";
import { requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Messages and video calls between a client and a learner on an accepted
 * hire request. Every write goes through a service_role SQL function that
 * re-checks the request status, both sides, blocks and suspensions.
 * Video and audio never pass through our servers: only the call offer and
 * answer are relayed so the two browsers can connect directly.
 */

const isUuid = (v: string) => z.uuid().safeParse(v).success;

const MESSAGES: Record<string, string> = {
  request_not_found: "This conversation is not available.",
  request_not_open: "This request is no longer open, so messages and calls are off.",
  blocked: "You cannot do that while one of you has blocked the other.",
  invalid_message: "Messages can be 1 to 2,000 characters.",
  invalid_offer: "The call could not be set up. Try again.",
  call_not_found: "This call is not available.",
  call_over: "This call has already ended.",
};

function friendly(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  for (const [key, msg] of Object.entries(MESSAGES)) if (error.message.includes(key)) return msg;
  console.error("hire chat action failed", error.code, error.message);
  return fallback;
}

async function limited(userId: string, kind: keyof typeof RATE_LIMITS) {
  const { limit, windowSeconds } = RATE_LIMITS[kind];
  return consumeRateLimit(`${kind}:${userId}`, limit, windowSeconds);
}

type Fail = { ok: false; error: string };

export async function sendHireMessageAction(
  requestId: string,
  body: string,
): Promise<
  | {
      ok: true;
      message: { id: number; sender_id: string; body: string; created_at: string };
    }
  | Fail
> {
  const { user } = await requireOnboardedUser("/requests");
  if (!isUuid(requestId)) return { ok: false, error: "Unknown conversation." };
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "hireMessagePerUserMinute"))) {
    return { ok: false, error: "You are sending messages quickly. Wait a moment." };
  }
  const { data, error } = await createSupabaseAdminClient().rpc("send_hire_message", {
    p_user: user.id,
    p_request: requestId,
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

export async function startHireCallAction(
  requestId: string,
  offer: string,
): Promise<{ ok: true; callId: string } | Fail> {
  const { user } = await requireOnboardedUser("/requests");
  if (!isUuid(requestId)) return { ok: false, error: "Unknown conversation." };
  const parsed = sdpSchema.safeParse(offer);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "hireCallPerUser"))) {
    return { ok: false, error: "Too many calls. Please wait a few minutes." };
  }
  const { data, error } = await createSupabaseAdminClient().rpc("start_hire_call", {
    p_user: user.id,
    p_request: requestId,
    p_offer: parsed.data,
  });
  if (error || typeof data !== "string")
    return { ok: false, error: friendly(error, "The call could not be started.") };
  return { ok: true, callId: data };
}

export async function answerHireCallAction(
  callId: string,
  answer: string,
): Promise<{ ok: true } | Fail> {
  const { user } = await requireOnboardedUser("/requests");
  if (!isUuid(callId)) return { ok: false, error: "This call is not available." };
  const parsed = sdpSchema.safeParse(answer);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  if (!(await limited(user.id, "hireCallSignalPerUser"))) {
    return { ok: false, error: "Too many call actions. Please wait a moment." };
  }
  const { error } = await createSupabaseAdminClient().rpc("answer_hire_call", {
    p_user: user.id,
    p_call: callId,
    p_answer: parsed.data,
  });
  if (error) return { ok: false, error: friendly(error, "The call could not be answered.") };
  return { ok: true };
}

export async function endHireCallAction(callId: string): Promise<{ ok: true } | Fail> {
  const { user } = await requireOnboardedUser("/requests");
  if (!isUuid(callId)) return { ok: false, error: "This call is not available." };
  if (!(await limited(user.id, "hireCallSignalPerUser"))) {
    return { ok: false, error: "Too many call actions. Please wait a moment." };
  }
  const { error } = await createSupabaseAdminClient().rpc("end_hire_call", {
    p_user: user.id,
    p_call: callId,
  });
  if (error) return { ok: false, error: friendly(error, "The call could not be ended.") };
  return { ok: true };
}

export type CallPeer = { name: string; username: string; hasAvatar: boolean };

/**
 * Who is calling, for the incoming-call card. Only the callee of a ringing
 * call gets an answer (RLS hides other people's calls).
 */
export async function incomingHireCallAction(
  callId: string,
): Promise<{ ok: true; requestId: string; title: string; caller: CallPeer } | Fail> {
  const { user } = await requireOnboardedUser("/requests");
  if (!isUuid(callId)) return { ok: false, error: "This call is not available." };
  const supabase = await createSupabaseServerClient();
  const { data: call } = await supabase
    .from("hire_calls")
    .select("request_id, caller_id, callee_id, status")
    .eq("id", callId)
    .maybeSingle();
  if (!call || call.callee_id !== user.id || call.status !== "ringing")
    return { ok: false, error: "This call has already ended." };
  const admin = createSupabaseAdminClient();
  const [{ data: request }, { data: profile }, { data: company }] = await Promise.all([
    supabase.from("hire_requests").select("title").eq("id", call.request_id).maybeSingle(),
    admin
      .from("profiles")
      .select("username, display_name, avatar_path")
      .eq("id", call.caller_id)
      .maybeSingle(),
    admin
      .from("client_profiles")
      .select("company_name")
      .eq("user_id", call.caller_id)
      .maybeSingle(),
  ]);
  return {
    ok: true,
    requestId: call.request_id,
    title: request?.title ?? "Hire request",
    caller: {
      name: company?.company_name || profile?.display_name || profile?.username || "Someone",
      username: profile?.username ?? "",
      hasAvatar: Boolean(profile?.avatar_path),
    },
  };
}
