import Link from "next/link";
import { Bell, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localDate, streakState } from "@/lib/game";
import { cn } from "@/lib/utils";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getOwnStats } from "@/server/game";
import { unreadNotificationCount } from "@/server/portfolio";

/** Streak and level at a glance. Never breaks the header: on any error it is left out. */
async function readProgress(): Promise<{ days: number; level: number } | null> {
  try {
    const [profile, stats] = await Promise.all([getOwnProfile(), getOwnStats()]);
    if (!profile?.timezone) return null;
    const state = streakState(stats, localDate(new Date(), profile.timezone));
    const days =
      state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen"
        ? state.streak
        : 0;
    return { days, level: stats.level };
  } catch {
    return null;
  }
}

async function ProgressChip() {
  const progress = await readProgress();
  if (!progress) return null;
  const { days, level } = progress;
  const label = `${days}-day streak, level ${level}`;
  return (
    <Link
      href="/dashboard"
      title={label}
      className="hidden h-9 items-center gap-2 rounded-full border border-border bg-muted px-3 text-sm font-semibold tabular-nums transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
    >
      <span className="flex items-center gap-1">
        <span className="sr-only">Streak</span>
        <Flame
          aria-hidden="true"
          className={cn("size-4", days > 0 ? "fill-leaf/30 text-leaf" : "text-muted-foreground")}
        />
        {days}
        <span className="sr-only">{days === 1 ? " day," : " days,"}</span>
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-border" />
      <span>Lv {level}</span>
    </Link>
  );
}

/** Reads the session, so it streams in behind a Suspense boundary. */
export async function HeaderAccount() {
  const user = await getSessionUser();
  if (user) {
    const unread = await unreadNotificationCount();
    return (
      <div className="flex items-center gap-1">
        <ProgressChip />
        <Link
          href="/notifications"
          className="relative inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-9"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-4" aria-hidden="true" />
          {unread ? (
            <span className="absolute top-1 right-1 min-w-4 rounded-full bg-primary px-1 text-center text-[0.625rem] leading-4 font-semibold text-primary-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
        <Button asChild size="sm">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Button asChild size="sm" variant="ghost" className="min-h-11 sm:min-h-8">
        <Link href="/sign-in">Sign in</Link>
      </Button>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/sign-up">Create account</Link>
      </Button>
    </div>
  );
}
