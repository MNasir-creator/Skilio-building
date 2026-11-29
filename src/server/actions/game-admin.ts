"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/form-state";
import { REBUILD_ON_CHANGE, gameSettingSchema } from "@/lib/validation/game";
import { audit } from "@/server/audit";
import { requireAdmin } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/** Admin: change one game value. Re-checks the admin role, validates, audits. */
export async function updateGameSettingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireAdmin();
  const { limit, windowSeconds } = RATE_LIMITS.adminPerUser;
  if (!(await consumeRateLimit(`admin:${user.id}`, limit, windowSeconds))) {
    return { status: "error", message: "Too many changes. Please wait a few minutes." };
  }
  const parsed = gameSettingSchema.safeParse({
    key: formData.get("key"),
    value: formData.get("value"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      fields: { value: parsed.error.issues[0]?.message ?? "Invalid value." },
    };
  }
  const { key, value } = parsed.data;

  const db = createSupabaseAdminClient();
  const { data: before } = await db
    .from("game_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (!before) return { status: "error", message: "This setting does not exist." };
  if (Number(before.value) === value) return { status: "success", message: "No change." };

  const { error } = await db
    .from("game_settings")
    .update({ value, updated_by: user.id })
    .eq("key", key);
  if (error) {
    console.error("game setting update failed", error.message);
    return { status: "error", message: "The setting could not be saved." };
  }
  await audit(user.id, "game_setting.update", "game_setting", key, {
    from: Number(before.value),
    to: value,
  });

  let message = "Saved. New awards use this value.";
  if (REBUILD_ON_CHANGE.has(key)) {
    const { data: count, error: rebuildError } = await db.rpc("rebuild_all_user_stats");
    if (rebuildError) {
      console.error("rebuild after setting change failed", rebuildError.message);
      message = "Saved, but recalculating learners failed. Save again to retry.";
    } else {
      message = `Saved. Levels and medals recalculated for ${count} learners.`;
    }
  }
  revalidatePath("/admin/game");
  revalidatePath("/dashboard");
  return { status: "success", message };
}
