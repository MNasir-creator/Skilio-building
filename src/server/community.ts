import "server-only";
import { readPublicEnv } from "@/lib/env";
import { getSessionUser } from "@/server/auth";
import { createSupabaseServerClient } from "@/server/supabase/server";

const configured = () => readPublicEnv().ok;

export interface CommunityCard {
  user_id: string;
  username: string;
  display_name: string;
  headline: string;
  has_avatar: boolean;
  level: number;
  total_xp: number;
  open_to_collaborate: boolean;
  rating: number | null;
  review_count: number;
  verified_count: number;
  top_skills: { name: string; slug: string; level: number }[];
  connection: "connected" | "sent" | "received" | null;
}

export interface CommunityFilters {
  q?: string;
  skill?: string;
  skillLevel?: number;
  level?: number;
  verified?: boolean;
  rating?: number;
  open?: boolean;
  page?: number;
}

export const COMMUNITY_PAGE_SIZE = 24;

/** Signed-in adults only (the database refuses everyone else). */
export async function searchCommunity(f: CommunityFilters): Promise<CommunityCard[]> {
  const supabase = await createSupabaseServerClient();
  const page = f.page ?? 1;
  const { data, error } = await supabase.rpc("community_search", {
    p_query: f.q || null,
    p_skill: f.skill || null,
    p_min_skill_level: f.skillLevel ?? null,
    p_min_level: f.level ?? null,
    p_verified_only: f.verified ?? false,
    p_min_rating: f.rating ?? null,
    p_open_only: f.open ?? false,
    p_limit: COMMUNITY_PAGE_SIZE + 1,
    p_offset: (page - 1) * COMMUNITY_PAGE_SIZE,
  });
  if (error) {
    console.error("community search failed", error.message);
    throw new Error("The community is not available right now.");
  }
  return ((data ?? []) as CommunityCard[]).map((r) => ({
    ...r,
    rating: r.rating === null ? null : Number(r.rating),
    review_count: Number(r.review_count),
    verified_count: Number(r.verified_count),
  }));
}

export interface CommunityProfile {
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  has_avatar: boolean;
  headline: string;
  is_listed: boolean;
  hidden_by_admin: boolean;
  open_to_collaborate: boolean;
  collaborate_note: string;
  is_owner: boolean;
  member_since: string;
  has_portfolio: boolean;
  connection: { id: string; status: "pending" | "accepted"; sent_by_me: boolean } | null;
  stats: {
    level: number;
    total_xp: number;
    points: number;
    current_streak: number;
    longest_streak: number;
    lessons_completed: number;
    problems_solved: number;
    courses_completed: number;
    teams: number;
    hackathons_entered: number;
  };
  medals: ("bronze" | "silver" | "gold")[];
  skills: { name: string; level: number; xp: number }[];
  verified_projects: { title: string; slug: string; verified_at: string }[];
  event_medals: { hackathon: string; slug: string; medal: "gold" | "silver" | "bronze" }[];
  best_team_tier: "none" | "bronze" | "silver" | "gold" | null;
  rating: { average: number | null; count: number };
  reviews: {
    id: string;
    rating: number;
    comment: string;
    reply: string | null;
    client: string;
    created_at: string;
  }[];
}

export async function getCommunityProfile(username: string): Promise<CommunityProfile | null> {
  if (!configured() || !/^[a-z0-9_]{3,30}$/.test(username)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("community_profile", { p_username: username });
  if (error) {
    console.error("community profile failed", error.message);
    return null;
  }
  if (!data) return null;
  const p = data as CommunityProfile;
  return {
    ...p,
    rating: {
      average: p.rating?.average === null ? null : Number(p.rating?.average),
      count: Number(p.rating?.count ?? 0),
    },
  };
}

export async function getOwnCommunitySettings() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("community_profiles")
    .select("is_listed, headline, open_to_collaborate, collaborate_note, hidden_by_admin")
    .maybeSingle();
  return {
    isListed: data?.is_listed ?? false,
    headline: data?.headline ?? "",
    openToCollaborate: data?.open_to_collaborate ?? false,
    collaborateNote: data?.collaborate_note ?? "",
    hiddenByAdmin: data?.hidden_by_admin ?? false,
  };
}

export interface ConnectionView {
  id: string;
  status: "pending" | "accepted";
  sent_by_me: boolean;
  note: string;
  created_at: string;
  last_message_at: string | null;
  other_id: string;
  other_username: string;
  other_name: string;
  other_has_avatar: boolean;
  blocked: boolean;
  unread: number;
}

export async function listConnections(): Promise<ConnectionView[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("my_connections");
  return ((data ?? []) as ConnectionView[]).map((c) => ({ ...c, unread: Number(c.unread) }));
}

export interface DirectMessage {
  id: number;
  sender_id: string | null;
  body: string;
  created_at: string;
}

/** A conversation the viewer is part of (RLS: the two people only), newest 200 messages. */
export async function getConversation(
  connectionId: string,
): Promise<{ connection: ConnectionView; messages: DirectMessage[]; meId: string } | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const connection = (await listConnections()).find((c) => c.id === connectionId);
  if (!connection) return null;
  const supabase = await createSupabaseServerClient();
  const [{ data }] = await Promise.all([
    supabase
      .from("direct_messages")
      .select("id, sender_id, body, created_at")
      .eq("connection_id", connectionId)
      .order("id", { ascending: false })
      .limit(200),
    supabase.rpc("mark_conversation_read", { p_connection: connectionId }),
  ]);
  return { connection, messages: ((data ?? []) as DirectMessage[]).reverse(), meId: user.id };
}

export async function getOwnAvatarState(): Promise<{ hasAvatar: boolean }> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("avatar_path").maybeSingle();
  return { hasAvatar: Boolean(data?.avatar_path) };
}
