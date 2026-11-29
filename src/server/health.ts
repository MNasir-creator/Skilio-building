import { readPublicEnv } from "@/lib/env";

export type SupabaseHealth = "connected" | "not_configured" | "unreachable";

export interface HealthReport {
  status: "ok" | "degraded";
  supabase: SupabaseHealth;
  missingEnv?: string[];
}

/**
 * Checks that the app can reach Supabase Auth with the publishable key.
 * Never returns key values, only which variable names are missing.
 */
export async function checkHealth(
  env: Record<string, string | undefined> | undefined = undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<HealthReport> {
  const result = env ? readPublicEnv(env) : readPublicEnv();
  if (!result.ok) {
    return { status: "degraded", supabase: "not_configured", missingEnv: result.missing };
  }

  const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key } = result.env;
  try {
    const response = await fetchImpl(new URL("/auth/v1/health", url), {
      headers: { apikey: key },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    return response.ok
      ? { status: "ok", supabase: "connected" }
      : { status: "degraded", supabase: "unreachable" };
  } catch {
    return { status: "degraded", supabase: "unreachable" };
  }
}
