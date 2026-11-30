import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LessonEditor } from "@/components/admin/lesson-editor";
import { PassPercentForm, QuestionEditor } from "@/components/admin/question-editor";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusToggle } from "@/components/admin/status-toggle";
import { Badge } from "@/components/ui/badge";
import { getLessonForEdit } from "@/server/admin-content";

export const metadata: Metadata = { title: "Edit lesson" };

export default async function EditLessonPage({ params }: PageProps<"/admin/content/lessons/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getLessonForEdit(id);
  if (!data) notFound();
  const { lesson, quiz, course, path, moduleTitle } = data;
  const parentsDraft = course.status !== "published" || path.status !== "published";

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/admin/content" className="m-link hover:text-foreground">
            Content
          </Link>
          <span aria-hidden="true"> / </span>
          {path.title} / {course.title} / {moduleTitle}
        </nav>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight break-words">{lesson.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={lesson.status} />
              {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
              {lesson.status === "published" ? (
                <Link href={`/learn/lesson/${lesson.slug}`} className="m-link text-sm text-primary">
                  View as a learner
                </Link>
              ) : null}
            </div>
          </div>
          <StatusToggle kind="lesson" id={lesson.id} status={lesson.status} label={lesson.title} />
        </div>
        {parentsDraft ? (
          <p className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
            The course or path is still a draft, so learners will not see this lesson even when it
            is published.
          </p>
        ) : null}
      </div>

      <section aria-labelledby="lesson-content" className="flex flex-col gap-4">
        <h2 id="lesson-content" className="text-xl font-semibold tracking-tight">
          Lesson
        </h2>
        <LessonEditor lesson={lesson} />
      </section>

      <section
        aria-labelledby="lesson-quiz"
        className="flex flex-col gap-4 border-t border-border pt-8"
      >
        <div className="flex flex-col gap-1">
          <h2 id="lesson-quiz" className="text-xl font-semibold tracking-tight">
            Quiz
          </h2>
          <p className="text-sm text-muted-foreground">
            Graded on the server. Learners never receive the correct answers before they submit, and
            see them only after passing.
          </p>
        </div>
        {quiz ? <PassPercentForm lessonId={lesson.id} passPercent={quiz.pass_percent} /> : null}
        {quiz?.questions.map((q, i) => (
          <QuestionEditor key={q.id} lessonId={lesson.id} question={q} number={i + 1} />
        ))}
        <QuestionEditor lessonId={lesson.id} />
      </section>
    </div>
  );
}
