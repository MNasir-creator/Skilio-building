import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import { ReadingProgress } from "@/components/courses/reading-progress";
import { CompleteLesson } from "@/components/learn/complete-lesson";
import { QuizForm } from "@/components/learn/quiz-form";
import { TutorPanel } from "@/components/premium/tutor-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getMyPremium } from "@/server/premium";
import { getCompletedLessonIds, getLesson, getPathTree, hasPassedQuiz } from "@/server/content";

export async function generateMetadata({
  params,
}: PageProps<"/learn/lesson/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getLesson(slug);
  return { title: data?.lesson.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/lesson/[slug]">) {
  const { slug } = await params;
  const [data, user] = await Promise.all([getLesson(slug), getSessionUser()]);
  if (!data) notFound();
  const { lesson, course, path, quiz } = data;

  const [tree, completed, profile, passed] = await Promise.all([
    getPathTree(path.slug),
    user ? getCompletedLessonIds() : Promise.resolve(new Set<string>()),
    user ? getOwnProfile() : Promise.resolve(null),
    user && quiz ? hasPassedQuiz(quiz.id) : Promise.resolve(false),
  ]);
  const premium = user ? await getMyPremium() : null;
  const ordered = tree?.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)) ?? [];
  const index = ordered.findIndex((l) => l.id === lesson.id);
  const prev = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;
  const canLearn = Boolean(user && profile?.onboarded_at);
  const here = `/learn/lesson/${lesson.slug}`;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <ReadingProgress />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/learn" className="m-link hover:text-foreground">
          Learning paths
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/learn/${path.slug}`} className="m-link hover:text-foreground">
          {path.title}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{course.title}</span>
      </nav>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden="true" /> {lesson.estimated_minutes} min
          </span>
          {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          {completed.has(lesson.id) ? <Badge>Completed</Badge> : null}
        </div>
        <h1 className="text-4xl font-bold text-balance">{lesson.title}</h1>
        {lesson.summary ? <p className="text-lg text-muted-foreground">{lesson.summary}</p> : null}
      </header>

      <Markdown source={lesson.body_md} tryIt />

      {canLearn ? (
        <TutorPanel
          contextKind="lesson"
          contextId={lesson.id}
          premium={Boolean(premium?.isPremium)}
        />
      ) : null}

      {quiz && quiz.questions.length > 0 ? (
        <section
          aria-labelledby="quiz-title"
          className="flex flex-col gap-5 border-t border-border pt-10"
        >
          <h2 id="quiz-title" className="text-2xl font-semibold tracking-tight">
            Check your understanding
          </h2>
          {canLearn ? (
            <QuizForm
              quizId={quiz.id}
              lessonSlug={lesson.slug}
              passPercent={quiz.pass_percent}
              questions={quiz.questions}
              alreadyPassed={passed}
            />
          ) : (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <p>
                {user
                  ? "Finish setting up your account to take the quiz."
                  : "Sign in to take the quiz and save your progress."}
              </p>
              <Button asChild>
                <Link href={user ? "/onboarding" : `/sign-in?next=${encodeURIComponent(here)}`}>
                  {user ? "Finish setting up" : "Sign in to take the quiz"}
                </Link>
              </Button>
            </div>
          )}
        </section>
      ) : null}

      {canLearn ? (
        <section aria-label="Lesson progress" className="border-t border-border pt-8">
          <CompleteLesson
            lessonId={lesson.id}
            lessonSlug={lesson.slug}
            completed={completed.has(lesson.id)}
            nextHref={next ? `/learn/lesson/${next.slug}` : null}
            pathHref={`/learn/${path.slug}`}
          />
        </section>
      ) : null}

      <nav
        aria-label="Lesson navigation"
        className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
      >
        {prev ? (
          <Link
            href={`/learn/lesson/${prev.slug}`}
            className="m-link text-sm text-muted-foreground hover:text-foreground"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/lesson/${next.slug}`}
            className="m-link text-sm text-muted-foreground hover:text-foreground"
          >
            {next.title} →
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
