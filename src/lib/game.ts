/**
 * Game maths for display. The database decides and stores the real values
 * (private.level_for_points, record_streak_day); these mirror them so pages can
 * show progress bars and today's streak state. Tests keep the two in step.
 */

export interface LevelSettings {
  xpPerPoint: number;
  levelFactor: number;
}

export const DEFAULT_LEVEL_SETTINGS: LevelSettings = { xpPerPoint: 10, levelFactor: 5 };

/** Points needed to reach level L: factor × L × (L − 1). */
export function pointsForLevel(level: number, factor = DEFAULT_LEVEL_SETTINGS.levelFactor): number {
  return factor * level * (level - 1);
}

/** Largest L with factor × L × (L − 1) ≤ points (level 1 at 0 points). */
export function levelForPoints(
  points: number,
  factor = DEFAULT_LEVEL_SETTINGS.levelFactor,
): number {
  if (!(points > 0) || !(factor > 0)) return 1;
  let level = Math.floor((1 + Math.sqrt(1 + (4 * points) / factor)) / 2);
  while (pointsForLevel(level, factor) > points) level -= 1;
  while (pointsForLevel(level + 1, factor) <= points) level += 1;
  return Math.max(level, 1);
}

export interface LevelProgress {
  xp: number;
  points: number;
  level: number;
  /** Points at the start of this level and at the next one. */
  levelStart: number;
  nextLevelAt: number;
  /** 0–100, share of the way from this level to the next. */
  percent: number;
}

export function levelProgress(
  xp: number,
  settings: LevelSettings = DEFAULT_LEVEL_SETTINGS,
): LevelProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  const points = Math.floor(safeXp / settings.xpPerPoint);
  const level = levelForPoints(points, settings.levelFactor);
  const levelStart = pointsForLevel(level, settings.levelFactor);
  const nextLevelAt = pointsForLevel(level + 1, settings.levelFactor);
  const percent = Math.min(
    100,
    Math.floor((100 * (points - levelStart)) / (nextLevelAt - levelStart)),
  );
  return { xp: safeXp, points, level, levelStart, nextLevelAt, percent };
}

/** The calendar date (YYYY-MM-DD) at `at` in an IANA time zone. */
export function localDate(at: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Whole days from date a to date b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export type StreakState =
  | { kind: "none" }
  | { kind: "done-today"; streak: number }
  | { kind: "keep-going"; streak: number }
  | { kind: "frozen"; streak: number; freezesNeeded: number }
  | { kind: "broken"; longest: number };

/**
 * What the streak looks like today, before the learner does anything.
 * Missed days are only charged to freezes when the learner next comes back
 * (that is when the database records them), so this is a preview of that.
 */
export function streakState(
  stats: {
    currentStreak: number;
    longestStreak: number;
    freezes: number;
    lastCountedLocalDate: string | null;
  },
  today: string,
): StreakState {
  if (!stats.lastCountedLocalDate || stats.currentStreak === 0) return { kind: "none" };
  const gap = daysBetween(stats.lastCountedLocalDate, today);
  if (gap <= 0) return { kind: "done-today", streak: stats.currentStreak };
  if (gap === 1) return { kind: "keep-going", streak: stats.currentStreak };
  const missed = gap - 1;
  if (missed <= stats.freezes)
    return { kind: "frozen", streak: stats.currentStreak, freezesNeeded: missed };
  return { kind: "broken", longest: stats.longestStreak };
}
