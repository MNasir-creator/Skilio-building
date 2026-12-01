import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { CancelSubscriptionButton } from "@/components/premium/premium-forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { getMyAiUsage, getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Billing" };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function BillingPage({ searchParams }: PageProps<"/settings/billing">) {
  await requireOnboardedUser("/settings/billing");
  const { status } = await searchParams;
  const [premium, usage] = await Promise.all([getMyPremium(), getMyAiUsage()]);
  return (
    <>
      <PageHeader
        title="Billing"
        description="Your plan, its dates and AI Tutor Plus usage. Payments run in test mode."
      />
      <div className="flex max-w-2xl flex-col gap-6">
        {status === "success" ? (
          <FormMessage state={{ status: "success", message: "Payment received. Premium is on." }} />
        ) : status === "declined" ? (
          <FormMessage
            state={{
              status: "error",
              message: "The payment was declined. You have not been charged.",
            }}
          />
        ) : null}
        <section
          aria-labelledby="plan-title"
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="plan-title" className="flex items-center gap-2 text-lg font-semibold">
            Plan{" "}
            {premium.isPremium ? (
              <Badge variant="success">Premium</Badge>
            ) : (
              <Badge variant="outline">Free</Badge>
            )}
          </h2>
          {premium.isPremium && premium.currentPeriodEnd ? (
            <>
              <p className="text-sm">
                {premium.plan === "yearly" ? "Yearly" : "Monthly"} ·{" "}
                {premium.cancelAtPeriodEnd
                  ? `Cancelled. Premium ends on ${dateFmt.format(new Date(premium.currentPeriodEnd))}.`
                  : `Renews on ${dateFmt.format(new Date(premium.currentPeriodEnd))}.`}
              </p>
              {!premium.cancelAtPeriodEnd ? <CancelSubscriptionButton /> : null}
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {premium.status === "past_due"
                  ? "Your last payment failed, so Premium is paused until it is paid."
                  : premium.status === "expired"
                    ? "Your Premium subscription has ended."
                    : "You are on the free plan. Everything to learn, practise and build stays free."}
              </p>
              <Button asChild className="w-fit">
                <Link href="/premium">See Premium plans</Link>
              </Button>
            </>
          )}
        </section>
        {premium.isPremium ? (
          <section
            aria-labelledby="usage-title"
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
          >
            <h2 id="usage-title" className="text-lg font-semibold">
              AI Tutor Plus usage
            </h2>
            <p className="text-sm">
              Today: {usage.today} of {usage.daily_limit} · This month: {usage.this_month} of{" "}
              {usage.monthly_limit}
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}
