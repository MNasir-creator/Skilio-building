"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import {
  OPTION_IDS,
  courseSchema,
  lessonSchema,
  moduleSchema,
  newLessonSchema,
  passPercentSchema,
  pathSchema,
  questionSchema,
  statusSchema,
} from "@/lib/validation/content";
import { fieldErrors } from "@/lib/validation/auth";
import { audit } from "@/server/audit";
import { requireAdmin } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Admin content actions. Each one re-checks the admin role (never trust the
 * page that rendered the form), validates input with Zod, writes with the
 * secret key and records an audit entry.
 */

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function guard() {
  const { user } = await requireAdmin();
  const { limit, windowSeconds } = RATE_LIMITS.adminPerUser;
  if (!(await consumeRateLimit(`admin:${user.id}`, limit, windowSeconds))) {
    return { user, blocked: true as const };
  }
  return { user, blocked: false as const };
}

const TOO_MANY: FormState = {
  status: "error",
  message: "Too many changes. Please wait a few minutes.",
};

function dbError(
  error: { code?: string; message: string },
  values?: Record<string, string>,
): FormState {
  if (error.code === "23505") {
    return {
      status: "error",
      fields: { slug: "This web address is already used. Choose another." },
      values,
    };
  }
  console.error("content write failed", error.code, error.message);
  return { status: "error", message: "The change could not be saved.", values };
}

function refresh(lessonId?: string) {
  revalidatePath("/admin/content");
  if (lessonId) revalidatePath(`/admin/content/lessons/${lessonId}`);
  revalidatePath("/learn", "layout");
}

async function nextPosition(table: string, column: string, parentId: string | null) {
  const admin = createSupabaseAdminClient();
  let q = admin.from(table).select("position").order("position", { ascending: false }).limit(1);
  if (parentId) q = q.eq(column, parentId);
  const { data } = await q;
  return ((data?.[0] as { position?: number } | undefined)?.position ?? 0) + 1;
}

// --- Create ---------------------------------------------------------------------

export async function createPathAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  const values = {
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    summary: text(formData, "summary"),
  };
  if (blocked) return { ...TOO_MANY, values };
  const parsed = pathSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("learning_paths")
    .insert({ ...parsed.data, position: await nextPosition("learning_paths", "id", null) })
    .select("id")
    .single();
  if (error) return dbError(error, values);
  await audit(user.id, "content.path.created", "learning_path", data.id, {
    slug: parsed.data.slug,
  });
  refresh();
  return { status: "success", message: `Path "${parsed.data.title}" created as a draft.` };
}

export async function createCourseAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  const values = {
    pathId: text(formData, "pathId"),
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    summary: text(formData, "summary"),
  };
  if (blocked) return { ...TOO_MANY, values };
  const parsed = courseSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("courses")
    .insert({
      path_id: parsed.data.pathId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      position: await nextPosition("courses", "path_id", parsed.data.pathId),
    })
    .select("id")
    .single();
  if (error) return dbError(error, values);
  await audit(user.id, "content.course.created", "course", data.id, { slug: parsed.data.slug });
  refresh();
  return { status: "success", message: `Course "${parsed.data.title}" created as a draft.` };
}

export async function createModuleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  const values = { courseId: text(formData, "courseId"), title: text(formData, "title") };
  if (blocked) return { ...TOO_MANY, values };
  const parsed = moduleSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("modules")
    .insert({
      course_id: parsed.data.courseId,
      title: parsed.data.title,
      position: await nextPosition("modules", "course_id", parsed.data.courseId),
    })
    .select("id")
    .single();
  if (error) return dbError(error, values);
  await audit(user.id, "content.module.created", "module", data.id);
  refresh();
  return { status: "success", message: `Module "${parsed.data.title}" created.` };
}

export async function createLessonAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  const values = {
    moduleId: text(formData, "moduleId"),
    title: text(formData, "title"),
    slug: text(formData, "slug"),
  };
  if (blocked) return { ...TOO_MANY, values };
  const parsed = newLessonSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("lessons")
    .insert({
      module_id: parsed.data.moduleId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      position: await nextPosition("lessons", "module_id", parsed.data.moduleId),
    })
    .select("id")
    .single();
  if (error) return dbError(error, values);
  await audit(user.id, "content.lesson.created", "lesson", data.id, { slug: parsed.data.slug });
  refresh();
  redirect(`/admin/content/lessons/${data.id}`);
}

