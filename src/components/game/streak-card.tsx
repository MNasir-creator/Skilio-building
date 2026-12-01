import { Check, Flame, Snowflake } from "lucide-react";
import type { StreakDay, StreakState } from "@/lib/game";
import { cn } from "@/lib/utils";

function message(state: StreakState): string {
  switch (state.kind) {
    case "none":
      return "Pass a quiz or solve a new problem to start a streak.";
    case "done-today":
      return "Today counts. Come back tomorrow to keep it going.";
    case "keep-going":
      return "Pass a new quiz or solve a new problem today to keep it going.";
    case "frozen":
      return state.freezesNeeded === 1
        ? "You missed a day. A freeze will cover it when you next pass something."
        : `You missed ${state.freezesNeeded} days. Freezes will cover them when you next pass something.`;
    case "broken":
      return "Your streak ended. Pass a new quiz or problem to start again.";
  }
}

const dayFormat = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const longDate = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

/** Four shades of green for the activity map: none, a little, more, a lot. */
function shade(xp: number, max: number) {
  if (xp <= 0) return "bg-muted border border-border";
  const k = xp / Math.max(1, max);
  if (k > 0.66) return "bg-primary";
  if (k > 0.33) return "bg-leaf";
  return "bg-lime/70";
}

export function StreakCard({
  state,
  freezes,
  maxFreezes,
  longest,
  week,
  activity,
}: {
  state: StreakState;
  freezes: number;
  maxFreezes: number;
  longest: number;
  /** The last seven days, oldest first. */
  week?: StreakDay[];
  /** XP per day, oldest first, ending today (a multiple of 7 reads best). */
  activity?: { date: string; xp: number }[];
}) {
  const days =
    state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen"
      ? state.streak
      : 0;
  const alive = days > 0;
  const activeDays = activity?.filter((d) => d.xp > 0).length ?? 0;
  const max = Math.max(0, ...(activity ?? []).map((d) => d.xp));
  return (
    <section
      aria-labelledby="streak-title"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="streak-title" className="text-sm font-medium text-muted-foreground">
            Streak
          </h2>
          <p className="font-display text-5xl font-bold tabular-nums">
            {days}{" "}
            <span className="font-sans text-base font-normal text-muted-foreground">
              {days === 1 ? "day" : "days"}
            </span>
          </p>
        </div>
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-full",
            alive ? "bg-secondary" : "bg-muted text-muted-foreground",
          )}
        >
          <Flame className={cn("size-6", alive && "fill-leaf/30 text-leaf")} aria-hidden="true" />
        </span>
      </div>

      {week ? (
        <ol aria-label="The last seven days" className="grid grid-cols-7 gap-1.5">
          {week.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full",
                  d.done
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-dashed border-input",
                  d.isToday && !d.done && "border-primary",
                )}
              >
                {d.done ? <Check aria-hidden="true" className="size-4" /> : null}
                <span className="sr-only">
                  {longDate(d.date)}
                  {d.isToday ? " (today)" : ""}: {d.done ? "in your streak" : "not counted"}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "text-xs",
                  d.isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {d.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <p className="text-sm text-muted-foreground">{message(state)}</p>

      {activity && activity.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Activity, last {activity.length} days:{" "}
            <span className="font-normal text-muted-foreground">
              {activeDays} active {activeDays === 1 ? "day" : "days"}
            </span>
          </p>
          <ol
            aria-label="XP earned each day"
            className="grid grid-flow-col grid-rows-7 justify-start gap-1"
          >
            {activity.map((d) => (
              <li
                key={d.date}
                title={`${longDate(d.date)}: ${d.xp} XP`}
                className={cn("size-3.5 rounded-[4px]", shade(d.xp, max))}
              >
                <span className="sr-only">
                  {longDate(d.date)}: {d.xp} XP
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Freezes</dt>
          <dd className="flex items-center gap-1 pt-1">
            <span className="sr-only">
              {freezes} of {maxFreezes}
            </span>
            {Array.from({ length: maxFreezes }, (_, i) => (
              <Snowflake
                key={i}
                aria-hidden="true"
                className={cn("size-4", i < freezes ? "text-primary" : "text-muted-foreground/40")}
              />
            ))}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Longest</dt>
          <dd className="font-display text-xl font-bold tabular-nums">{longest} days</dd>
        </div>
      </dl>
    </section>
  );
}
