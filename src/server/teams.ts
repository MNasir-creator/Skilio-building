import "server-only";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import { getSessionUser } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

export type TeamRole = "owner" | "maintainer" | "member";
export type TeamTier = "none" | "bronze" | "silver" | "gold";

export interface TeamSummary {
  id: string;
  name: string;
  description: string;
  role: TeamRole;
  totalXp: number;
  tier: TeamTier;
  memberCount: number;
}

export interface RosterMember {
  user_id: string;
  username: string;
  display_name: string | null;
  role: TeamRole;
  joined_at: string;
}

export interface TeamTask {
  id: string;
  title: string;
  status: "todo" | "doing" | "done";
  assignee_id: string | null;
  created_by: string | null;
  created_at: string;
}

export interface TeamMessage {
  id: number;
  user_id: string | null;
  body: string;
  created_at: string;
}

export interface TeamRepo {
  id: string;
  url: string;
  project_id: string | null;
  added_by: string | null;
}

export interface Contribution {
  id: string;
  project_id: string | null;
  hackathon_id: string | null;
  user_id: string;
  title: string;
  description: string;
  link: string | null;
  status: "pending" | "accepted" | "rejected";
  reviewed_by: string | null;
  created_at: string;
}

interface HackathonRef {
  id: string;
  title: string;
  status: string;
  submission_deadline: string;
}

export interface TeamDetail {
  id: string;
  name: string;
  description: string;
  myRole: TeamRole;
  totalXp: number;
  tier: TeamTier;
  roster: RosterMember[];
  tasks: TeamTask[];
  messages: TeamMessage[];
  repos: TeamRepo[];
  contributions: Contribution[];
  verifiedProjectIds: string[];
  /** Hackathons the team is registered for (contributions can count toward them). */
  hackathons: { id: string; title: string; open: boolean }[];
  pendingInvites: { id: string; username: string | null; link: boolean; expires_at: string }[];
}

export interface MyInvite {
  id: string;
  teamId: string;
  teamName: string;
  expires_at: string;
}

const configured = () => readPublicEnv().ok;