// --- Publish / unpublish -----------------------------------------------------------

const statusTargets = { path: "learning_paths", course: "courses", lesson: "lessons" } as const;

export async function setStatusAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  if (blocked) return TOO_MANY;
  const parsed = z
    .object({ kind: z.enum(["path", "course", "lesson"]), id: z.uuid(), status: statusSchema })
    .safeParse({
      kind: formData.get("kind"),
      id: formData.get("id"),
      status: formData.get("status"),
    });
  if (!parsed.success) return { status: "error", message: "Invalid request." };
  const { kind, id, status } = parsed.data;
  const admin = createSupabaseAdminClient();

  if (kind === "lesson" && status === "published") {
    // A quiz question without a correct answer would make the quiz impossible to pass.
    const { data: quiz } = await admin
      .from("quizzes")
      .select("id, quiz_questions(id, quiz_answer_keys(question_id))")
      .eq("lesson_id", id)
      .maybeSingle();
    const questions = (quiz?.quiz_questions ?? []) as { quiz_answer_keys: unknown }[];
    if (
      questions.some(
        (q) =>
          !q.quiz_answer_keys ||
          (Array.isArray(q.quiz_answer_keys) && q.quiz_answer_keys.length === 0),
      )
    ) {
      return {
        status: "error",
        message: "Every quiz question needs a correct answer before publishing.",
      };
    }
  }

  const { error } = await admin.from(statusTargets[kind]).update({ status }).eq("id", id);
  if (error) return dbError(error);
  await audit(
    user.id,
    `content.${kind}.${status === "published" ? "published" : "unpublished"}`,
    kind,
    id,
  );
  refresh(kind === "lesson" ? id : undefined);
  return {
    status: "success",
    message: status === "published" ? "Published." : "Moved back to draft.",
  };
}

// --- Lesson editing -------------------------------------------------------------------

export async function updateLessonAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  const id = text(formData, "id");
  const values = {
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    summary: text(formData, "summary"),
    bodyMd: text(formData, "bodyMd"),
    estimatedMinutes: text(formData, "estimatedMinutes"),
  };
  if (blocked) return { ...TOO_MANY, values };
  if (!z.uuid().safeParse(id).success) return { status: "error", message: "Invalid lesson." };
  const parsed = lessonSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error), values };
  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("lessons")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      body_md: parsed.data.bodyMd,
      estimated_minutes: parsed.data.estimatedMinutes,
    })
    .eq("id", id);
  if (error) return dbError(error, values);
  await audit(user.id, "content.lesson.updated", "lesson", id);
  refresh(id);
  return { status: "success", message: "Lesson saved.", values };
}

async function ensureQuiz(lessonId: string) {
  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("quizzes")
    .select("id")
    .eq("lesson_id", lessonId)
    .maybeSingle();
  if (existing) return existing.id as string;
  const { data, error } = await admin
    .from("quizzes")
    .insert({ lesson_id: lessonId })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function saveQuestionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, blocked } = await guard();
  if (blocked) return TOO_MANY;
  const lessonId = text(formData, "lessonId");
  const questionId = text(formData, "questionId");
  if (!z.uuid().safeParse(lessonId).success) return { status: "error", message: "Invalid lesson." };
  if (questionId && !z.uuid().safeParse(questionId).success)
    return { status: "error", message: "Invalid question." };

  const parsed = questionSchema.safeParse({
    prompt: text(formData, "prompt"),
    kind: text(formData, "kind"),
    options: OPTION_IDS.map((id) => text(formData, `option_${id}`)),
    correct: formData.getAll("correct").filter((v): v is string => typeof v === "string"),
    explanation: text(formData, "explanation"),
  });
  if (!parsed.success) return { status: "error", fields: fieldErrors(parsed.error) };
  const q = parsed.data;
  const filled = new Set(q.options.map((o) => o.id));
  const correct = q.correct.filter((c) => filled.has(c));

  const admin = createSupabaseAdminClient();
  const quizId = await ensureQuiz(lessonId);
  let id = questionId;
  if (id) {
    const { error } = await admin
      .from("quiz_questions")
      .update({ prompt: q.prompt, kind: q.kind, options: q.options })
      .eq("id", id)
      .eq("quiz_id", quizId);
    if (error) return dbError(error);
  } else {
    const { data, error } = await admin
      .from("quiz_questions")
      .insert({
        quiz_id: quizId,
        prompt: q.prompt,
        kind: q.kind,
        options: q.options,
        position: await nextPosition("quiz_questions", "quiz_id", quizId),
      })
      .select("id")
      .single();
    if (error) return dbError(error);
    id = data.id as string;
  }
  const { error: keyError } = await admin
    .from("quiz_answer_keys")
    .upsert({ question_id: id, correct_option_ids: correct, explanation: q.explanation });
  if (keyError) return dbError(keyError);
  await audit(
    user.id,
    questionId ? "content.question.updated" : "content.question.created",
    "quiz_question",
    id,
  );
  refresh(lessonId);
  return { status: "success", message: questionId ? "Question saved." : "Question added." };
}

