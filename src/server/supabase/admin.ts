import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requirePublicEnv } from "@/lib/env";
import { requireServerEnv } from "@/server/env";

/**
 * Privileged Supabase client. BYPASSES Row Level Security.
 * Use only in trusted server code for writes that users must not make
 * themselves (XP, medals, scores, roles, certificates, subscriptions).
 */
export function createSupabaseAdminClient() {
  const { NEXT_PUBLIC_SUPABASE_URL } = requirePublicEnv();
  const { SUPABASE_SECRET_KEY } = requireServerEnv();
  return createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
