import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import { CourseSidebar } from "@/components/courses/course-sidebar";
import { CourseTabs } from "@/components/courses/course-tabs";
import { PrevNext } from "@/components/courses/prev-next";
import { CompleteLesson } from "@/components/learn/complete-lesson";
import { QuizForm } from "@/components/learn/quiz-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { findTutorialCourse } from "@/config/courses";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, getLesson, hasPassedQuiz } from "@/server/content";
import { getTutorial } from "@/server/tutorials";

export async function generateMetadata({
  params,
}: PageProps<"/courses/[course]/[lesson]">): Promise<Metadata> {
  const { course, lesson } = await params;
  const data = await getLesson(lesson);
  const meta = findTutorialCourse(course);
  return { title: data ? `${data.lesson.title}${meta ? ` · ${meta.short}` : ""}` : "Course" };
}

export default async function CoursePage({ params }: PageProps<"/courses/[course]/[lesson]">) {
  const { course, lesson: lessonSlug } = await params;
  const [tutorial, data, user] = await Promise.all([
    getTutorial(course),
    getLesson(lessonSlug),
    getSessionUser(),
  ]);
  // The page must exist, be published, and belong to this course.
  if (!tutorial || !data || data.course.slug !== tutorial.slug) notFound();
  const { lesson, quiz } = data;

  const [completed, profile, passed] = await Promise.all([
    user ? getCompletedLessonIds() : Promise.resolve(new Set<string>()),
    user ? getOwnProfile() : Promise.resolve(null),
    user && quiz ? hasPassedQuiz(quiz.id) : Promise.resolve(false),
  ]);
  const index = tutorial.pages.findIndex((p) => p.id === lesson.id);
  const prev = index > 0 ? tutorial.pages[index - 1]! : null;
  const next = index >= 0 && index < tutorial.pages.length - 1 ? tutorial.pages[index + 1]! : null;
  const canLearn = Boolean(user && profile?.onboarded_at);
  const here = `/courses/${tutorial.slug}/${lesson.slug}`;
  const accent = findTutorialCourse(tutorial.slug)?.accent ?? "teal";
  const done = completed.has(lesson.id);
  const doneCount = tutorial.pages.filter((p) => completed.has(p.id)).length;

  return (
    <div className={`accent-${accent}`}>
      <CourseTabs active={tutorial.slug} />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-10">
        <aside className="min-w-0">
          <CourseSidebar tutorial={tutorial} activeSlug={lesson.slug} completed={completed} />
        </aside>

        <article className="flex min-w-0 flex-col gap-8">
          <PrevNext courseSlug={tutorial.slug} prev={prev} next={next} />

          <header className="flex flex-col gap-3 border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium">{tutorial.title}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-xs">
                Page {index + 1} of {tutorial.pages.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" /> {lesson.estimated_minutes} min
              </span>
              {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
              {done ? <Badge>Completed</Badge> : null}
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance">{lesson.title}</h1>
            {lesson.summary ? (
              <p className="text-lg text-muted-foreground">{lesson.summary}</p>
            ) : null}
            {user ? (
              <p className="font-mono text-xs text-muted-foreground">
                {doneCount}/{tutorial.pages.length} pages completed in this course
              </p>
            ) : null}
          </header>

          <Markdown source={lesson.body_md} className="max-w-[72ch]" />

          {quiz && quiz.questions.length > 0 ? (
            <section
              aria-labelledby="exercise-title"
              className="flex max-w-[72ch] flex-col gap-5 rounded-xl border border-border bg-muted/40 p-5 sm:p-6"
            >
              <h2 id="exercise-title" className="text-2xl font-semibold tracking-tight">
                Test yourself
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
                <div className="flex flex-col items-start gap-3">
                  <p>
                    {user
                      ? "Finish setting up your account to answer the questions."
                      : "Sign in to answer the questions and save your progress."}
                  </p>
                  <Button asChild>
                    <Link href={user ? "/onboarding" : `/sign-in?next=${encodeURIComponent(here)}`}>
                      {user ? "Finish setting up" : "Sign in to test yourself"}
                    </Link>
                  </Button>
                </div>
              )}
            </section>
          ) : null}

          {canLearn ? (
            <div className="max-w-[72ch]">
              <CompleteLesson
                lessonId={lesson.id}
                lessonSlug={lesson.slug}
                completed={done}
                nextHref={next ? `/courses/${tutorial.slug}/${next.slug}` : null}
                pathHref={`/courses/${tutorial.slug}`}
              />
            </div>
          ) : null}

          <div className="border-t border-border pt-6">
            <PrevNext courseSlug={tutorial.slug} prev={prev} next={next} />
          </div>
        </article>
      </div>
    </div>
  );
}
