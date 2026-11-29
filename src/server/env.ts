import "server-only";
import { z } from "zod";

/**
 * Server-only environment variables. Importing this file from a Client
 * Component fails the build (via "server-only"), so secrets cannot leak.
 */
const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function requireServerEnv(): ServerEnv {
  const value = process.env.SUPABASE_SECRET_KEY;
  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SECRET_KEY: value?.trim() ? value : undefined,
  });
  if (!parsed.success) {
    throw new Error(
      "Missing SUPABASE_SECRET_KEY. Set it in your server environment (never in NEXT_PUBLIC_ variables).",
    );
  }
  return parsed.data;
}
