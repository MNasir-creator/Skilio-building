import "server-only";
import { headers } from "next/headers";
import { readPublicEnv } from "@/lib/env";

/** The site origin for building auth email links (must be allow-listed in Supabase). */
export async function getOrigin(): Promise<string> {
  const env = readPublicEnv();
  if (env.ok && env.env.NEXT_PUBLIC_SITE_URL)
    return env.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Best-effort client IP for rate limiting (Vercel sets x-forwarded-for). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}
