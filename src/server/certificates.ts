import "server-only";
import { createSupabaseServerClient } from "@/server/supabase/server";

export interface OwnCertificate {
  code: string;
  kind: "course" | "project";
  subject_id: string;
  title: string;
  issued_at: string;
  revoked_at: string | null;
}

/** The member's certificates and what they could claim (RLS: their own rows; lessons visible to them). */
export async function getCertificatePage(): Promise<{
  certificates: OwnCertificate[];
  claimable: { kind: "course" | "project"; id: string; title: string }[];
}> {
  const supabase = await createSupabaseServerClient();
  const [{ data: certs }, { data: courses }, { data: done }, { data: projects }] =
    await Promise.all([
      supabase
        .from("certificates")
        .select("code, kind, subject_id, title, issued_at, revoked_at")
        .order("issued_at", { ascending: false }),
      supabase.from("courses").select("id, title, modules(lessons(id))"),
      supabase.from("lesson_completions").select("lesson_id"),
      supabase.from("project_completions").select("project_id, projects(title)"),
    ]);
  const completed = new Set((done ?? []).map((d) => d.lesson_id as string));
  const certificates = (certs ?? []) as OwnCertificate[];
  const have = new Set(certificates.map((c) => `${c.kind}:${c.subject_id}`));
  const claimable: { kind: "course" | "project"; id: string; title: string }[] = [];
  for (const c of (courses ?? []) as {
    id: string;
    title: string;
    modules: { lessons: { id: string }[] }[];
  }[]) {
    const lessons = c.modules.flatMap((m) => m.lessons);
    if (
      lessons.length &&
      lessons.every((l) => completed.has(l.id)) &&
      !have.has(`course:${c.id}`)
    ) {
      claimable.push({ kind: "course", id: c.id, title: c.title });
    }
  }
  for (const p of (projects ?? []) as unknown as {
    project_id: string;
    projects: { title: string } | null;
  }[]) {
    if (!have.has(`project:${p.project_id}`)) {
      claimable.push({ kind: "project", id: p.project_id, title: p.projects?.title ?? "Project" });
    }
  }
  return { certificates, claimable };
}

export interface VerifiedCertificate {
  code: string;
  holder_name: string;
  kind: "course" | "project";
  title: string;
  issued_at: string;
  revoked: boolean;
  revoked_at: string | null;
  revoked_reason: string | null;
}

/** Public: anyone with the code (the database returns only these fields). */
export async function verifyCertificate(code: string): Promise<VerifiedCertificate | null> {
  if (!/^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/.test(code)) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("verify_certificate", { p_code: code });
  return ((data ?? []) as VerifiedCertificate[])[0] ?? null;
}
