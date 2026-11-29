import "server-only";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/** Append an entry to the audit log (append-only table). Never throws. */
export async function audit(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown> = {},
) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("audit_log")
    .insert({ actor_id: actorId, action, target_type: targetType, target_id: targetId, details });
  if (error) console.error("audit log write failed", action, error.message);
}
