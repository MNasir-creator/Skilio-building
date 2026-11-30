import { z } from "zod";

/**
 * Public environment variables. These are inlined into the browser bundle at
 * build time, so they must never contain secrets.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export type EnvResult<T> = { ok: true; env: T } | { ok: false; missing: string[] };

/** Treat empty strings (as in .env.example) as "not set". */
function blankToUndefined(value: string | undefined) {
  return value === undefined || value.trim() === "" ? undefined : value;
}

export function readPublicEnv(
  source: Record<string, string | undefined> = {
    // Each key must be written out in full so Next.js can inline it.
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): EnvResult<PublicEnv> {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: blankToUndefined(source.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_SUPABASE_URL: blankToUndefined(source.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: blankToUndefined(
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  });
  if (parsed.success) return { ok: true, env: parsed.data };
  return {
    ok: false,
    missing: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))],
  };
}

export function requirePublicEnv(): PublicEnv {
  const result = readPublicEnv();
  if (!result.ok) {
    throw new Error(
      `Missing or invalid environment variables: ${result.missing.join(", ")}. See .env.example.`,
    );
  }
  return result.env;
}