export async function deleteQuestionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, blocked } = await guard();
  if (blocked) return TOO_MANY;
  const ids = z
    .object({ lessonId: z.uuid(), questionId: z.uuid() })
    .safeParse({ lessonId: formData.get("lessonId"), questionId: formData.get("questionId") });
  if (!ids.success) return { status: "error", message: "Invalid request." };
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("quiz_questions").delete().eq("id", ids.data.questionId);
  if (error) return dbError(error);
  await audit(user.id, "content.question.deleted", "quiz_question", ids.data.questionId);
  refresh(ids.data.lessonId);
  return { status: "success", message: "Question removed." };
}

export async function updatePassPercentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, blocked } = await guard();
  if (blocked) return TOO_MANY;
  const lessonId = text(formData, "lessonId");
  const pass = passPercentSchema.safeParse(formData.get("passPercent"));
  if (!z.uuid().safeParse(lessonId).success || !pass.success) {
    return { status: "error", fields: { passPercent: "Enter a number from 1 to 100." } };
  }
  const admin = createSupabaseAdminClient();
  const quizId = await ensureQuiz(lessonId);
  const { error } = await admin
    .from("quizzes")
    .update({ pass_percent: pass.data })
    .eq("id", quizId);
  if (error) return dbError(error);
  await audit(user.id, "content.quiz.pass_mark_changed", "quiz", quizId, {
    pass_percent: pass.data,
  });
  refresh(lessonId);
  return { status: "success", message: `Pass mark set to ${pass.data}%.` };
}

// --- Bulk: publish or unpublish every lesson of a course -------------------------------

export async function setCourseLessonsStatusAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user, blocked } = await guard();
  if (blocked) return TOO_MANY;
  const parsed = z
    .object({ courseId: z.uuid(), status: statusSchema })
    .safeParse({ courseId: formData.get("courseId"), status: formData.get("status") });
  if (!parsed.success) return { status: "error", message: "Invalid request." };
  const { courseId, status } = parsed.data;
  const admin = createSupabaseAdminClient();
  const { data: modules } = await admin.from("modules").select("id").eq("course_id", courseId);
  const moduleIds = (modules ?? []).map((m) => m.id as string);
  if (moduleIds.length === 0) return { status: "error", message: "This course has no lessons." };

  if (status === "published") {
    // Same rule as single publishing: every quiz question needs a correct answer.
    const { data: lessons } = await admin
      .from("lessons")
      .select("id, quizzes(quiz_questions(id, quiz_answer_keys(question_id)))")
      .in("module_id", moduleIds);
    type Q = { quiz_answer_keys: unknown };
    const missing = (lessons ?? []).some((l) => {
      const quizzes = (Array.isArray(l.quizzes) ? l.quizzes : l.quizzes ? [l.quizzes] : []) as {
        quiz_questions: Q[];
      }[];
      return quizzes.some((qz) =>
        (qz.quiz_questions ?? []).some(
          (q) =>
            !q.quiz_answer_keys ||
            (Array.isArray(q.quiz_answer_keys) && q.quiz_answer_keys.length === 0),
        ),
      );
    });
    if (missing)
      return {
        status: "error",
        message: "A quiz question in this course has no correct answer yet.",
      };
  }

  const { data: changed, error } = await admin
    .from("lessons")
    .update({ status })
    .in("module_id", moduleIds)
    .neq("status", status)
    .select("id");
  if (error) return dbError(error);
  await audit(
    user.id,
    `content.course.lessons_${status === "published" ? "published" : "unpublished"}`,
    "course",
    courseId,
    {
      count: changed?.length ?? 0,
    },
  );
  refresh();
  return {
    status: "success",
    message: `${changed?.length ?? 0} lesson(s) ${status === "published" ? "published" : "moved to draft"}.`,
  };
}
