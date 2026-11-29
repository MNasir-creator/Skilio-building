import "server-only";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/server/supabase/server";

const configured = () => readPublicEnv().ok;

/**
 * Learner-facing content reads. These use the caller's own Supabase session
 * (or anonymous), so Row Level Security hides drafts and other users' progress.
 * Answer keys are not selected here and cannot be: no browser role can read them.
 */

export interface QuizOption {
  id: string;
  text: string;
}
export interface QuizQuestion {
  id: string;
  position: number;
  prompt: string;
  kind: "single" | "multiple";
  options: QuizOption[];
}
export interface LessonListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  estimated_minutes: number;
  position: number;
  is_sample: boolean;
}
export interface ModuleWithLessons {
  id: string;
  title: string;
  position: number;
  lessons: LessonListItem[];
}
export interface CourseWithModules {
  id: string;
  slug: string;
  title: string;
  summary: string;
  is_sample: boolean;
  modules: ModuleWithLessons[];
}
export interface PathSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  is_sample: boolean;
  lessonIds: string[];
}

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

export async function listPublishedPaths(): Promise<PathSummary[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("learning_paths")
    .select("id, slug, title, summary, is_sample, position, courses(id, modules(id, lessons(id)))")
    .order("position");
  return (data ?? []).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    is_sample: p.is_sample,
    lessonIds: (p.courses ?? []).flatMap((c) =>
      (c.modules ?? []).flatMap((m) => (m.lessons ?? []).map((l) => l.id)),
    ),
  }));
}

export async function getPathTree(slug: string) {
  if (!configured()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: path } = await supabase
    .from("learning_paths")
    .select(
      "id, slug, title, summary, is_sample, courses(id, slug, title, summary, is_sample, position, modules(id, title, position, lessons(id, slug, title, summary, estimated_minutes, position, is_sample)))",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!path) return null;
  const courses: CourseWithModules[] = [...(path.courses ?? [])].sort(byPosition).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    is_sample: c.is_sample,
    modules: [...(c.modules ?? [])].sort(byPosition).map((m) => ({
      id: m.id,
      title: m.title,
      position: m.position,
      lessons: [...(m.lessons ?? [])].sort(byPosition),
    })),
  }));
  return {
    id: path.id,
    slug: path.slug,
    title: path.title,
    summary: path.summary,
    is_sample: path.is_sample,
    courses,
  };
}

export async function getLesson(slug: string) {
  if (!configured()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: lesson } = await supabase
    .from("lessons")
    .select(
      "id, slug, title, summary, body_md, estimated_minutes, is_sample, module_id, modules(id, title, course_id, courses(id, slug, title, path_id, learning_paths(id, slug, title)))",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!lesson) return null;

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, pass_percent, quiz_questions(id, position, prompt, kind, options)")
    .eq("lesson_id", lesson.id)
    .maybeSingle();

  const mod = lesson.modules as unknown as {
    id: string;
    title: string;
    courses: {
      id: string;
      slug: string;
      title: string;
      learning_paths: { id: string; slug: string; title: string };
    };
  };
  return {
    lesson,
    module: { id: mod.id, title: mod.title },
    course: { id: mod.courses.id, slug: mod.courses.slug, title: mod.courses.title },
    path: mod.courses.learning_paths,
    quiz: quiz
      ? {
          id: quiz.id,
          pass_percent: quiz.pass_percent,
          questions: [...((quiz.quiz_questions ?? []) as QuizQuestion[])].sort(byPosition),
        }
      : null,
  };
}

/** Lesson ids the signed-in user has completed (RLS: own rows only). */
export async function getCompletedLessonIds(): Promise<Set<string>> {
  if (!configured()) return new Set();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("lesson_completions").select("lesson_id");
  return new Set((data ?? []).map((r) => r.lesson_id));
}

export async function hasPassedQuiz(quizId: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("quiz_attempts")
    .select("id")
    .eq("quiz_id", quizId)
    .eq("passed", true)
    .limit(1);
  return (data ?? []).length > 0;
}

export function progressOf(lessonIds: string[], completed: Set<string>) {
  const total = lessonIds.length;
  const done = lessonIds.filter((id) => completed.has(id)).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((100 * done) / total) };
}
