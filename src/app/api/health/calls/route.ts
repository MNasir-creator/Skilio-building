import { connection } from "next/server";
import { liveKitStatus, type LiveKitStatus } from "@/server/livekit";

/**
 * GET /api/health/calls — how video calls are set up on this deployment:
 * through LiveKit (and whether LiveKit accepts our keys) or browser-to-browser.
 * Never shows the key or secret. The LiveKit check runs at most once a minute.
 */
let cached: { at: number; status: LiveKitStatus } | null = null;

export async function GET() {
  await connection(); // always run at request time, never prerender
  if (!cached || Date.now() - cached.at > 60_000) {
    cached = { at: Date.now(), status: await liveKitStatus() };
  }
  return Response.json(cached.status, { headers: { "Cache-Control": "no-store" } });
}
