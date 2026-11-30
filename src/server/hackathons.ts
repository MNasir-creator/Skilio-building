import "server-only";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import { getSessionUser } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

export type HackathonStatus =
  "draft" | "pending_review" | "published" | "results_published" | "cancelled";

export interface HackathonSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  organizer_name: string;
  registration_opens_at: string;
  registration_closes_at: string;
  submission_deadline: string;
  status: HackathonStatus;
  is_sample: boolean;
  allow_solo: boolean;
  min_team_size: number;
  max_team_size: number;
}

export interface Criterion {
  id: string;
  position: number;
  title: string;
  description: string;
  weight: number;
}

export interface Announcement {
  id: string;
  title: string;
  body_md: string;
  created_at: string;
}

export interface HackathonDetail extends HackathonSummary {
  brief_md: string;
  prizes_md: string;
  created_by: string | null;
  criteria: Criterion[];
  announcements: Announcement[];
}

export interface PublicResult {
  rank: number;
  final_score: number;
  medal: "gold" | "silver" | "bronze" | null;
  entrant: string;
  is_team: boolean;
  repo_url: string;
  demo_url: string | null;
}

export interface MyRegistration {
  id: string;
  team_id: string | null;
  user_id: string;
  entry: {
    id: string;
    repo_url: string;
    demo_url: string | null;
    description: string;
    submitted_at: string;
  } | null;
}

const configured = () => readPublicEnv().ok;
const SUMMARY =
  "id, slug, title, summary, organizer_name, registration_opens_at, registration_closes_at, submission_deadline, status, is_sample, allow_solo, min_team_size, max_team_size";
const byPos = <T extends { position: number }>(a: T, b: T) => a.position - b.position;

/** Approved events, soonest deadline first. Readable by anyone (RLS). */
export async function listHackathons(): Promise<HackathonSummary[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("hackathons")
    .select(SUMMARY)
    .in("status", ["published", "results_published"])
    .order("submission_deadline", { ascending: false });
  if (error) {
    console.error("hackathons: list failed", error.message);
    throw new Error("Could not load hackathons.");
  }
  return (data ?? []) as HackathonSummary[];
}

/** One event as the signed-in viewer may see it (approved, or their own as organizer). */
export async function getHackathon(slug: string): Promise<HackathonDetail | null> {
  if (!configured() || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("hackathons")
    .select(
      `${SUMMARY}, brief_md, prizes_md, created_by, hackathon_criteria (id, position, title, description, weight), hackathon_announcements (id, title, body_md, created_at)`,
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("hackathons: read failed", error.message);
    throw new Error("Could not load this hackathon.");
  }
  if (!data) return null;
  const { hackathon_criteria, hackathon_announcements, ...rest } =
    data as unknown as HackathonDetail & {
      hackathon_criteria: Criterion[];
      hackathon_announcements: Announcement[];
    };
  return {
    ...rest,
    criteria: [...(hackathon_criteria ?? [])].sort(byPos),
    announcements: [...(hackathon_announcements ?? [])].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    ),
  };
}

export async function getPublicResults(hackathonId: string): Promise<PublicResult[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("hackathon_public_results", { p_hackathon: hackathonId });
  return ((data ?? []) as PublicResult[]).map((r) => ({
    ...r,
    final_score: Number(r.final_score),
  }));
}

/** The viewer's own registration for an event (solo or through one of their teams). */
export async function getMyRegistration(hackathonId: string): Promise<MyRegistration | null> {
  if (!configured() || !z.uuid().safeParse(hackathonId).success) return null;
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("hackathon_registrations")
    .select(
      "id, team_id, user_id, hackathon_entries (id, repo_url, demo_url, description, submitted_at)",
    )
    .eq("hackathon_id", hackathonId);
  // RLS returns registrations the viewer is in, plus all of them for organizers and judges.
  const { data: teams } = await supabase
    .from("team_members")
    .select("team_id")
    .eq("user_id", user.id)
    .is("left_at", null);
  const myTeams = new Set((teams ?? []).map((t) => t.team_id as string));
  type Row = MyRegistration & {
    hackathon_entries: MyRegistration["entry"] | NonNullable<MyRegistration["entry"]>[];
  };
  const mine = ((data ?? []) as unknown as Row[]).find(
    (r) =>
      (r.team_id === null && r.user_id === user.id) ||
      (r.team_id !== null && myTeams.has(r.team_id)),
  );
  if (!mine) return null;
  const entry = Array.isArray(mine.hackathon_entries)
    ? (mine.hackathon_entries[0] ?? null)
    : mine.hackathon_entries;
  return { id: mine.id, team_id: mine.team_id, user_id: mine.user_id, entry };
}

