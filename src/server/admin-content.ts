import "server-only";
import { requireAdmin } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Admin-only reads, including drafts and answer keys. Every function checks
 * the admin role itself, so it is safe even if called from the wrong page.
 */

type Status = "draft" | "published";
export interface AdminLesson {
  id: string;
  slug: string;
  title: string;
  status: Status;
  is_sample: boolean;
  position: number;
  updated_at: string;
}
export interface AdminModule {
  id: string;
  title: string;
  position: number;
  lessons: AdminLesson[];
}
export interface AdminCourse {
  id: string;
  slug: string;
  title: string;
  status: Status;
  is_sample: boolean;
  position: number;
  modules: AdminModule[];
}
export interface AdminPath {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: Status;
  is_sample: boolean;
  position: number;
  courses: AdminCourse[];
}

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

export async function getContentTree(): Promise<AdminPath[]> {
  await requireAdmin();
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("learning_paths")
    .select(
      "id, slug, title, summary, status, is_sample, position, courses(id, slug, title, status, is_sample, position, modules(id, title, position, lessons(id, slug, title, status, is_sample, position, updated_at)))",
    )
    .order("position");
  if (error) throw new Error("Could not load content");
  return (data as AdminPath[]).map((p) => ({
    ...p,
    courses: [...p.courses].sort(byPosition).map((c) => ({
      ...c,
      modules: [...c.modules]
        .sort(byPosition)
        .map((m) => ({ ...m, lessons: [...m.lessons].sort(byPosition) })),
    })),
  }));
}

export interface AdminQuestion {
  id: string;
  position: number;
  prompt: string;
  kind: "single" | "multiple";
  options: { id: string; text: string }[];
  correct_option_ids: string[];
  explanation: string;
}

export async function getLessonForEdit(id: string) {
  await requireAdmin();
  const admin = createSupabaseAdminClient();
  const { data: lesson } = await admin
    .from("lessons")
    .select(
      "id, slug, title, summary, body_md, estimated_minutes, status, is_sample, published_at, updated_at, module_id, modules(title, courses(title, status, slug, learning_paths(title, status, slug)))",
    )
    .eq("id", id)
    .maybeSingle();
  if (!lesson) return null;

  const { data: quiz } = await admin
    .from("quizzes")
    .select(
      "id, pass_percent, quiz_questions(id, position, prompt, kind, options, quiz_answer_keys(correct_option_ids, explanation))",
    )
    .eq("lesson_id", id)
    .maybeSingle();

  type RawQ = Omit<AdminQuestion, "correct_option_ids" | "explanation"> & {
    quiz_answer_keys: AnswerKey | AnswerKey[] | null;
  };
  type AnswerKey = { correct_option_ids: string[]; explanation: string };
  const keyOf = (k: RawQ["quiz_answer_keys"]) => (Array.isArray(k) ? k[0] : k) ?? null;
  const questions: AdminQuestion[] = ((quiz?.quiz_questions ?? []) as RawQ[])
    .map((q) => ({
      id: q.id,
      position: q.position,
      prompt: q.prompt,
      kind: q.kind,
      options: q.options,
      correct_option_ids: keyOf(q.quiz_answer_keys)?.correct_option_ids ?? [],
      explanation: keyOf(q.quiz_answer_keys)?.explanation ?? "",
    }))
    .sort(byPosition);

  const m = lesson.modules as unknown as {
    title: string;
    courses: {
      title: string;
      status: Status;
      slug: string;
      learning_paths: { title: string; status: Status; slug: string };
    };
  };
  return {
    lesson,
    moduleTitle: m.title,
    course: { title: m.courses.title, status: m.courses.status, slug: m.courses.slug },
    path: m.courses.learning_paths,
    quiz: quiz ? { id: quiz.id, pass_percent: quiz.pass_percent, questions } : null,
  };
}
