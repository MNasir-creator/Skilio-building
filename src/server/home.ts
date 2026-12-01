import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { readPublicEnv } from "@/lib/env";
import type { Difficulty } from "@/server/problems";

/**
 * Real numbers and a real problem list for the public home page.
 * Read as an anonymous visitor (publishable key, no cookies), so Row Level
 * Security shows only published content, then cached for an hour.
 */

export interface HomeStats {
  courses: number;
  lessons: number;
  problems: number;
}

export interface HomeProblem {
  slug: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  is_sample: boolean;
}

export interface HomeData {
  stats: HomeStats | null;
  problems: HomeProblem[];
}

export async function getHomeData(): Promise<HomeData> {
  "use cache";
  cacheLife("hours");
  const env = readPublicEnv();
  if (!env.ok) return { stats: null, problems: [] };
  const supabase = createClient(
    env.env.NEXT_PUBLIC_SUPABASE_URL,
    env.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  try {
    const count = (table: "courses" | "lessons" | "problems") =>
      supabase.from(table).select("id", { count: "exact", head: true });
    const [courses, lessons, problems, list] = await Promise.all([
      count("courses"),
      count("lessons"),
      count("problems").eq("status", "published"),
      supabase
        .from("problems")
        .select("slug, title, topic, difficulty, is_sample")
        .eq("status", "published")
        .order("position")
        .limit(5),
    ]);
    const failed = [courses, lessons, problems].some((r) => r.error || r.count === null);
    return {
      stats: failed
        ? null
        : { courses: courses.count!, lessons: lessons.count!, problems: problems.count! },
      problems: list.error ? [] : ((list.data ?? []) as HomeProblem[]),
    };
  } catch {
    return { stats: null, problems: [] };
  }
}
