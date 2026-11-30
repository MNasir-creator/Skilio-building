import "server-only";
import { z } from "zod";

const blank = (v: string | undefined) => (v?.trim() ? v.trim() : undefined);

const schema = z.object({
  PAYMENT_PROVIDER: z.enum(["mock"]).default("mock"),
  PAYMENT_WEBHOOK_SECRET: z.string().min(16).optional(),
});

/**
 * Payments are "set up" only when a webhook secret exists: without it no
 * event could be verified, so checkout stays off. Only the built-in mock
 * (test mode) exists until a provider approves the business.
 */
export function paymentConfig() {
  const parsed = schema.safeParse({
    PAYMENT_PROVIDER: blank(process.env.PAYMENT_PROVIDER),
    PAYMENT_WEBHOOK_SECRET: blank(process.env.PAYMENT_WEBHOOK_SECRET),
  });
  if (!parsed.success) return { ready: false as const, provider: "mock" as const, secret: null };
  return {
    ready: Boolean(parsed.data.PAYMENT_WEBHOOK_SECRET),
    provider: parsed.data.PAYMENT_PROVIDER,
    secret: parsed.data.PAYMENT_WEBHOOK_SECRET ?? null,
  };
}
