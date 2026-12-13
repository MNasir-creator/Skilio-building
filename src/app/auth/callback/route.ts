import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/redirect";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Lands here after Google sign-in, email confirmation and password-reset
 * links. Exchanges the one-time code for a session cookie, then redirects.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Like password sign-in: hiring accounts open their Hire portal by default.
      if (next === "/dashboard") {
        const { data: profile } = await supabase
          .from("profiles")
          .select("account_type")
          .maybeSingle();
        if (profile?.account_type === "client")
          return NextResponse.redirect(new URL("/hire", origin));
      }
      return NextResponse.redirect(new URL(next, origin));
    }
  }
  // Google (or Supabase) sends ?error=... when sign-in was cancelled or is
  // not set up; that is not an expired email link.
  const reason = searchParams.get("error") ? "google" : "link";
  return NextResponse.redirect(new URL(`/sign-in?error=${reason}`, origin));
}
