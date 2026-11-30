import { Meter } from "@/components/game/meter";
import { levelProgress, type LevelSettings } from "@/lib/game";
import type { SkillStat } from "@/server/game";

export function SkillLevels({
  skills,
  settings,
}: {
  skills: SkillStat[];
  settings: LevelSettings;
}) {
  return (
    <section
      aria-labelledby="skills-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="skills-title" className="font-semibold">
          Skill levels
        </h2>
        <p className="text-sm text-muted-foreground">
          Each lesson, quiz and problem adds its XP to one main skill.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {skills.map((s) => {
          const p = levelProgress(s.xp, settings);
          return (
            <li key={s.slug} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{s.name}</span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  Level {p.level} · {s.xp} XP
                </span>
              </div>
              <Meter
                value={p.points - p.levelStart}
                max={p.nextLevelAt - p.levelStart}
                label={`${s.name} progress to level ${p.level + 1}`}
                valueText={`${p.nextLevelAt - p.points} points to ${s.name} level ${p.level + 1}`}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
