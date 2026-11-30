import "server-only";
import type { TutorContext } from "@/server/ai/types";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Builds what the tutor may see, with the learner's own session (RLS), from
 * public material only: a published lesson's text, or a problem's statement
 * and sample tests. Hidden tests, answer keys and other people's work are
 * never read here.
 */
export async function buildTutorContext(
  kind: "lesson" | "problem",
  id: string,
  code: string,
): Promise<TutorContext | null> {
  const supabase = await createSupabaseServerClient();
  if (kind === "lesson") {
    const { data } = await supabase
      .from("lessons")
      .select("title, body_md")
      .eq("id", id)
      .maybeSingle();
    if (!data) return null;
    return {
      kind,
      title: data.title,
      material: data.body_md.slice(0, 20_000),
      code: code.slice(0, 20_000),
    };
  }
  const { data } = await supabase
    .from("problems")
    .select("title, statement_md, problem_sample_tests (position, args, expected)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const samples = (
    (data.problem_sample_tests ?? []) as { position: number; args: unknown; expected: unknown }[]
  )
    .sort((a, b) => a.position - b.position)
    .map((s) => `Example: ${JSON.stringify(s.args)} -> ${JSON.stringify(s.expected)}`)
    .join("\n");
  return {
    kind,
    title: data.title,
    material: `${data.statement_md.slice(0, 20_000)}\n\n${samples}`,
    code: code.slice(0, 20_000),
  };
}
