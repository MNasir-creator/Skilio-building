import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { readPublicEnv } from "@/lib/env";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/leaderboard",
  "/projects",
  "/teams",
  "/review",
  "/organize",
  "/judge",
  "/talent",
  "/hire",
  "/requests",
  "/notifications",
  "/community",
  "/people",
  "/messages",
  "/certificates",
  "/checkout",
  "/leads",
  "/settings",
  "/onboarding",
  "/admin",
];

/**
 * Runs before matching requests:
 * 1. refreshes the Supabase session cookie, so Server Components see a valid token;
 * 2. optimistic redirect of signed-out visitors away from protected pages.
 * Real authorisation happens again in every page and action (src/server/auth.ts).
 */
export async function proxy(request: NextRequest) {
  const envResult = readPublicEnv();
  if (!envResult.ok) return NextResponse.next();
  const env = envResult.env;

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // Do not put code between createServerClient and getClaims (session refresh).
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (isProtected && !signedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // The admin area answers a real 404 to everyone who is not an admin, before
  // any page HTML is sent. (The admin page checks again on the server.)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const { data: admin } = await supabase.rpc("has_role", { p_role: "admin" });
    if (admin !== true) {
      const url = request.nextUrl.clone();
      url.pathname = "/_admin-not-found";
      url.search = "";
      return NextResponse.rewrite(url, { status: 404 });
    }
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except static files, images and the health check.
    "/((?!_next/static|_next/image|favicon.ico|api/health|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
