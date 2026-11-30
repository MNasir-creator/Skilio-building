import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/server/auth";
import { unreadNotificationCount } from "@/server/portfolio";

/** Reads the session, so it streams in behind a Suspense boundary. */
export async function HeaderAccount() {
  const user = await getSessionUser();
  if (user) {
    const unread = await unreadNotificationCount();
    return (
      <div className="flex items-center gap-1">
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
