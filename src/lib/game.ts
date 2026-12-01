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

/** The date `days` after a YYYY-MM-DD date (negative goes back). */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export interface StreakDay {
  date: string;
  /** Short weekday name, e.g. "Mon". */
  label: string;
  /** Part of the current streak (counted, or covered by a freeze). */
  done: boolean;
  isToday: boolean;
}

/**
 * The last seven days ending today, marking the ones inside the current
 * streak. A broken streak (more missed days than freezes) marks none.
 */
export function streakWeek(
  stats: { currentStreak: number; lastCountedLocalDate: string | null },
  today: string,
  state: StreakState,
): StreakDay[] {
  const alive =
    state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen";
  const last = stats.lastCountedLocalDate;
  const first = alive && last ? addDays(last, -(stats.currentStreak - 1)) : null;
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const label = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(
      new Date(`${date}T00:00:00Z`),
    );
    const done = first !== null && last !== null && date >= first && date <= last;
    return { date, label, done, isToday: date === today };
  });
}

/** XP earned on each local day for the `days` days ending today (oldest first). */
export function dailyXp(
  entries: { amount: number; created_at: string }[],
  timeZone: string,
  today: string,
  days: number,
): { date: string; xp: number }[] {
  const totals = new Map<string, number>();
  for (const e of entries) {
    const d = localDate(new Date(e.created_at), timeZone);
    totals.set(d, (totals.get(d) ?? 0) + e.amount);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return { date, xp: totals.get(date) ?? 0 };
  });
}
