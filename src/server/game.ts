import "server-only";
import { readPublicEnv } from "@/lib/env";
import { DEFAULT_LEVEL_SETTINGS, type LevelSettings } from "@/lib/game";
import { createSupabaseServerClient } from "@/server/supabase/server";

/**
 * Game reads. Everything here uses the caller's own session, so RLS returns
 * only their own XP, streak and medals. Nothing here can write.
 */

export interface GameSetting {
  key: string;
  value: number;
  description: string;
  updated_at: string;
}

export interface OwnStats {
  totalXp: number;
  points: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  freezes: number;
  lastCountedLocalDate: string | null;
}

export interface SkillStat {
  slug: string;
  name: string;
  xp: number;
  level: number;
}

export interface LedgerEntry {
  id: number;
  amount: number;
  source_type: "lesson" | "quiz" | "problem" | "streak_bonus" | "guided_project" | "real_project";
  created_at: string;
}

export interface LeaderboardRow {
  rank: number;
  username: string;
  display_name: string | null;
  level: number;
  xp: number;
  is_me: boolean;
}

const configured = () => readPublicEnv().ok;

export const EMPTY_STATS: OwnStats = {
  totalXp: 0,
  points: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  freezes: 0,
  lastCountedLocalDate: null,
};

export async function getGameSettings(): Promise<GameSetting[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("game_settings")
    .select("key, value, description, updated_at")
    .order("key");
  if (error) {
    console.error("game: settings read failed", error.message);
    return [];
  }
  return (data ?? []).map((r) => ({ ...r, value: Number(r.value) })) as GameSetting[];
}

export function settingValue(settings: GameSetting[], key: string, fallback: number): number {
  const found = settings.find((s) => s.key === key);
  return found && Number.isFinite(found.value) ? found.value : fallback;
}

export function levelSettings(settings: GameSetting[]): LevelSettings {
  return {
    xpPerPoint:
      settingValue(settings, "points.xp_per_point", DEFAULT_LEVEL_SETTINGS.xpPerPoint) || 10,
    levelFactor: settingValue(settings, "level.factor", DEFAULT_LEVEL_SETTINGS.levelFactor) || 5,
  };
}

export async function getOwnStats(): Promise<OwnStats> {
  if (!configured()) return EMPTY_STATS;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_stats")
    .select(
      "total_xp, points, level, current_streak, longest_streak, freezes, last_counted_local_date",
    )
    .maybeSingle();
  if (error) {
    console.error("game: stats read failed", error.message);
    throw new Error("Could not load your progress.");
  }
  if (!data) return EMPTY_STATS;
  return {
    totalXp: data.total_xp,
    points: data.points,
    level: data.level,
    currentStreak: data.current_streak,
    longestStreak: data.longest_streak,
    freezes: data.freezes,
    lastCountedLocalDate: data.last_counted_local_date,
  };
}

/** Every skill, with the learner's XP in it (0 when none yet). */
export async function getOwnSkills(): Promise<SkillStat[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const [skills, own] = await Promise.all([
    supabase.from("skills").select("id, slug, name, position").order("position"),
    supabase.from("user_skill_stats").select("skill_id, xp, level"),
  ]);
  if (skills.error || own.error) {
    console.error("game: skills read failed", skills.error?.message ?? own.error?.message);
    return [];
  }
  const byId = new Map((own.data ?? []).map((r) => [r.skill_id as string, r]));
  return (skills.data ?? []).map((s) => ({
    slug: s.slug,
    name: s.name,
    xp: byId.get(s.id)?.xp ?? 0,
    level: byId.get(s.id)?.level ?? 1,
  }));
}

export async function getOwnMedals(): Promise<
  { medal: "bronze" | "silver" | "gold"; awarded_at: string }[]
> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("user_medals").select("medal, awarded_at");
  return (data ?? []) as { medal: "bronze" | "silver" | "gold"; awarded_at: string }[];
}

export async function getRecentXp(limit = 8): Promise<LedgerEntry[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("xp_ledger")
    .select("id, amount, source_type, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as LedgerEntry[];
}

/** The learner's own XP rows from the last `days` days, for the activity map. */
export async function getOwnXpSince(
  days: number,
): Promise<{ amount: number; created_at: string }[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const since = new Date(Date.now() - (days + 1) * 86_400_000).toISOString();
  const { data } = await supabase
    .from("xp_ledger")
    .select("amount, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: true })
    .limit(2000);
  return data ?? [];
}

export async function getLeaderboard(period: "week" | "all"): Promise<LeaderboardRow[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("leaderboard", { p_period: period, p_limit: 50 });
  if (error) {
    console.error("game: leaderboard read failed", error.message);
    throw new Error("Could not load the leaderboard.");
  }
  return ((data ?? []) as LeaderboardRow[]).map((r) => ({
    ...r,
    rank: Number(r.rank),
    xp: Number(r.xp),
  }));
}

export async function isOnLeaderboard(): Promise<boolean> {
  if (!configured()) return false;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("privacy_settings")
    .select("leaderboard_visible")
    .maybeSingle();
  return Boolean(data?.leaderboard_visible);
}
