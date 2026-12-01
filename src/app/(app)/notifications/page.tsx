import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { MarkAllRead } from "@/components/portfolio/mark-all-read";
import { EmptyState } from "@/components/states/empty-state";
import { cn } from "@/lib/utils";
import { requireOnboardedUser } from "@/server/auth";
import { listNotifications } from "@/server/portfolio";

export const metadata: Metadata = { title: "Notifications" };

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function NotificationsPage() {
  await requireOnboardedUser("/notifications");
  const items = await listNotifications();
  const unread = items.filter((n) => !n.read_at).length;
  return (
    <>
      <PageHeader
        title="Notifications"
        description="Hire requests, answers, reviews and moderator decisions."
      />
      {unread ? (
        <div className="mb-4">
          <MarkAllRead count={unread} />
        </div>
      ) : null}
      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-5" aria-hidden="true" />}
          title="Nothing new"
          description="You will see updates here."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {items.map((n) => {
            const body = (
              <>
                <span className="flex items-center gap-2">
                  {!n.read_at ? (
                    <span
                      className="size-2 shrink-0 rounded-full bg-primary"
                      aria-label="Unread"
                      role="img"
                    />
                  ) : null}
                  <span className={cn("font-medium", n.read_at && "text-muted-foreground")}>
                    {n.title}
                  </span>
                </span>
                {n.body ? <span className="text-sm text-muted-foreground">{n.body}</span> : null}
                <time dateTime={n.created_at} className="text-xs text-muted-foreground">
                  {fmt.format(new Date(n.created_at))}
                </time>
              </>
            );
            return (
              <li key={n.id}>
                {n.link ? (
                  <Link
                    href={n.link}
                    className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="flex flex-col gap-1 px-5 py-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
