import "server-only";

export type Plan = "monthly" | "yearly";

/**
 * Everything the app needs from a payment provider. Swapping providers
 * (Stripe, Paddle, Lemon Squeezy…) means one new implementation of this.
 */
export interface PaymentProvider {
  /** Short id stored with sessions, subscriptions and events (e.g. "mock", "stripe"). */
  readonly id: string;
  /** Whether payments are in test mode (no real money). */
  readonly testMode: boolean;
  /** Creates a hosted checkout and returns where to send the member. */
  createCheckout(input: {
    userId: string;
    plan: Plan;
    amountCents: number;
  }): Promise<{ sessionId: string; url: string }>;
  /** Asks the provider to cancel at the end of the paid period. The result arrives as a webhook event. */
  cancelAtPeriodEnd(subscriptionId: string): Promise<void>;
}
