import "server-only";
import { readPublicEnv } from "@/lib/env";
import type { HiringNeeds } from "@/lib/validation/hire-portal";
import type { JobStatus } from "@/lib/validation/portfolio";
import { getSessionUser } from "@/server/auth";
import { createSupabaseServerClient } from "@/server/supabase/server";

/** The signed-in client's saved hiring needs, or null when none are saved. */
export async function getHiringNeeds(): Promise<HiringNeeds | null> {
  if (!readPublicEnv().ok) return null;
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("client_hiring_needs")
    .select("skills, min_level, job_status, country, role_note")
    .maybeSingle();
  if (!data) return null;
  return {
    skills: (data.skills as string[]) ?? [],
    minLevel: data.min_level ?? undefined,
    jobStatus: (data.job_status as JobStatus | null) ?? undefined,
    country: data.country ?? "",
    roleNote: data.role_note ?? "",
  };
}
