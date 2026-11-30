import { connection } from "next/server";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import { buildTutorContext } from "@/server/ai/context";
import { getAiProvider } from "@/server/ai";
import { getSessionUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

const bodySchema = z.object({
  contextKind: z.enum(["lesson", "problem"]),
  contextId: z.uuid(),
  mode: z.enum(["hint", "answer"]),
  question: z.string().max(1000).default(""),
  code: z.string().max(20_000).default(""),
});

const json = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const REFUSALS: Record<string, [number, string]> = {
  premium_required: [403, "AI Tutor Plus is part of Premium."],
  tutor_off_for_hackathons: [403, "The tutor is off for hackathon work."],
  daily_limit: [429, "You have used today's tutor messages. Come back tomorrow."],
  monthly_limit: [429, "You have used this month's tutor messages."],
  site_budget_reached: [503, "The tutor is resting until next month."],
  hints_first: [409, "Ask for hints first. A full answer opens after two hints on this task."],
};

/**
 * POST /api/tutor — AI Tutor Plus (Premium only). The database decides:
 * Premium, caps, hints-first and hackathon rules, before the model is called.
 */
export async function POST(request: Request) {
  await connection();
  if (!readPublicEnv().ok) return json(503, { error: "Not available." });
  const user = await getSessionUser();
  if (!user) return json(401, { error: "Sign in first." });
  let parsed;
  try {
    parsed = bodySchema.safeParse(await request.json());
  } catch {
    return json(400, { error: "Invalid request." });
  }
  if (!parsed.success) return json(400, { error: "Invalid request." });
  const { limit, windowSeconds } = RATE_LIMITS.tutorPerUserMinute;
  if (!(await consumeRateLimit(`tutorPerUserMinute:${user.id}`, limit, windowSeconds))) {
    return json(429, { error: "Slow down a little." });
  }
  const b = parsed.data;
  const context = await buildTutorContext(b.contextKind, b.contextId, b.code);
  if (!context) return json(404, { error: "Not found." });

  const ai = getAiProvider();
  const admin = createSupabaseAdminClient();
  const cost = ai.estimateCostCents({ context, question: b.question });
  const { error } = await admin.rpc("reserve_ai_message", {
    p_user: user.id,
    p_context_kind: b.contextKind,
    p_context_id: b.contextId,
    p_mode: b.mode,
    p_cost_cents: cost,
  });
  if (error) {
    for (const [key, [status, message]] of Object.entries(REFUSALS)) {
      if (error.message.includes(key)) return json(status, { error: message, code: key });
    }
    console.error("tutor reserve failed", error.message);
    return json(500, { error: "The tutor is not available right now." });
  }
  const { count } = await admin
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("context_kind", b.contextKind)
    .eq("context_id", b.contextId)
    .eq("mode", "hint");
  const reply = await ai.reply({
    mode: b.mode,
    hintNumber: count ?? 1,
    context,
    question: b.question,
  });
  return json(200, { text: reply.text, mode: b.mode, hints: count ?? 0 });
}
