import "server-only";
import { tutorialCourses } from "@/config/courses";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/server/supabase/server";

/** Learner-facing reads for the Courses section. RLS hides drafts. */

export interface TutorialPage {
  id: string;
  slug: string;
  title: string;
  position: number;
}
export interface TutorialChapter {
  id: string;
  title: string;
  position: number;
  pages: TutorialPage[];
}
export interface Tutorial {
  id: string;
  slug: string;
  title: string;
  summary: string;
  is_sample: boolean;
  chapters: TutorialChapter[];
  pages: TutorialPage[]; // flattened, in reading order
}

const byPosition = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

export async function getTutorial(slug: string): Promise<Tutorial | null> {
  if (!readPublicEnv().ok) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("courses")
    .select(
      "id, slug, title, summary, is_sample, modules(id, title, position, lessons(id, slug, title, position))",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  const chapters: TutorialChapter[] = [...(data.modules ?? [])]
    .sort(byPosition)
    .map((m) => ({
      id: m.id,
      title: m.title,
      position: m.position,
      pages: [...(m.lessons ?? [])].sort(byPosition),
    }))
    .filter((m) => m.pages.length > 0);
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    is_sample: data.is_sample,
    chapters,
    pages: chapters.flatMap((c) => c.pages),
  };
}

/** Page counts for the course cards (published pages only). */
export async function getTutorialSummaries() {
  if (!readPublicEnv().ok)
    return new Map<
      string,
      { pages: number; firstSlug: string | null; summary: string; isSample: boolean }
    >();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("courses")
    .select("slug, summary, is_sample, modules(position, lessons(slug, position))")
    .in(
      "slug",
      tutorialCourses.map((c) => c.slug),
    );
  const out = new Map<
    string,
    { pages: number; firstSlug: string | null; summary: string; isSample: boolean }
  >();
  for (const c of data ?? []) {
    const pages = [...(c.modules ?? [])]
      .sort(byPosition)
      .flatMap((m) => [...(m.lessons ?? [])].sort(byPosition));
    out.set(c.slug, {
      pages: pages.length,
      firstSlug: pages[0]?.slug ?? null,
      summary: c.summary,
      isSample: c.is_sample,
    });
  }
  return out;
}