/** Teams the signed-in learner currently belongs to. */
export async function listMyTeams(): Promise<TeamSummary[]> {
  if (!configured()) return [];
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createSupabaseServerClient();
  const { data: rows, error } = await supabase
    .from("team_members")
    .select("team_id, role, teams (id, name, description, team_stats (total_xp, tier))")
    .eq("user_id", user.id)
    .is("left_at", null);
  if (error) {
    console.error("teams: list failed", error.message);
    throw new Error("Could not load your teams.");
  }
  const ids = (rows ?? []).map((r) => r.team_id as string);
  const counts = new Map<string, number>();
  if (ids.length) {
    const { data: members } = await supabase
      .from("team_members")
      .select("team_id")
      .in("team_id", ids)
      .is("left_at", null);
    for (const m of members ?? []) counts.set(m.team_id, (counts.get(m.team_id) ?? 0) + 1);
  }
  type Row = {
    team_id: string;
    role: TeamRole;
    teams: {
      id: string;
      name: string;
      description: string;
      team_stats:
        { total_xp: number; tier: TeamTier } | { total_xp: number; tier: TeamTier }[] | null;
    } | null;
  };
  return ((rows ?? []) as unknown as Row[])
    .filter((r) => r.teams)
    .map((r) => {
      const stats = Array.isArray(r.teams!.team_stats)
        ? r.teams!.team_stats[0]
        : r.teams!.team_stats;
      return {
        id: r.teams!.id,
        name: r.teams!.name,
        description: r.teams!.description,
        role: r.role,
        totalXp: stats?.total_xp ?? 0,
        tier: stats?.tier ?? "none",
        memberCount: counts.get(r.team_id) ?? 1,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Pending invites addressed to the signed-in learner. */
export async function listMyInvites(): Promise<MyInvite[]> {
  if (!configured()) return [];
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("team_invites")
    .select("id, team_id, expires_at")
    .eq("invited_user", user.id)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString());
  if (!data?.length) return [];
  // The invitee is not a member yet, so RLS hides the team: read just the names on the server.
  const admin = createSupabaseAdminClient();
  const { data: teams } = await admin
    .from("teams")
    .select("id, name")
    .in(
      "id",
      data.map((i) => i.team_id),
    );
  const names = new Map((teams ?? []).map((t) => [t.id as string, t.name as string]));
  return data.map((i) => ({
    id: i.id,
    teamId: i.team_id,
    teamName: names.get(i.team_id) ?? "A team",
    expires_at: i.expires_at,
  }));
}

/** Everything a member sees about one team; null if the learner is not a member (RLS). */
export async function getTeam(teamId: string): Promise<TeamDetail | null> {
  if (!configured() || !z.uuid().safeParse(teamId).success) return null;
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data: team } = await supabase
    .from("teams")
    .select("id, name, description")
    .eq("id", teamId)
    .maybeSingle();
  if (!team) return null;

  const [roster, stats, tasks, messages, repos, contributions, verified, registrations] =
    await Promise.all([
      supabase.rpc("team_roster", { p_team: teamId }),
      supabase.from("team_stats").select("total_xp, tier").eq("team_id", teamId).maybeSingle(),
      supabase
        .from("team_tasks")
        .select("id, title, status, assignee_id, created_by, created_at")
        .eq("team_id", teamId)
        .order("created_at"),
      supabase
        .from("team_messages")
        .select("id, user_id, body, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("team_repos")
        .select("id, url, project_id, added_by")
        .eq("team_id", teamId)
        .order("created_at"),
      supabase
        .from("contributions")
        .select(
          "id, project_id, hackathon_id, user_id, title, description, link, status, reviewed_by, created_at",
        )
        .eq("team_id", teamId)
        .order("created_at", { ascending: false }),
      supabase.from("team_project_completions").select("project_id").eq("team_id", teamId),
      supabase
        .from("hackathon_registrations")
        .select("hackathons (id, title, status, submission_deadline)")
        .eq("team_id", teamId),
    ]);
  const members = (roster.data ?? []) as RosterMember[];
  const me = members.find((m) => m.user_id === user.id);
  if (!me) return null;

  let pendingInvites: TeamDetail["pendingInvites"] = [];
  if (me.role !== "member") {
    const { data: invites } = await supabase
      .from("team_invites")
      .select("id, invited_user, token_hash, expires_at")
      .eq("team_id", teamId)
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString());
    const userIds = (invites ?? []).map((i) => i.invited_user).filter(Boolean) as string[];
    const names = new Map<string, string>();
    if (userIds.length) {
      const { data: profiles } = await createSupabaseAdminClient()
        .from("profiles")
        .select("id, username")
        .in("id", userIds);
      for (const p of profiles ?? []) names.set(p.id, p.username);
    }
    pendingInvites = (invites ?? []).map((i) => ({
      id: i.id,
      username: i.invited_user ? (names.get(i.invited_user) ?? null) : null,
      link: Boolean(i.token_hash),
      expires_at: i.expires_at,
    }));
  }

  return {
    id: team.id,
    name: team.name,
    description: team.description,
    myRole: me.role,
    totalXp: stats.data?.total_xp ?? 0,
    tier: (stats.data?.tier as TeamTier) ?? "none",
    roster: members,
    tasks: (tasks.data ?? []) as TeamTask[],
    messages: ((messages.data ?? []) as TeamMessage[]).reverse(),
    repos: (repos.data ?? []) as TeamRepo[],
    contributions: (contributions.data ?? []) as Contribution[],
    verifiedProjectIds: (verified.data ?? []).map((v) => v.project_id as string),
    hackathons: ((registrations.data ?? []) as unknown as { hackathons: HackathonRef | null }[])
      .map((r) => r.hackathons)
      .filter((h): h is HackathonRef => h !== null)
      .map((h) => ({
        id: h.id,
        title: h.title,
        open: h.status === "published" && new Date() < new Date(h.submission_deadline),
      })),
    pendingInvites,
  };
}
