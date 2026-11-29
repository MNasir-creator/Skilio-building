import { Flame, Snowflake } from "lucide-react";
import type { StreakState } from "@/lib/game";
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

export function StreakCard({
  state,
  freezes,
  maxFreezes,
  longest,
}: {
  state: StreakState;
  freezes: number;
  maxFreezes: number;
  longest: number;
}) {
  const days =
    state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen"
      ? state.streak
      : 0;
  const alive = days > 0;
  return (
    <section
      aria-labelledby="streak-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="streak-title" className="text-sm font-medium text-muted-foreground">
            Streak
          </h2>
          <p className="text-4xl font-semibold tracking-tight tabular-nums">
            {days}{" "}
            <span className="text-base font-normal text-muted-foreground">
              {days === 1 ? "day" : "days"}
            </span>
          </p>
        </div>
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-full",
            alive ? "bg-warning/15 text-warning-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          <Flame className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{message(state)}</p>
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
          <dd className="font-mono text-base font-medium tabular-nums">{longest} days</dd>
        </div>
      </dl>
    </section>
  );
}
