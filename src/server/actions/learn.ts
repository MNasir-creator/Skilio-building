"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { OPTION_IDS, quizAnswersSchema } from "@/lib/validation/content";
import { requireOnboardedUser } from "@/server/auth";
import { consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { xpFeedback } from "@/server/xp-feedback";

export interface QuizResult {
  status: "idle" | "graded" | "error";
  message?: string;
  passed?: boolean;
  scorePercent?: number;
  passPercent?: number;
  /** XP earned by this attempt (first pass only). */
  xpAwarded?: number;
  correctCount?: number;
  totalCount?: number;
  /** Per question. Correct options and explanations only when passed. */
  results?: {
    questionId: string;
    correct: boolean;
    correctOptionIds?: string[];
    explanation?: string;
  }[];
}

const gradedSchema = z.object({
  passed: z.boolean(),
  score_percent: z.number(),
  pass_percent: z.number(),
  correct_count: z.number(),
  total_count: z.number(),
  results: z.array(
    z.object({
      question_id: z.string(),
      correct: z.boolean(),
      correct_option_ids: z.array(z.string()).optional(),
      explanation: z.string().optional(),
    }),
  ),
});

/** Reads checked options from the form: fields named q:<questionId>. */
function answersFromForm(formData: FormData) {
  const answers: Record<string, string[]> = {};
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("q:") || typeof value !== "string") continue;
    const questionId = key.slice(2);
    if (!(OPTION_IDS as readonly string[]).includes(value)) continue;
    (answers[questionId] ??= []).push(value);
  }
  return answers;
}

export async function submitQuizAction(_prev: QuizResult, formData: FormData): Promise<QuizResult> {
  const quizId = formData.get("quizId");
  const lessonSlug = formData.get("lessonSlug");
  const { user } = await requireOnboardedUser(
    typeof lessonSlug === "string" ? `/learn/lesson/${lessonSlug}` : "/learn",
  );
  if (typeof quizId !== "string" || !z.uuid().safeParse(quizId).success) {
    return { status: "error", message: "This quiz could not be found." };
  }
  const answers = quizAnswersSchema.safeParse(answersFromForm(formData));
  if (!answers.success) return { status: "error", message: "Your answers could not be read." };

  if (!(await consumeRateLimit(`quiz:${user.id}`, 30, 600))) {
    return {
      status: "error",
      message: "Too many attempts. Take a short break and try again in a few minutes.",
    };
  }

  // Grading happens inside the database, where the answer keys are.
  const admin = createSupabaseAdminClient();
  const xp = await xpFeedback(`quiz:${quizId}:${user.id}`);
  const { data, error } = await admin.rpc("submit_quiz_attempt", {
    p_user: user.id,
    p_quiz: quizId,
    p_answers: answers.data,
  });
  if (error) return { status: "error", message: "This quiz is not available right now." };

  const graded = gradedSchema.safeParse(data);
  if (!graded.success) return { status: "error", message: "The quiz could not be graded." };
  const g = graded.data;
  const xpAwarded = g.passed ? await xp.after() : null;
  if (typeof lessonSlug === "string") revalidatePath(`/learn/lesson/${lessonSlug}`);
  revalidatePath("/dashboard");
  return {
    status: "graded",
    ...(xpAwarded ? { xpAwarded } : {}),
    passed: g.passed,
    scorePercent: g.score_percent,
    passPercent: g.pass_percent,
    correctCount: g.correct_count,
    totalCount: g.total_count,
    results: g.results.map((r) => ({
      questionId: r.question_id,
      correct: r.correct,
      ...(g.passed ? { correctOptionIds: r.correct_option_ids, explanation: r.explanation } : {}),
    })),
  };
}

export interface CompleteState {
  status: "idle" | "done" | "error";
  message?: string;
}

export async function completeLessonAction(
  _prev: CompleteState,
  formData: FormData,
): Promise<CompleteState> {
  const lessonId = formData.get("lessonId");
  const lessonSlug = formData.get("lessonSlug");
  const { user } = await requireOnboardedUser("/learn");
  if (typeof lessonId !== "string" || !z.uuid().safeParse(lessonId).success) {
    return { status: "error", message: "This lesson could not be found." };
  }
  if (!(await consumeRateLimit(`complete:${user.id}`, 60, 600))) {
    return { status: "error", message: "Too many requests. Please wait a moment." };
  }
  const admin = createSupabaseAdminClient();
  const { error } = await admin.rpc("complete_lesson", { p_user: user.id, p_lesson: lessonId });
  if (error) {
    return {
      status: "error",
      message: error.message.includes("quiz_not_passed")
        ? "Pass the quiz first, then mark the lesson as complete."
        : "This lesson is not available right now.",
    };
  }
  revalidatePath("/learn", "layout");
  revalidatePath("/dashboard");
  if (typeof lessonSlug === "string") revalidatePath(`/learn/lesson/${lessonSlug}`);
  return { status: "done", message: "Lesson complete." };
}
