import { EmptyState } from "@/components/states/empty-state";
import type { LedgerEntry } from "@/server/game";

const labels: Record<LedgerEntry["source_type"], string> = {
  lesson: "Lesson completed",
  quiz: "Quiz passed",
  problem: "Problem solved",
  streak_bonus: "Streak bonus",
  guided_project: "Guided project",
  real_project: "Real-world project",
};
const when = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function RecentXp({ entries }: { entries: LedgerEntry[] }) {
  return (
    <section
      aria-labelledby="recent-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
    >
      <h2 id="recent-title" className="font-semibold">
        Recent XP
      </h2>
      {entries.length === 0 ? (
        <EmptyState
          title="No XP yet"
          description="Complete a lesson, pass a quiz or solve a problem to earn your first XP."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>{labels[e.source_type]}</span>
              <span className="flex items-center gap-3">
                <time dateTime={e.created_at} className="text-xs text-muted-foreground">
                  {when.format(new Date(e.created_at))}
                </time>
                <span className="font-mono font-medium text-primary tabular-nums">+{e.amount}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
