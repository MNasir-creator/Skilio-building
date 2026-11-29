import type { Metadata } from "next";
import Link from "next/link";
import { EyeOff, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireOnboardedUser } from "@/server/auth";
import { getLeaderboard, isOnLeaderboard } from "@/server/game";

export const metadata: Metadata = { title: "Leaderboard" };

const fmt = new Intl.NumberFormat("en");
const periods = [
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
] as const;

export default async function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
  await requireOnboardedUser("/leaderboard");
  const params = await searchParams;
  const period = params.period === "all" ? "all" : "week";
  const [rows, visible] = await Promise.all([getLeaderboard(period), isOnLeaderboard()]);

  return (
    <>
      <PageHeader
        title="Leaderboard"
        description="Only learners who choose to appear are listed. The weekly board starts again every Monday at 00:00 UTC."
      />

      {!visible ? (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <EyeOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div>
              <p className="font-medium">You are hidden from the leaderboard</p>
              <p className="text-sm text-muted-foreground">
                Your XP still counts. Turn on “Show me on the leaderboard” to appear here.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline" className="w-fit">
            <Link href="/settings/privacy">Change privacy settings</Link>
          </Button>
        </div>
      ) : null}

      <nav
        aria-label="Leaderboard period"
        className="mb-4 flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
      >
        {periods.map((p) => (
          <Link
            key={p.id}
            href={`/leaderboard?period=${p.id}`}
            aria-current={period === p.id ? "page" : undefined}
            className={cn(
              "flex min-h-9 items-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              period === p.id
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {p.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Trophy className="size-5" aria-hidden="true" />}
          title={
            period === "week"
              ? "Nobody has earned XP this week yet"
              : "Nobody is on the leaderboard yet"
          }
          description="Learners appear here once they earn XP and choose to be shown."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <caption className="sr-only">
              {period === "week" ? "XP earned this week" : "XP earned in total"}
            </caption>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="w-16 px-4 py-3 font-medium">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Learner
                </th>
                <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                  Level
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  XP
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.username} className={cn(r.is_me && "bg-accent/60")}>
                  <td className="px-4 py-3 font-mono tabular-nums">{r.rank}</td>
                  <td className="px-4 py-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {r.display_name ?? r.username}
                        {r.is_me ? <span className="ml-2 text-xs text-primary">You</span> : null}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">@{r.username}</span>
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 tabular-nums sm:table-cell">{r.level}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium tabular-nums">
                    {fmt.format(r.xp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
