import { AppNav } from "@/components/app/app-nav";
import { Avatar } from "@/components/community/avatar";
import { SubmitButton } from "@/components/forms/submit-button";
import { isAdmin, isJudge, isReviewer, requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";
import { getMyPremium } from "@/server/premium";
import { signOutAction } from "@/server/actions/auth";

// Signed-in pages depend on the session, so they render per request.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile } = await requireOnboardedUser();
  const [admin, reviewer, organizer, judge, premium] = await Promise.all([
    isAdmin(),
    isReviewer(),
    canCreateHackathons(),
    isJudge(),
    getMyPremium(),
  ]);
  const client = profile.account_type === "client";
  const items = [
    { href: "/dashboard", label: "Dashboard" },
    // Admins see their tools near the top, where they stay in view.
    ...(admin
      ? [
          { href: "/admin", label: "Users and roles", exact: true },
          { href: "/admin/content", label: "Content" },
          { href: "/admin/game", label: "Game settings" },
          { href: "/admin/moderation", label: "Moderation" },
          { href: "/admin/leads", label: "Leads (admin)" },
          { href: "/admin/certificates", label: "Certificates (admin)" },
        ]
      : []),
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/projects", label: "Projects" },
    { href: "/teams", label: "Teams" },
    { href: "/community", label: "Community" },
    { href: "/messages", label: "Messages" },
    ...(client ? [{ href: "/talent", label: "Find talent" }] : []),
    { href: "/requests", label: "Hire requests" },
    { href: "/certificates", label: "Certificates" },
    { href: "/leads", label: "Business leads" },
    ...(reviewer ? [{ href: "/review", label: "Review" }] : []),
    ...(organizer ? [{ href: "/organize", label: "Organise" }] : []),
    ...(judge ? [{ href: "/judge", label: "Judging" }] : []),
    { href: "/premium", label: premium.isPremium ? "Premium" : "Go Premium" },
    { href: "/settings/profile", label: "Settings", section: "/settings" },
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] md:py-12">
      <aside className="flex min-w-0 flex-col gap-4 md:sticky md:top-20 md:max-h-[calc(100dvh-6rem)] md:self-start md:overflow-y-auto">
        <div className="hidden items-center gap-3 px-3 md:flex">
          <Avatar
            username={profile.username ?? ""}
            name={profile.display_name ?? profile.username ?? ""}
            hasAvatar={Boolean(profile.avatar_path)}
            version={profile.avatar_path?.split("/").pop()}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{profile.display_name ?? profile.username}</p>
            <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
        <AppNav items={items} />
        <form action={signOutAction} className="hidden md:block">
          <SubmitButton
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            pendingLabel="Signing out…"
          >
            Sign out
          </SubmitButton>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
