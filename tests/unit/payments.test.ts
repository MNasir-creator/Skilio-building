import { describe, expect, it } from "vitest";
import {
  formatPrice,
  paymentEventSchema,
  signPayload,
  verifySignature,
} from "@/lib/payments/webhook";

const secret = "whsec_unit_test_only";
const body = JSON.stringify({ id: "evt_1", type: "checkout.completed" });
const now = 1_800_000_000;

describe("webhook signatures", () => {
  it("accepts a correctly signed, fresh request", () => {
    expect(verifySignature(body, signPayload(body, secret, now), secret, now)).toEqual({
      ok: true,
    });
    expect(verifySignature(body, signPayload(body, secret, now - 299), secret, now)).toEqual({
      ok: true,
    });
  });
  it("refuses a missing, malformed or forged signature", () => {
    expect(verifySignature(body, null, secret, now)).toEqual({ ok: false, reason: "missing" });
    expect(verifySignature(body, "garbage", secret, now)).toEqual({
      ok: false,
      reason: "malformed",
    });
    expect(verifySignature(body, `t=${now},v1=xyz`, secret, now)).toEqual({
      ok: false,
      reason: "malformed",
    });
    expect(verifySignature(body, signPayload(body, "another_secret", now), secret, now)).toEqual({
      ok: false,
      reason: "mismatch",
    });
  });
  it("refuses a changed body", () => {
    const header = signPayload(body, secret, now);
    expect(
      verifySignature(
        body.replace("checkout.completed", "subscription.renewed"),
        header,
        secret,
        now,
      ),
    ).toEqual({
      ok: false,
      reason: "mismatch",
    });
  });
  it("refuses old or future-dated signatures (replays)", () => {
    expect(verifySignature(body, signPayload(body, secret, now - 301), secret, now)).toEqual({
      ok: false,
      reason: "too_old",
    });
    expect(verifySignature(body, signPayload(body, secret, now + 301), secret, now)).toEqual({
      ok: false,
      reason: "too_old",
    });
  });
});

describe("payment events", () => {
  const ok = {
    id: "evt_123",
    type: "subscription.expired",
    occurred_at: "2026-11-30T10:00:00.000Z",
    data: { subscription_id: "sub_1" },
  };
  it("accepts the provider-neutral format", () => {
    expect(paymentEventSchema.safeParse(ok).success).toBe(true);
  });
  it("refuses unexpected fields and odd ids", () => {
    expect(
      paymentEventSchema.safeParse({
        ...ok,
        data: { subscription_id: "sub_1", user_id: "someone" },
      }).success,
    ).toBe(false);
    expect(paymentEventSchema.safeParse({ ...ok, id: "evt 1; drop" }).success).toBe(false);
    expect(paymentEventSchema.safeParse({ ...ok, occurred_at: "yesterday" }).success).toBe(false);
  });
});

describe("prices", () => {
  it("formats cents", () => {
    expect(formatPrice(900)).toBe("$9");
    expect(formatPrice(9000)).toBe("$90");
    expect(formatPrice(499)).toBe("$4.99");
  });
});
