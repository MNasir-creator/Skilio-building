import "server-only";
import { paymentEventSchema, verifySignature } from "@/lib/payments/webhook";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { paymentConfig } from "@/server/payments/config";

export type WebhookResult =
  | { status: 200; result: string }
  | { status: 400; error: string }
  | { status: 503; error: string }
  | { status: 500; error: string };

/**
 * The one path every payment event takes, from a real provider's HTTP
 * webhook or from the built-in test provider: verify the signature, check
 * the shape, then let the database apply it once.
 */
export async function handlePaymentWebhook(
  rawBody: string,
  signature: string | null,
): Promise<WebhookResult> {
  const config = paymentConfig();
  if (!config.ready || !config.secret) return { status: 503, error: "payments_not_configured" };
  const check = verifySignature(rawBody, signature, config.secret);
  if (!check.ok) return { status: 400, error: `signature_${check.reason}` };
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return { status: 400, error: "invalid_json" };
  }
  const parsed = paymentEventSchema.safeParse(json);
  if (!parsed.success) return { status: 400, error: "invalid_event" };
  const e = parsed.data;
  const { data, error } = await createSupabaseAdminClient().rpc("apply_payment_event", {
    p_provider: config.provider,
    p_event_id: e.id,
    p_type: e.type,
    p_occurred_at: e.occurred_at,
    p: e.data,
  });
  if (error) {
    console.error("payment event failed", error.message);
    // A 500 makes the provider retry later; the event id keeps it idempotent.
    return { status: 500, error: "not_applied" };
  }
  return { status: 200, result: String(data) };
}
