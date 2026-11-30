import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { FormMessage } from "@/components/forms/form-message";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { LevelCard } from "@/components/game/level-card";
import { Medals, type MedalView } from "@/components/game/medals";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { getOwnEventMedals } from "@/server/hackathons";
import { RecentXp } from "@/components/game/recent-xp";
import { SkillLevels } from "@/components/game/skill-levels";
import { StreakCard } from "@/components/game/streak-card";
import { ProgressBar } from "@/components/learn/progress-bar";
import { levelProgress, localDate, streakState } from "@/lib/game";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import {
  getCompletedLessonIds,
  getPathTree,
  listPublishedPaths,
  progressOf,
  type PathSummary,
} from "@/server/content";
import {
  getGameSettings,
  getOwnMedals,
  getOwnSkills,
  getOwnStats,
  getRecentXp,
  levelSettings,
  settingValue,
} from "@/server/game";
import { signOutAction } from "@/server/actions/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { profile } = await requireOnboardedUser("/dashboard");
  const params = await searchParams;
  const name = profile.display_name ?? profile.username;
  const [paths, completed, admin, settings, stats, skills, medals, recent, eventMedals] =
    await Promise.all([
      listPublishedPaths(),
      getCompletedLessonIds(),
      isAdmin(),
      getGameSettings(),
      getOwnStats(),
      getOwnSkills(),
      getOwnMedals(),
      getRecentXp(),
      getOwnEventMedals(),
    ]);
  const levels = levelSettings(settings);
  const progress = levelProgress(stats.totalXp, levels);
  const today = localDate(new Date(), profile.timezone);
  const earned = new Set(medals.map((m) => m.medal));
  const medalViews: MedalView[] = [
    {
      medal: "bronze",
      earned: earned.has("bronze"),
      requirement: `Reach level ${settingValue(settings, "medal.bronze_level", 5)}.`,
    },
    {
      medal: "silver",
      earned: earned.has("silver"),
      requirement: `Level ${settingValue(settings, "medal.silver_level", 12)} and ${settingValue(settings, "medal.silver_projects", 1)} verified project. Projects open later.`,
    },
    {
      medal: "gold",
      earned: earned.has("gold"),
      requirement: `Level ${settingValue(settings, "medal.gold_level", 25)} and ${settingValue(settings, "medal.gold_projects", 3)} verified projects. Projects open later.`,
    },
  ];
  const next = await nextLesson(paths, completed);

  return (
    <>
      <div className="flex items-start gap-4">
        <Link
          href="/settings/profile"
          className="m-lift mt-1 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="sr-only">
            {profile.avatar_path ? "Change your picture" : "Add a picture"}
          </span>
          <Avatar
            username={profile.username ?? ""}
            name={name ?? ""}
            hasAvatar={Boolean(profile.avatar_path)}
            version={profile.avatar_path?.split("/").pop()}
            size="lg"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <PageHeader
            title={params.welcome ? `Welcome, ${name}` : `Hello, ${name}`}
            description={`Time zone: ${profile.timezone.replaceAll("_", " ")}`}
          />
        </div>
      </div>
      {params.password === "updated" ? (
        <div className="mb-6">
          <FormMessage state={{ status: "success", message: "Your password was changed." }} />
        </div>
      ) : null}

      {admin ? (
        <section
          aria-labelledby="admin-tools"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="admin-tools" className="font-semibold">
                Admin tools
              </h2>
              <p className="text-sm">You are an admin. Manage lessons, courses and staff roles.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/admin/content">Open content</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin">Users and roles</Link>
            </Button>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <LevelCard progress={progress} />
        <StreakCard
          state={streakState(stats, today)}
          freezes={stats.freezes}
          maxFreezes={settingValue(settings, "streak.max_freezes", 2)}
          longest={stats.longestStreak}
        />
        <div className="md:col-span-2 xl:col-span-1">
          <Medals medals={medalViews} />
        </div>
      </div>

      {eventMedals.length > 0 ? (
        <section aria-labelledby="event-medals" className="mt-6 flex flex-col gap-3">
          <h2 id="event-medals" className="text-lg font-semibold">
            Hackathon medals
          </h2>
          <ul className="flex flex-wrap gap-2">
            {eventMedals.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/hackathons/${m.slug}#results`}
                  className="m-lift inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <MedalBadge medal={m.medal} />
                  <span>{m.hackathon}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {next ? (
        <Link
          href={`/learn/lesson/${next.slug}`}
          className="group mt-4 flex items-center justify-between gap-4 rounded-xl border border-primary/30 bg-accent px-5 py-4 text-accent-foreground transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transform-none"
        >
          <span className="flex min-w-0 flex-col">
            <span className="text-xs font-medium tracking-wide uppercase opacity-80">
              Next lesson
            </span>
            <span className="truncate font-semibold">{next.title}</span>
          </span>
          <ArrowRight
            className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SkillLevels skills={skills} settings={levels} />
        <RecentXp entries={recent} />
      </div>

      <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Trophy className="size-4" aria-hidden="true" />
        <Link href="/leaderboard" className="m-link text-primary">
          See the leaderboard
        </Link>
        <span aria-hidden="true">·</span>
        <span>{completed.size} lessons completed</span>
      </p>

      <section aria-labelledby="your-paths" className="mt-10 flex flex-col gap-4">
        <h2 id="your-paths" className="text-xl font-semibold tracking-tight">
          Your learning paths
        </h2>
        {paths.length === 0 ? (
          <EmptyState
            title="No paths are published yet"
            description="New lessons appear here as soon as they are published."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {paths.map((p) => {
              const progress = progressOf(p.lessonIds, completed);
              return (
                <li
                  key={p.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <h3 className="font-semibold">{p.title}</h3>
                  <ProgressBar
                    done={progress.done}
                    total={progress.total}
                    label={`${p.title} progress`}
                  />
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <Link href={`/learn/${p.slug}`}>
                      {progress.done > 0 ? "Continue learning" : "Start learning"}
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <form action={signOutAction} className="mt-8 md:hidden">
        <Button type="submit" variant="ghost" className="w-full">
          Sign out
        </Button>
      </form>
    </>
  );
}

/** The first lesson not done yet, in the first path the learner has started (or the first path). */
async function nextLesson(paths: PathSummary[], completed: Set<string>) {
  const started = paths.find(
    (p) =>
      p.lessonIds.some((id) => completed.has(id)) && p.lessonIds.some((id) => !completed.has(id)),
  );
  const path = started ?? paths.find((p) => p.lessonIds.some((id) => !completed.has(id)));
  if (!path) return null;
  const tree = await getPathTree(path.slug);
  const lessons = tree?.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)) ?? [];
  return lessons.find((l) => !completed.has(l.id)) ?? null;
}
