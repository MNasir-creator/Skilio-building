"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/form-state";
import { setRoleSchema } from "@/lib/validation/auth";
import { requireAdmin } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export async function setRoleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  // Re-check on every call: never trust that the form came from an admin page.
  const { user } = await requireAdmin();
  const parsed = setRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    grant: formData.get("grant"),
  });
  if (!parsed.success) return { status: "error", message: "Invalid request." };

  const { limit, windowSeconds } = RATE_LIMITS.adminPerUser;
  if (!(await consumeRateLimit(`admin:${user.id}`, limit, windowSeconds))) {
    return { status: "error", message: "Too many changes. Please wait a few minutes." };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.rpc("admin_set_role", {
    p_actor: user.id,
    p_target: parsed.data.userId,
    p_role: parsed.data.role,
    p_grant: parsed.data.grant,
  });
  if (error) {
    const message = error.message.includes("own admin role")
      ? "You cannot remove your own admin role."
      : "The role could not be changed.";
    return { status: "error", message };
  }
  revalidatePath("/admin");
  return {
    status: "success",
    message: `${parsed.data.grant ? "Granted" : "Removed"} the ${parsed.data.role} role.`,
  };
}
