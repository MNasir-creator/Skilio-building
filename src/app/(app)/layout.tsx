import { AppNav, type NavItem } from "@/components/app/app-nav";
import { CallProvider } from "@/components/calls/call-provider";
import { Avatar } from "@/components/community/avatar";
import { SubmitButton } from "@/components/forms/submit-button";
import { isAdmin, isJudge, isReviewer, requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";
import { getIceServers } from "@/server/hire-chat";
import { liveKitConfig } from "@/server/livekit";
import { getMyPremium } from "@/server/premium";
import { signOutAction } from "@/server/actions/auth";

// Signed-in pages depend on the session, so they render per request.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { user, profile } = await requireOnboardedUser();
  const [admin, reviewer, organizer, judge, premium] = await Promise.all([
    isAdmin(),
    isReviewer(),
    canCreateHackathons(),
    isJudge(),
    getMyPremium(),
  ]);
  const client = profile.account_type === "client";
  const items: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    // Admins see their tools near the top, where they stay in view.
    ...(admin
      ? ([
          { href: "/admin", label: "Users and roles", icon: "admin", exact: true },
          { href: "/admin/content", label: "Content", icon: "content" },
          { href: "/admin/game", label: "Game settings", icon: "leaderboard" },
          { href: "/admin/moderation", label: "Moderation", icon: "verified" },
          { href: "/admin/leads", label: "Leads (admin)", icon: "leads" },
          { href: "/admin/certificates", label: "Certificates (admin)", icon: "certificates" },
        ].map((item) => ({ ...item, group: "Admin" })) as NavItem[])
      : []),
    { href: "/leaderboard", label: "Leaderboard", icon: "leaderboard", group: "Progress" },
    { href: "/certificates", label: "Certificates", icon: "certificates", group: "Progress" },
    { href: "/projects", label: "Projects", icon: "projects", group: "Build" },
    { href: "/teams", label: "Teams", icon: "teams", group: "Build" },
    ...(reviewer
      ? [{ href: "/review", label: "Review", icon: "review", group: "Build" } as NavItem]
      : []),
    ...(organizer
      ? [{ href: "/organize", label: "Organise", icon: "organise", group: "Build" } as NavItem]
      : []),
    ...(judge
      ? [{ href: "/judge", label: "Judging", icon: "judging", group: "Build" } as NavItem]
      : []),
    { href: "/community", label: "Community", icon: "community", group: "People" },
    { href: "/messages", label: "Messages", icon: "messages", group: "People" },
    ...(client
      ? ([
          { href: "/hire", label: "Hire portal", icon: "hire", group: "People" },
          { href: "/talent", label: "Find talent", icon: "talent", group: "People" },
        ] as NavItem[])
      : ([{ href: "/get-hired", label: "Get hired", icon: "hire", group: "People" }] as NavItem[])),
    { href: "/requests", label: "Hire requests", icon: "requests", group: "People" },
    { href: "/leads", label: "Business leads", icon: "leads", group: "Account" },
    {
      href: "/premium",
      label: premium.isPremium ? "Premium" : "Go Premium",
      icon: "premium",
      group: "Account",
    },
    {
      href: "/settings/profile",
      label: "Settings",
      icon: "settings",
      section: "/settings",
      group: "Account",
    },
  ];

  return (
    <CallProvider
      meId={user.id}
      iceServers={getIceServers()}
      transport={liveKitConfig() ? "livekit" : "p2p"}
    >
      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] md:py-12">
        <aside className="flex min-w-0 flex-col gap-4 md:sticky md:top-24 md:max-h-[calc(100dvh-7rem)] md:self-start md:overflow-y-auto">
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
    </CallProvider>
  );
}
