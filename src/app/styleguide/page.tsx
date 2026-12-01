import type { Metadata } from "next";
import { LevelCard } from "@/components/game/level-card";
import { Medals } from "@/components/game/medals";
import { RecentXp } from "@/components/game/recent-xp";
import { SkillLevels } from "@/components/game/skill-levels";
import { StreakCard } from "@/components/game/streak-card";
import { EmptyState } from "@/components/states/empty-state";
import { DEFAULT_LEVEL_SETTINGS, addDays, levelProgress, streakWeek } from "@/lib/game";
import { ErrorState } from "@/components/states/error-state";
import { LoadingState } from "@/components/states/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "UI states" };

/** Internal reference page for the shared UI building blocks. */
export default function StyleguidePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">UI states</h1>
        <p className="text-muted-foreground">
          Internal reference for buttons, badges and the loading, empty and error patterns.
        </p>
      </header>

      <section aria-labelledby="buttons" className="flex flex-col gap-4">
        <h2 id="buttons" className="text-lg font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section aria-labelledby="badges" className="flex flex-col gap-4">
        <h2 id="badges" className="text-lg font-semibold">
          Badges
        </h2>
        <div className="flex flex-wrap gap-3">
          <Badge>Python</Badge>
          <Badge variant="secondary">Medium</Badge>
          <Badge variant="outline">Draft</Badge>
          <Badge variant="sample">Sample data</Badge>
        </div>
      </section>

      <section aria-labelledby="states" className="flex flex-col gap-4">
        <h2 id="states" className="text-lg font-semibold">
          States
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Loading</CardTitle>
              <CardDescription>Skeletons with a screen-reader label.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoadingState label="Loading example" />
            </CardContent>
          </Card>
          <EmptyState
            title="No problems solved yet"
            description="Solve your first problem to see it here."
            action={<Button size="sm">Browse problems</Button>}
          />
          <ErrorState
            action={
              <Button size="sm" variant="outline">
                Try again
              </Button>
            }
          />
        </div>
      </section>
      <section aria-labelledby="progress-widgets" className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h2 id="progress-widgets" className="text-lg font-semibold">
            Progress widgets
          </h2>
          <Badge variant="sample">Sample</Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <LevelCard progress={levelProgress(1240)} />
          <StreakCard
            state={{ kind: "frozen", streak: 9, freezesNeeded: 1 }}
            freezes={1}
            maxFreezes={2}
            longest={14}
            week={streakWeek(
              { currentStreak: 9, lastCountedLocalDate: "2026-06-13" },
              "2026-06-15",
              { kind: "frozen", streak: 9, freezesNeeded: 1 },
            )}
            activity={Array.from({ length: 35 }, (_, i) => ({
              date: addDays("2026-06-15", i - 34),
              xp: [0, 30, 10, 0, 60, 20, 0][i % 7]! * (i > 20 ? 1 : 0.5),
            }))}
          />
          <div className="md:col-span-2 xl:col-span-1">
            <Medals
              medals={[
                { medal: "bronze", earned: true, requirement: "Reach level 5." },
                {
                  medal: "silver",
                  earned: false,
                  requirement: "Level 12 and 1 verified project. Projects open later.",
                },
                {
                  medal: "gold",
                  earned: false,
                  requirement: "Level 25 and 3 verified projects. Projects open later.",
                },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <SkillLevels
            settings={DEFAULT_LEVEL_SETTINGS}
            skills={[
              { slug: "python", name: "Python", xp: 860, level: 0 },
              { slug: "numpy", name: "NumPy", xp: 240, level: 0 },
              { slug: "pandas", name: "Pandas", xp: 140, level: 0 },
              { slug: "cpp", name: "C++", xp: 0, level: 0 },
            ]}
          />
          <RecentXp
            entries={[
              { id: 3, amount: 60, source_type: "problem", created_at: "2026-11-29T09:00:00Z" },
              {
                id: 2,
                amount: 20,
                source_type: "streak_bonus",
                created_at: "2026-11-28T09:00:00Z",
              },
              { id: 1, amount: 20, source_type: "quiz", created_at: "2026-11-28T08:00:00Z" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
