import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";
import { CallProvider } from "@/components/calls/call-provider";
import { PortalNav } from "@/components/hire/portal-nav";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { getIceServers } from "@/server/hire-chat";
import { liveKitConfig } from "@/server/livekit";
import { getOwnCompany, getOwnHiringRestriction } from "@/server/portfolio";

// The portal depends on who is signed in, so it renders per request.
export const instant = false;

/**
 * The Hire portal: a separate workspace for people who hire. Its own bar and
 * menu, and [data-portal="hire"] switches the whole window to the portal look.
 */
export default async function HireLayout({ children }: LayoutProps<"/hire">) {
  const { user, profile } = await requireOnboardedUser("/hire");
  const [admin, restriction, company] = await Promise.all([
    isAdmin(),
    getOwnHiringRestriction(),
    getOwnCompany(),
  ]);
  const client = profile.account_type === "client";
  const name = company.companyName || profile.display_name || profile.username || "";

  let gate: React.ReactNode = null;
  if (!client && !admin) {
    gate = (
      <EmptyState
        icon={<Briefcase className="size-5" aria-hidden="true" />}
        title="The Hire portal is for hiring accounts"
        description="Your account is set up for learning. Hiring accounts are made by choosing “I want to hire” when you create an account."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to your dashboard</Link>
          </Button>
        }
      />
    );
  } else if (restriction && !admin) {
    gate = (
      <EmptyState
        title="Hiring access suspended"
        description={restriction.reason || "A moderator suspended your hiring access."}
      />
    );
  }

  return (
    <div data-portal="hire" className="flex flex-1 flex-col">
      <div className="border-b border-portal bg-portal text-portal-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-portal-highlight text-portal">
                <Briefcase className="size-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-lg font-semibold">
                  {siteConfig.name} <span className="text-portal-highlight">Hire</span>
                </p>
                {name ? <p className="text-sm text-portal-muted">Signed in as {name}</p> : null}
              </div>
            </div>
            <Link
              href="/dashboard"
              className="m-link inline-flex min-h-11 items-center gap-1.5 text-sm text-portal-muted hover:text-portal-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Main site
            </Link>
          </div>
          {gate ? null : <PortalNav />}
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:py-10">
        {gate ?? (
          <CallProvider
            meId={user.id}
            iceServers={getIceServers()}
            transport={liveKitConfig() ? "livekit" : "p2p"}
          >
            {children}
          </CallProvider>
        )}
      </div>
    </div>
  );
}
