import "server-only";
import { randomBytes } from "node:crypto";
import { signPayload, type PaymentEvent } from "@/lib/payments/webhook";
import { paymentConfig } from "@/server/payments/config";
import { handlePaymentWebhook } from "@/server/payments/handle-webhook";
import type { PaymentProvider, Plan } from "@/server/payments/types";

const rid = (prefix: string) => `${prefix}_${randomBytes(12).toString("hex")}`;

/**
 * Built-in test provider (no real money). Its checkout page is served by the
 * app; its events are signed with the webhook secret and go through exactly
 * the same verification and database path as a real provider's webhooks.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly id = "mock";
  readonly testMode = true;

  async createCheckout(input: { userId: string; plan: Plan; amountCents: number }) {
    // The test provider needs no amount; the database stores the server's price.
    void input;
    const sessionId = rid("cs_test");
    return { sessionId, url: `/checkout/test/${sessionId}` };
  }

  async cancelAtPeriodEnd(subscriptionId: string) {
    await this.send("subscription.canceled", { subscription_id: subscriptionId });
  }

  /** Sends one signed event to the app's webhook handler. */
  async send(type: string, data: PaymentEvent["data"]) {
    const { secret } = paymentConfig();
    if (!secret) throw new Error("payments_not_configured");
    const body = JSON.stringify({
      id: rid("evt_test"),
      type,
      occurred_at: new Date().toISOString(),
      data,
    });
    const result = await handlePaymentWebhook(
      body,
      signPayload(body, secret, Math.floor(Date.now() / 1000)),
    );
    if (result.status !== 200) throw new Error(`event_${result.status}`);
    return result.result;
  }

  newSubscriptionIds() {
    return { subscription_id: rid("sub_test"), customer_id: rid("cus_test") };
  }
}

export function getPaymentProvider(): MockPaymentProvider {
  return new MockPaymentProvider();
}