export async function getMyFeedback(entryId: string): Promise<string[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("my_entry_feedback", { p_entry: entryId });
  return ((data ?? []) as { comments: string }[]).map((r) => r.comments);
}

// ---------------------------------------------------------------------------
// Organizers (the caller must already be checked with canOrganize / requireOrganizer)
// ---------------------------------------------------------------------------
export interface OrganizerView {
  hackathon: HackathonDetail;
  judges: { user_id: string; username: string | null }[];
  registrations: number;
  entries: {
    entry_id: string;
    entrant: string;
    is_team: boolean;
    repo_url: string;
    demo_url: string | null;
    submitted_at: string;
    judges_done: number;
  }[];
  standings: {
    entry_id: string;
    rank: number;
    final_score: number;
    top_criterion_score: number;
    judge_count: number;
  }[];
}

export async function listOrganizedHackathons(
  userId: string,
  admin: boolean,
): Promise<HackathonSummary[]> {
  if (!configured()) return [];
  const db = createSupabaseAdminClient();
  let query = db.from("hackathons").select(SUMMARY).order("created_at", { ascending: false });
  if (!admin) query = query.eq("created_by", userId);
  const { data } = await query;
  return (data ?? []) as HackathonSummary[];
}

/**
 * The organizer dashboard for one event. Uses the server key, so it checks
 * here that the caller created the event or is an admin.
 */
export async function getOrganizerView(
  userId: string,
  hackathonId: string,
  admin: boolean,
): Promise<OrganizerView | null> {
  if (!configured() || !z.uuid().safeParse(hackathonId).success) return null;
  const db = createSupabaseAdminClient();
  const { data: h } = await db
    .from("hackathons")
    .select("created_by")
    .eq("id", hackathonId)
    .maybeSingle();
  if (!h || (!admin && h.created_by !== userId)) return null;
  const [{ data: detail }, judges, regs, entries, standings] = await Promise.all([
    db
      .from("hackathons")
      .select(
        `${SUMMARY}, brief_md, prizes_md, created_by, hackathon_criteria (id, position, title, description, weight), hackathon_announcements (id, title, body_md, created_at)`,
      )
      .eq("id", hackathonId)
      .single(),
    db.from("hackathon_judges").select("user_id").eq("hackathon_id", hackathonId),
    db
      .from("hackathon_registrations")
      .select("id", { count: "exact", head: true })
      .eq("hackathon_id", hackathonId),
    db.rpc("organizer_entries", { p_user: userId, p_hackathon: hackathonId }),
    db.rpc("hackathon_standings", { p_hackathon: hackathonId }),
  ]);
  if (!detail) return null;
  const judgeIds = (judges.data ?? []).map((j) => j.user_id as string);
  const { data: profiles } = judgeIds.length
    ? await db.from("profiles").select("id, username").in("id", judgeIds)
    : { data: [] as { id: string; username: string }[] };
  const names = new Map((profiles ?? []).map((p) => [p.id, p.username]));
  const { hackathon_criteria, hackathon_announcements, ...rest } =
    detail as unknown as HackathonDetail & {
      hackathon_criteria: Criterion[];
      hackathon_announcements: Announcement[];
    };
  return {
    hackathon: {
      ...rest,
      criteria: [...(hackathon_criteria ?? [])].sort(byPos),
      announcements: [...(hackathon_announcements ?? [])].sort((a, b) =>
        b.created_at.localeCompare(a.created_at),
      ),
    },
    judges: judgeIds.map((id) => ({ user_id: id, username: names.get(id) ?? null })),
    registrations: regs.count ?? 0,
    entries: ((entries.data ?? []) as OrganizerView["entries"]).map((e) => ({
      ...e,
      judges_done: Number(e.judges_done),
    })),
    standings: ((standings.data ?? []) as OrganizerView["standings"]).map((s) => ({
      ...s,
      rank: Number(s.rank),
      final_score: Number(s.final_score),
      top_criterion_score: Number(s.top_criterion_score),
      judge_count: Number(s.judge_count),
    })),
  };
}

