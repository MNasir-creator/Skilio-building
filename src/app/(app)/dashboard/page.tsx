import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Flame, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/learn/progress-bar";
import { requireOnboardedUser } from "@/server/auth";
import { getCompletedLessonIds, listPublishedPaths, progressOf } from "@/server/content";
import { signOutAction } from "@/server/actions/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { profile } = await requireOnboardedUser("/dashboard");
  const params = await searchParams;
  const name = profile.display_name ?? profile.username;
  const [paths, completed] = await Promise.all([listPublishedPaths(), getCompletedLessonIds()]);
  const lessonsDone = completed.size;

  return (
    <>
      <PageHeader
        title={params.welcome ? `Welcome, ${name}` : `Hello, ${name}`}
        description={`Time zone: ${profile.timezone.replaceAll("_", " ")}`}
      />
      {params.password === "updated" ? (
        <div className="mb-6">
          <FormMessage state={{ status: "success", message: "Your password was changed." }} />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { Icon: Trophy, title: "Level", text: "Starts with your first lesson." },
          { Icon: Flame, title: "Streak", text: "Pass a quiz or solve a problem each day." },
          {
            Icon: BookOpen,
            title: "Lessons",
            text: lessonsDone === 0 ? "None completed yet." : `${lessonsDone} completed.`,
          },
        ].map(({ Icon, title, text }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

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
