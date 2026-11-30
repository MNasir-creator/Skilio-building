import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/**
 * Payment webhook signatures and the provider-neutral event format.
 * Header: `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">`.
 * Server use only (the secret never reaches the browser).
 */

export const SIGNATURE_TOLERANCE_SECONDS = 300;

export function signPayload(rawBody: string, secret: string, timestamp: number): string {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export type SignatureCheck =
  { ok: true } | { ok: false; reason: "missing" | "malformed" | "too_old" | "mismatch" };

export function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignatureCheck {
  if (!header) return { ok: false, reason: "missing" };
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const i = p.indexOf("=");
      return i > 0 ? [p.slice(0, i).trim(), p.slice(i + 1).trim()] : ["", ""];
    }),
  );
  const t = Number(parts.t);
  const v1 = parts.v1 ?? "";
  if (!Number.isInteger(t) || !/^[0-9a-f]{64}$/.test(v1)) return { ok: false, reason: "malformed" };
  // Old signatures are refused so a captured request cannot be replayed later.
  if (Math.abs(nowSeconds - t) > SIGNATURE_TOLERANCE_SECONDS)
    return { ok: false, reason: "too_old" };
  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest();
  const given = Buffer.from(v1, "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return { ok: false, reason: "mismatch" };
  return { ok: true };
}

export const PAYMENT_EVENT_TYPES = [
  "checkout.completed",
  "checkout.failed",
  "subscription.renewed",
  "payment.failed",
  "subscription.canceled",
  "subscription.resumed",
  "subscription.expired",
] as const;

const id = z.string().regex(/^[A-Za-z0-9_-]{1,200}$/);

export const paymentEventSchema = z.object({
  id,
  type: z.string().min(1).max(60),
  occurred_at: z.iso.datetime({ offset: true }),
  data: z
    .object({
      session_id: id.optional(),
      subscription_id: id.optional(),
      customer_id: id.optional(),
      period_end: z.iso.datetime({ offset: true }).optional(),
    })
    .strict(),
});
export type PaymentEvent = z.infer<typeof paymentEventSchema>;

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