/** Company accounts and admins organise; for others this is false. */
export async function canCreateHackathons(): Promise<boolean> {
  if (!configured()) return false;
  const supabase = await createSupabaseServerClient();
  const [{ data: profile }, { data: admin }] = await Promise.all([
    supabase.from("profiles").select("account_type").maybeSingle(),
    supabase.rpc("has_role", { p_role: "admin" }),
  ]);
  return profile?.account_type === "client" || admin === true;
}

// ---------------------------------------------------------------------------
// Judges
// ---------------------------------------------------------------------------
export interface JudgeEntry {
  entry_id: string;
  entrant: string;
  repo_url: string;
  demo_url: string | null;
  description: string;
  submitted_at: string;
  scored: boolean;
}

export async function listJudgedHackathons(userId: string): Promise<HackathonSummary[]> {
  if (!configured()) return [];
  const db = createSupabaseAdminClient();
  const { data: rows } = await db
    .from("hackathon_judges")
    .select("hackathon_id")
    .eq("user_id", userId);
  const ids = (rows ?? []).map((r) => r.hackathon_id as string);
  if (!ids.length) return [];
  const { data } = await db
    .from("hackathons")
    .select(SUMMARY)
    .in("id", ids)
    .order("submission_deadline");
  return (data ?? []) as HackathonSummary[];
}

export async function getJudgeQueue(userId: string, hackathonId: string): Promise<JudgeEntry[]> {
  if (!configured() || !z.uuid().safeParse(hackathonId).success) return [];
  const { data } = await createSupabaseAdminClient().rpc("judge_queue", {
    p_judge: userId,
    p_hackathon: hackathonId,
  });
  return (data ?? []) as JudgeEntry[];
}

/** The judge's own saved scores and comments for one entry (RLS: only their own). */
export async function getMyScores(
  entryId: string,
): Promise<{ scores: Record<string, number>; comments: string }> {
  const supabase = await createSupabaseServerClient();
  const user = await getSessionUser();
  const [{ data: scores }, { data: feedback }] = await Promise.all([
    supabase
      .from("judge_scores")
      .select("criterion_id, score")
      .eq("entry_id", entryId)
      .eq("judge_id", user?.id ?? ""),
    supabase
      .from("judge_feedback")
      .select("comments")
      .eq("entry_id", entryId)
      .eq("judge_id", user?.id ?? "")
      .maybeSingle(),
  ]);
  return {
    scores: Object.fromEntries(
      (scores ?? []).map((s) => [s.criterion_id as string, s.score as number]),
    ),
    comments: feedback?.comments ?? "",
  };
}

export async function getOwnEventMedals(): Promise<
  { hackathon: string; slug: string; medal: "gold" | "silver" | "bronze" }[]
> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("event_medals")
    .select("medal, hackathon_id")
    .order("awarded_at", { ascending: false });
  if (!data?.length) return [];
  const { data: hs } = await supabase
    .from("hackathons")
    .select("id, title, slug")
    .in(
      "id",
      data.map((d) => d.hackathon_id),
    );
  const byId = new Map((hs ?? []).map((h) => [h.id as string, h]));
  return data.map((d) => ({
    hackathon: byId.get(d.hackathon_id)?.title ?? "Hackathon",
    slug: byId.get(d.hackathon_id)?.slug ?? "",
    medal: d.medal as "gold" | "silver" | "bronze",
  }));
}

/** The event and rubric for a judge, or null when they are not assigned to it. */
export async function getJudgeContext(
  userId: string,
  hackathonId: string,
): Promise<{
  hackathon: HackathonSummary;
  criteria: Criterion[];
  judges: number;
} | null> {
  if (!configured() || !z.uuid().safeParse(hackathonId).success) return null;
  const db = createSupabaseAdminClient();
  const { data: judges } = await db
    .from("hackathon_judges")
    .select("user_id")
    .eq("hackathon_id", hackathonId);
  if (!(judges ?? []).some((j) => j.user_id === userId)) return null;
  const { data } = await db
    .from("hackathons")
    .select(`${SUMMARY}, hackathon_criteria (id, position, title, description, weight)`)
    .eq("id", hackathonId)
    .single();
  if (!data) return null;
  const { hackathon_criteria, ...hackathon } = data as unknown as HackathonSummary & {
    hackathon_criteria: Criterion[];
  };
  return {
    hackathon,
    criteria: [...(hackathon_criteria ?? [])].sort(byPos),
    judges: (judges ?? []).length,
  };
}
