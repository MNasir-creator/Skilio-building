"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/form-state";
import content from "@/generated/tutorial-content.json";
import { planPageSync } from "@/lib/content-sync";
import { audit } from "@/server/audit";
import { requireAdmin } from "@/server/auth";
import { consumeRateLimit } from "@/server/rate-limit";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

/**
 * Admin only: bring the tutorial courses in the database up to date with
 * content/tutorials (bundled as JSON). New chapters and pages are added, pages
 * move to their new place, and a page's text and quiz are replaced only when
 * the database still holds an earlier version we shipped (see
 * content/tutorials/previous-versions.json). Pages an admin edited are never
 * overwritten, and nothing is deleted.
 */
const md5 = (text: string) => createHash("md5").update(text).digest("hex");

export async function importTutorialsAction(): Promise<FormState> {
  const { user } = await requireAdmin();
  if (!(await consumeRateLimit(`import:${user.id}`, 5, 600))) {
    return { status: "error", message: "Please wait a few minutes before importing again." };
  }
  const db = createSupabaseAdminClient();
  let added = 0;
  let updated = 0;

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

      // New chapters are added; existing ones keep their title and get their new position.
      const { error: modError } = await db.from("modules").upsert(
        c.modules.map((m) => ({
          id: m.id,
          course_id: courseId,
          title: m.title,
          position: m.position,
        })),
        { onConflict: "id" },
      );
      if (modError) throw modError;

      const { data: existing, error: readError } = await db
        .from("lessons")
        .select("id, slug, body_md")
        .in(
          "slug",
          c.lessons.map((l) => l.slug),
        );
      if (readError) throw readError;
      const bySlug = new Map(
        (existing ?? []).map((r) => [
          r.slug as string,
          { id: r.id as string, bodyMd5: md5(r.body_md as string) },
        ]),
      );

      const inserts = [];
      const quizPages = [];
      for (const l of c.lessons) {
        const plan = planPageSync(l, bySlug.get(l.slug));
        if (plan === "skip") continue;
        if (plan === "insert") {
          inserts.push({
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
          });
        } else {
          // "move" and "replace" both put the page in its new chapter and place.
          const content =
            plan === "replace"
              ? {
                  title: l.title,
                  summary: l.summary,
                  body_md: l.bodyMd,
                  estimated_minutes: l.minutes,
                  updated_at: new Date().toISOString(),
                }
              : {};
          const { error } = await db
            .from("lessons")
            .update({ module_id: l.moduleId, position: l.position, ...content })
            .eq("id", l.id);
          if (error) throw error;
          if (plan === "replace") updated += 1;
        }
        // Quizzes follow their page: written for new and replaced pages only.
        if (plan !== "move" && l.quizId && l.questions.length > 0) quizPages.push(l);
      }

      if (inserts.length > 0) {
        const { error } = await db.from("lessons").insert(inserts);
        if (error) throw error;
        added += inserts.length;
      }
      if (quizPages.length === 0) continue;
      const { error: quizError } = await db.from("quizzes").upsert(
        quizPages.map((l) => ({ id: l.quizId, lesson_id: l.id, pass_percent: 70 })),
        { onConflict: "id", ignoreDuplicates: true },
      );
      if (quizError) throw quizError;
      const questions = quizPages.flatMap((l) =>
        l.questions.map((q) => ({ ...q, quizId: l.quizId })),
      );
      const { error: qError } = await db.from("quiz_questions").upsert(
        questions.map((q) => ({
          id: q.id,
          quiz_id: q.quizId,
          position: q.position,
          prompt: q.prompt,
          kind: q.kind,
          options: q.options,
        })),
        { onConflict: "id" },
      );
      if (qError) throw qError;
      const { error: keyError } = await db.from("quiz_answer_keys").upsert(
        questions.map((q) => ({
          question_id: q.id,
          correct_option_ids: q.correct,
          explanation: q.explanation,
        })),
        { onConflict: "question_id" },
      );
      if (keyError) throw keyError;
    }
  } catch (error) {
    console.error("tutorial import failed", error);
    return {
      status: "error",
      message: `Import stopped after adding ${added} and updating ${updated} page(s). Check the server logs.`,
    };
  }

  await audit(user.id, "content.tutorials.imported", "content", "tutorials", {
    pages_added: added,
    pages_updated: updated,
  });
  revalidatePath("/admin/content");
  revalidatePath("/courses", "layout");
  return {
    status: "success",
    message:
      added === 0 && updated === 0
        ? "Everything is already up to date."
        : `Added ${added} new page(s) and updated ${updated} page(s) to the latest version.`,
  };
}
