import { connection } from "next/server";
import { checkHealth } from "@/server/health";

/** GET /api/health — used to confirm a deployment can reach Supabase. */
export async function GET() {
  await connection(); // always run at request time, never prerender
  const report = await checkHealth();
  return Response.json(report, {
    status: report.status === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
