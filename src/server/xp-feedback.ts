import "server-only";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Tells the learner how much XP an action just earned. Read-only: XP itself is
 * awarded by the database. Call `before()` first, then `after()` once the
 * action is done; `after()` returns the amount only if the award is new.
 */
export async function xpFeedback(key: string) {
  const db = createSupabaseAdminClient();
  const read = async () => {
    const { data } = await db
      .from("xp_ledger")
      .select("amount")
      .eq("idempotency_key", key)
      .maybeSingle();
    return (data?.amount as number | undefined) ?? null;
  };
  const had = await read();
  return {
    async after(): Promise<number | null> {
      if (had !== null) return null;
      return read();
    },
  };
}
