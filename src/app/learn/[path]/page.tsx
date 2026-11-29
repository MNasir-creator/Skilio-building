import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { ProgressBar } from "@/components/learn/progress-bar";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, getPathTree, progressOf } from "@/server/content";

export async function generateMetadata({ params }: PageProps<"/learn/[path]">): Promise<Metadata> {
  const { path } = await params;
  const tree = await getPathTree(path);
  return { title: tree?.title ?? "Learning path" };
}

export default async function PathPage({ params }: PageProps<"/learn/[path]">) {
  const { path: slug } = await params;
  const [tree, user] = await Promise.all([getPathTree(slug), getSessionUser()]);
  if (!tree) notFound();
  const completed = user ? await getCompletedLessonIds() : new Set<string>();
  const allLessonIds = tree.courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => l.id)),
  );
  const overall = progressOf(allLessonIds, completed);
  const nextLesson = tree.courses
    .flatMap((c) => c.modules.flatMap((m) => m.lessons))
    .find((l) => !completed.has(l.id));

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <Link href="/learn" className="m-link hover:text-foreground">
          Learning paths
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{tree.title}</span>
      </nav>

      <header className="mb-10 grid gap-6 md:grid-cols-[1fr_20rem] md:items-end">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-semibold tracking-tight">{tree.title}</h1>
            {tree.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          </div>
          <p className="max-w-2xl text-lg text-muted-foreground">{tree.summary}</p>
        </div>
        {user ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
            <ProgressBar done={overall.done} total={overall.total} label="Path progress" />
            {nextLesson ? (
              <Link
                href={`/learn/lesson/${nextLesson.slug}`}
                className="m-link w-fit text-sm font-medium text-primary"
              >
                Next: {nextLesson.title}
              </Link>
            ) : overall.total > 0 ? (
              <p className="text-sm font-medium text-primary">Path complete. Well done.</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link
              href={`/sign-in?next=/learn/${tree.slug}`}
              className="m-link font-medium text-primary"
            >
              Sign in
            </Link>{" "}
            to save your progress.
          </p>
        )}
      </header>

      {tree.courses.length === 0 ? (
        <EmptyState title="No courses are published in this path yet" />
      ) : (
        <div className="flex flex-col gap-12">
          {tree.courses.map((course) => {
            const lessons = course.modules.flatMap((m) => m.lessons);
            const p = progressOf(
              lessons.map((l) => l.id),
              completed,
            );
            return (
              <section
                key={course.id}
                aria-labelledby={`course-${course.id}`}
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-1">
                  <h2 id={`course-${course.id}`} className="text-2xl font-semibold tracking-tight">
                    {course.title}
                  </h2>
                  <p className="text-muted-foreground">{course.summary}</p>
                  {user ? (
                    <p className="font-mono text-xs text-muted-foreground">
                      {p.done}/{p.total} complete
                    </p>
                  ) : null}
                </div>
                {lessons.length === 0 ? (
                  <EmptyState
                    title="No lessons are published in this course yet"
                    description="New lessons appear here as soon as they are published."
                  />
                ) : (
                  course.modules
                    .filter((m) => m.lessons.length > 0)
                    .map((m) => (
                      <div key={m.id} className="flex flex-col gap-2">
                        <h3 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
                          {m.title}
                        </h3>
                        <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                          {m.lessons.map((l) => {
                            const done = completed.has(l.id);
                            return (
                              <li key={l.id}>
                                <Link
                                  href={`/learn/lesson/${l.slug}`}
                                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                                >
                                  {done ? (
                                    <CheckCircle2
                                      role="img"
                                      className="size-5 shrink-0 text-primary"
                                      aria-label="Completed"
                                    />
                                  ) : (
                                    <Circle
                                      role="img"
                                      className="size-5 shrink-0 text-muted-foreground/50"
                                      aria-label="Not completed"
                                    />
                                  )}
                                  <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="font-medium">{l.title}</span>
                                    <span className="truncate text-sm text-muted-foreground">
                                      {l.summary}
                                    </span>
                                  </span>
                                  {l.is_sample ? (
                                    <Badge variant="sample" className="hidden sm:inline-flex">
                                      Sample
                                    </Badge>
                                  ) : null}
                                  <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                                    <Clock className="size-3.5" aria-hidden="true" />
                                    {l.estimated_minutes} min
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    ))
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
