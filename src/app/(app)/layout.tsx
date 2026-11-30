import { AppNav } from "@/components/app/app-nav";
import { SubmitButton } from "@/components/forms/submit-button";
import { isAdmin, isJudge, isReviewer, requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";
import { unreadNotificationCount } from "@/server/portfolio";
import { signOutAction } from "@/server/actions/auth";

// Signed-in pages depend on the session, so they render per request.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { profile } = await requireOnboardedUser();
  const [admin, reviewer, organizer, judge, unread] = await Promise.all([
    isAdmin(),
    isReviewer(),
    canCreateHackathons(),
    isJudge(),
    unreadNotificationCount(),
  ]);
  const items = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/projects", label: "Projects" },
    { href: "/teams", label: "Teams" },
    ...(reviewer ? [{ href: "/review", label: "Review" }] : []),
    ...(profile.account_type === "client"
      ? [
          { href: "/talent", label: "Find talent" },
          { href: "/requests", label: "Hire requests" },
          { href: "/settings/company", label: "Company" },
        ]
      : [
          { href: "/settings/portfolio", label: "Portfolio" },
          { href: "/requests", label: "Hire requests" },
        ]),
    { href: "/notifications", label: unread ? `Notifications (${unread})` : "Notifications" },
    ...(organizer ? [{ href: "/organize", label: "Organise" }] : []),
    ...(judge ? [{ href: "/judge", label: "Judging" }] : []),
    { href: "/settings/profile", label: "Profile" },
    { href: "/settings/privacy", label: "Privacy and time zone" },
    { href: "/learn", label: "Learning paths" },
    ...(admin
      ? [
          { href: "/admin", label: "Users and roles", exact: true },
          { href: "/admin/content", label: "Content" },
          { href: "/admin/game", label: "Game settings" },
          { href: "/admin/moderation", label: "Moderation" },
        ]
      : []),
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] md:py-12">
      <aside className="flex min-w-0 flex-col gap-4 md:sticky md:top-20 md:self-start">
        <div className="hidden px-3 md:block">
          <p className="truncate font-medium">{profile.display_name ?? profile.username}</p>
          <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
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
