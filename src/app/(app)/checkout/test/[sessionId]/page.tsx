import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { TestCheckoutButtons } from "@/components/premium/premium-forms";
import { formatPrice } from "@/lib/payments/webhook";
import { requireOnboardedUser } from "@/server/auth";
import { getCheckoutSession } from "@/server/premium";

export const metadata: Metadata = { title: "Test checkout" };

export default async function TestCheckoutPage({
  params,
}: PageProps<"/checkout/test/[sessionId]">) {
  const { sessionId } = await params;
  await requireOnboardedUser(`/checkout/test/${sessionId}`);
  if (!/^cs_test_[0-9a-f]{24}$/.test(sessionId)) notFound();
  // RLS: only the member who started it can see it.
  const session = await getCheckoutSession(sessionId);
  if (!session) notFound();
  return (
    <>
      <PageHeader
        title="Test checkout"
        description="The built-in test provider. No card details and no real money."
      />
      <div className="flex max-w-md flex-col gap-5 rounded-xl border border-border bg-card p-6">
        <p className="flex items-center gap-2 rounded-lg bg-warning/15 px-3 py-2 text-sm text-warning-foreground">
          <FlaskConical className="size-4" aria-hidden="true" /> Test mode: nothing is charged.
        </p>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted-foreground">Plan</dt>
          <dd className="font-medium capitalize">Premium, {session.plan}</dd>
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-mono font-medium tabular-nums">
            {formatPrice(session.amount_cents)}
          </dd>
        </dl>
        {session.status === "open" ? (
          <TestCheckoutButtons sessionId={session.provider_session_id} />
        ) : (
          <p className="text-sm text-muted-foreground">This checkout is {session.status}.</p>
        )}
      </div>
    </>
  );
}
