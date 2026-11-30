import { connection } from "next/server";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * GET /api/avatars/<username> — someone's profile picture, only for viewers
 * who may see that person (decided by the database with the viewer's own
 * session). Answers with a short-lived signed link to the private bucket.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/avatars/[username]">) {
  await connection();
  const { username } = await ctx.params;
  const notFound = () =>
    new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!readPublicEnv().ok || !/^[a-z0-9_]{3,30}$/.test(username)) return notFound();
  const supabase = await createSupabaseServerClient();
  const { data: path, error } = await supabase.rpc("avatar_access", { p_username: username });
  if (error || typeof path !== "string" || !path) return notFound();
  const { data: signed } = await createSupabaseAdminClient()
    .storage.from("avatars")
    .createSignedUrl(path, 300);
  if (!signed?.signedUrl) return notFound();
  return new Response(null, {
    status: 302,
    headers: {
      Location: signed.signedUrl,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
