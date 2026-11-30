import { connection } from "next/server";
import { handlePaymentWebhook } from "@/server/payments/handle-webhook";

/**
 * POST /api/webhooks/payments — events from the payment provider. The raw
 * body is verified against its signature before anything is read from it;
 * repeated events are recognised by their id and change nothing.
 */
export async function POST(request: Request) {
  await connection();
  const raw = await request.text();
  if (raw.length > 64 * 1024) return Response.json({ error: "too_large" }, { status: 413 });
  const result = await handlePaymentWebhook(raw, request.headers.get("x-payment-signature"));
  return Response.json("result" in result ? { result: result.result } : { error: result.error }, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
