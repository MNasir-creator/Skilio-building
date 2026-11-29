"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/form-state";
import content from "@/generated/tutorial-content.json";
import { audit } from "@/server/audit";
import { requireAdmin } from "@/server/auth";
import { consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Admin only: add the tutorial courses from content/tutorials (bundled as JSON)
 * to the database. Adds what is missing; never overwrites existing rows, so
 * pages an admin has edited are kept.
 */
export async function importTutorialsAction(): Promise<FormState> {
  const { user } = await requireAdmin();
  if (!(await consumeRateLimit(`import:${user.id}`, 5, 600))) {
    return { status: "error", message: "Please wait a few minutes before importing again." };
  }
  const db = createSupabaseAdminClient();
  let added = 0;

  try {
    for (const c of content) {
      // Path and course are matched by slug (they may already exist with other ids).
      const { data: path } = await db
        .from("learning_paths")
        .select("id")
        .eq("slug", c.pathSlug)
        .maybeSingle();
      let pathId = path?.id as string | undefined;
      if (!pathId) {
        const { data, error } = await db
          .from("learning_paths")
          .insert({
            id: c.pathId,
            slug: c.pathSlug,
            title: c.pathTitle,
            summary: c.pathSummary,
            position: c.pathPosition,
            status: "published",
            is_sample: true,
          })
          .select("id")
          .single();
        if (error) throw error;
        pathId = data.id as string;
      }

      const { data: course } = await db
        .from("courses")
        .select("id")
        .eq("slug", c.courseSlug)
        .maybeSingle();
      let courseId = course?.id as string | undefined;
      if (!courseId) {
        const { data, error } = await db
          .from("courses")
          .insert({
            id: c.courseId,
            path_id: pathId,
            slug: c.courseSlug,
            title: c.courseTitle,
            summary: c.courseSummary,
            position: c.coursePosition,
            status: "published",
            is_sample: true,
          })
          .select("id")
          .single();
        if (error) throw error;
        courseId = data.id as string;
      }

      // The course's primary skill receives its XP. Kept if an admin already set one.
      const { data: skill } = await db
        .from("skills")
        .select("id")
        .eq("slug", c.skill)
        .maybeSingle();
      if (skill) {
        const { error: skillError } = await db.from("activity_skills").upsert(
          {
            activity_type: "course",
            activity_id: courseId,
            skill_id: skill.id,
            is_primary: true,
          },
          { onConflict: "activity_type,activity_id,skill_id", ignoreDuplicates: true },
        );
        if (skillError) throw skillError;
      }

      const { error: modError } = await db.from("modules").upsert(
        c.modules.map((m) => ({
          id: m.id,
          course_id: courseId,
          title: m.title,
          position: m.position,
        })),
        { onConflict: "id", ignoreDuplicates: true },
      );
      if (modError) throw modError;

      // Skip lessons whose slug is already taken (e.g. edited or renamed by an admin).
      const { data: existing } = await db
        .from("lessons")
        .select("slug")
        .in(
          "slug",
          c.lessons.map((l) => l.slug),
        );
      const taken = new Set((existing ?? []).map((r) => r.slug as string));
      const fresh = c.lessons.filter((l) => !taken.has(l.slug));
      if (fresh.length === 0) continue;

      const { error: lessonError } = await db.from("lessons").insert(
        fresh.map((l) => ({
          id: l.id,
          module_id: l.moduleId,
          slug: l.slug,
          title: l.title,
          summary: l.summary,
          body_md: l.bodyMd,
          estimated_minutes: l.minutes,
          position: l.position,
          status: "published",
          is_sample: true,
        })),
      );
      if (lessonError) throw lessonError;
      added += fresh.length;

      const withQuiz = fresh.filter((l) => l.quizId && l.questions.length > 0);
      if (withQuiz.length === 0) continue;
      const { error: quizError } = await db
        .from("quizzes")
        .insert(withQuiz.map((l) => ({ id: l.quizId, lesson_id: l.id, pass_percent: 70 })));
      if (quizError) throw quizError;
      const questions = withQuiz.flatMap((l) =>
        l.questions.map((q) => ({ ...q, quizId: l.quizId })),
      );
      const { error: qError } = await db.from("quiz_questions").insert(
        questions.map((q) => ({
          id: q.id,
          quiz_id: q.quizId,
          position: q.position,
          prompt: q.prompt,
          kind: q.kind,
          options: q.options,
        })),
      );
      if (qError) throw qError;
      const { error: keyError } = await db.from("quiz_answer_keys").insert(
        questions.map((q) => ({
          question_id: q.id,
          correct_option_ids: q.correct,
          explanation: q.explanation,
        })),
      );
      if (keyError) throw keyError;
    }
  } catch (error) {
    console.error("tutorial import failed", error);
    return {
      status: "error",
      message: `Import stopped after adding ${added} page(s). Check the server logs.`,
    };
  }

  await audit(user.id, "content.tutorials.imported", "content", "tutorials", {
    pages_added: added,
  });
  revalidatePath("/admin/content");
  revalidatePath("/courses", "layout");
  return {
    status: "success",
    message: added === 0 ? "Everything is already imported." : `Imported ${added} page(s).`,
  };
}
