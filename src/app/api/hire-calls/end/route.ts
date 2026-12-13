import { connection } from "next/server";
import { readPublicEnv } from "@/lib/env";
import { endCallSchema } from "@/lib/validation/hire-chat";
import { getSessionUser } from "@/server/auth";
import { endHireCall } from "@/server/hire-chat";

const reply = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** The Origin header names the host the browser was on (behind proxies too). */
function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * POST /api/hire-calls/end — hangs up when a tab closes mid-call. The browser
 * sends it with navigator.sendBeacon, which survives the page going away
 * (a server action would be cancelled). Same checks as the hang-up button:
 * signed-in session, only the two sides of the call, rate limited. Requests
 * from other sites are refused.
 */
export async function POST(request: Request) {
  await connection();
  if (!readPublicEnv().ok) return reply(503);
  if (!sameSite(request)) return reply(403);
  const user = await getSessionUser();
  if (!user) return reply(401);
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return reply(400);
  }
  const parsed = endCallSchema.safeParse(body);
  if (!parsed.success) return reply(400);
  const result = await endHireCall(user.id, parsed.data.callId, parsed.data.reason);
  return reply(result.ok ? 204 : 409);
}
