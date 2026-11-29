import { Sparkles } from "lucide-react";
import { Meter } from "@/components/game/meter";
import type { LevelProgress } from "@/lib/game";

const fmt = new Intl.NumberFormat("en");

export function LevelCard({ progress }: { progress: LevelProgress }) {
  const toGo = progress.nextLevelAt - progress.points;
  return (
    <section
      aria-labelledby="level-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="level-title" className="text-sm font-medium text-muted-foreground">
            Level
          </h2>
          <p className="text-4xl font-semibold tracking-tight tabular-nums">{progress.level}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <Meter
          value={progress.points - progress.levelStart}
          max={progress.nextLevelAt - progress.levelStart}
          label={`Progress to level ${progress.level + 1}`}
          valueText={`${fmt.format(toGo)} points to level ${progress.level + 1}`}
        />
        <p className="text-sm text-muted-foreground">
          {fmt.format(toGo)} {toGo === 1 ? "point" : "points"} to level {progress.level + 1}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
        <div>
          <dt className="text-muted-foreground">XP</dt>
          <dd className="font-mono text-base font-medium tabular-nums">
            {fmt.format(progress.xp)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Points</dt>
          <dd className="font-mono text-base font-medium tabular-nums">
            {fmt.format(progress.points)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
