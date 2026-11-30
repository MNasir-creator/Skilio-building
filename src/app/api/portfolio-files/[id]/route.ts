import { connection } from "next/server";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * GET /api/portfolio-files/<id> — opens a portfolio file. The database decides
 * with the visitor's own session whether they may see it (owner, or a listed
 * portfolio with no block, and qualification proofs only where qualifications
 * are visible to them). Then a 60-second signed link that downloads the file.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/portfolio-files/[id]">) {
  await connection();
  const { id } = await ctx.params;
  const notFound = () =>
    new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!readPublicEnv().ok || !z.uuid().safeParse(id).success) return notFound();

  const supabase = await createSupabaseServerClient();
  const { data: path, error } = await supabase.rpc("portfolio_file_access", { p_file: id });
  if (error || typeof path !== "string" || !path) return notFound();

  const admin = createSupabaseAdminClient();
  const { data: file } = await admin
    .from("portfolio_files")
    .select("file_name")
    .eq("id", id)
    .single();
  const { data: signed } = await admin.storage
    .from("portfolio")
    .createSignedUrl(path, 60, { download: file?.file_name ?? "file" });
  if (!signed?.signedUrl) return notFound();
  return new Response(null, {
    status: 302,
    headers: {
      Location: signed.signedUrl,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
