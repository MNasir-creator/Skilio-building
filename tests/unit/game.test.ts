import { describe, expect, it } from "vitest";
import {
  addDays,
  dailyXp,
  daysBetween,
  levelForPoints,
  levelProgress,
  localDate,
  pointsForLevel,
  streakState,
  streakWeek,
} from "@/lib/game";

describe("levels (SPEC: points for level L = 5 × L × (L − 1))", () => {
  it.each([
    [0, 1],
    [9, 1],
    [10, 2],
    [29, 2],
    [30, 3],
    [99, 4],
    [100, 5],
    [101, 5],
    [659, 11],
    [660, 12],
    [661, 12],
    [2999, 24],
    [3000, 25],
    [3001, 25],
  ])("%i points is level %i", (points, level) => {
    expect(levelForPoints(points)).toBe(level);
  });

  it("matches the level table in the spec", () => {
    expect(pointsForLevel(1)).toBe(0);
    expect(pointsForLevel(2)).toBe(10);
    expect(pointsForLevel(3)).toBe(30);
    expect(pointsForLevel(5)).toBe(100);
    expect(pointsForLevel(12)).toBe(660);
    expect(pointsForLevel(25)).toBe(3000);
  });

  it("is exact for every level up to 1000 (no floating-point slips)", () => {
    for (let level = 1; level <= 1000; level += 1) {
      const start = pointsForLevel(level);
      expect(levelForPoints(start)).toBe(level);
      if (start > 0) expect(levelForPoints(start - 1)).toBe(level - 1);
    }
  });

  it("points are floor(XP / 10), and progress is shown within the level", () => {
    expect(levelProgress(999)).toMatchObject({
      points: 99,
      level: 4,
      levelStart: 60,
      nextLevelAt: 100,
      percent: 97,
    });
    expect(levelProgress(1000)).toMatchObject({ points: 100, level: 5, percent: 0 });
    expect(levelProgress(6600)).toMatchObject({ level: 12 });
    expect(levelProgress(30000)).toMatchObject({ level: 25 });
    expect(levelProgress(-5)).toMatchObject({ xp: 0, level: 1 });
  });

  it("follows edited game settings", () => {
    expect(levelProgress(100, { xpPerPoint: 1, levelFactor: 5 }).level).toBe(5);
    expect(levelForPoints(200, 10)).toBe(5);
  });
});

describe("local dates and time zones", () => {
  const instant = new Date("2026-03-01T10:30:00Z");

  it("uses the learner's time zone for the date", () => {
    expect(localDate(instant, "UTC")).toBe("2026-03-01");
    expect(localDate(instant, "Pacific/Kiritimati")).toBe("2026-03-02"); // UTC+14
    expect(localDate(instant, "Etc/GMT+12")).toBe("2026-02-28"); // UTC-12
    expect(localDate(instant, "Asia/Kolkata")).toBe("2026-03-01");
  });

  it("handles local midnight exactly", () => {
    // 18:30Z is midnight in India (UTC+5:30).
    expect(localDate(new Date("2026-03-01T18:29:59Z"), "Asia/Kolkata")).toBe("2026-03-01");
    expect(localDate(new Date("2026-03-01T18:30:00Z"), "Asia/Kolkata")).toBe("2026-03-02");
  });

  it("handles daylight-saving changes (a 23-hour day is still one day)", () => {
    expect(localDate(new Date("2026-03-08T07:59:00Z"), "America/New_York")).toBe("2026-03-08");
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
  });

  it("counts days across months and leap years", () => {
    expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
  });
});

describe("streak state today (missed days and freezes)", () => {
  const base = {
    currentStreak: 9,
    longestStreak: 12,
    freezes: 0,
    lastCountedLocalDate: "2026-05-10",
  };

  it("no streak yet", () => {
    expect(
      streakState({ ...base, currentStreak: 0, lastCountedLocalDate: null }, "2026-05-10"),
    ).toEqual({
      kind: "none",
    });
  });

  it("already counted today", () => {
    expect(streakState(base, "2026-05-10")).toEqual({ kind: "done-today", streak: 9 });
  });

  it("yesterday counted: keep going today", () => {
    expect(streakState(base, "2026-05-11")).toEqual({ kind: "keep-going", streak: 9 });
  });

  it("one missed day with a freeze: saved by the freeze", () => {
    expect(streakState({ ...base, freezes: 1 }, "2026-05-12")).toEqual({
      kind: "frozen",
      streak: 9,
      freezesNeeded: 1,
    });
  });

  it("two missed days need two freezes", () => {
    expect(streakState({ ...base, freezes: 2 }, "2026-05-13")).toMatchObject({
      kind: "frozen",
      freezesNeeded: 2,
    });
    expect(streakState({ ...base, freezes: 1 }, "2026-05-13")).toEqual({
      kind: "broken",
      longest: 12,
    });
  });

  it("one missed day with no freezes: broken", () => {
    expect(streakState(base, "2026-05-12")).toEqual({ kind: "broken", longest: 12 });
  });

  it("a date before the last counted day (time zone change) is not a new day", () => {
    expect(streakState(base, "2026-05-09")).toEqual({ kind: "done-today", streak: 9 });
  });
});

describe("streak week and activity map", () => {
  const base = { longestStreak: 9, freezes: 1 };

  it("adds days across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("marks the days of a live streak, ending today", () => {
    const stats = { ...base, currentStreak: 3, lastCountedLocalDate: "2026-06-15" };
    const week = streakWeek(stats, "2026-06-15", streakState(stats, "2026-06-15"));
    expect(week).toHaveLength(7);
    expect(week.map((d) => d.done)).toEqual([false, false, false, false, true, true, true]);
    expect(week.at(-1)).toMatchObject({ date: "2026-06-15", isToday: true, label: "Mon" });
  });

  it("keeps yesterday's streak but leaves today open", () => {
    const stats = { ...base, currentStreak: 2, lastCountedLocalDate: "2026-06-14" };
    const week = streakWeek(stats, "2026-06-15", streakState(stats, "2026-06-15"));
    expect(week.map((d) => d.done)).toEqual([false, false, false, false, true, true, false]);
  });

  it("marks nothing when the streak is broken", () => {
    const stats = { ...base, currentStreak: 5, lastCountedLocalDate: "2026-06-01" };
    const week = streakWeek(stats, "2026-06-15", streakState(stats, "2026-06-15"));
    expect(week.every((d) => !d.done)).toBe(true);
  });

  it("sums XP per local day in the learner's time zone", () => {
    const rows = [
      { amount: 30, created_at: "2026-06-14T23:30:00Z" }, // 15 June in Tokyo
      { amount: 10, created_at: "2026-06-15T01:00:00Z" },
      { amount: 20, created_at: "2026-06-13T10:00:00Z" },
    ];
    const days = dailyXp(rows, "Asia/Tokyo", "2026-06-15", 3);
    expect(days).toEqual([
      { date: "2026-06-13", xp: 20 },
      { date: "2026-06-14", xp: 0 },
      { date: "2026-06-15", xp: 40 },
    ]);
  });
});
