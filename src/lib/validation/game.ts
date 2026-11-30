import { z } from "zod";

/** Allowed range for each game setting. Keys not listed here cannot be edited. */
export const GAME_SETTING_LIMITS: Record<string, { min: number; max: number }> = {
  "xp.lesson_completed": { min: 0, max: 10000 },
  "xp.quiz_passed": { min: 0, max: 10000 },
  "xp.problem_easy": { min: 0, max: 10000 },
  "xp.problem_medium": { min: 0, max: 10000 },
  "xp.problem_hard": { min: 0, max: 10000 },
  "xp.guided_project": { min: 0, max: 100000 },
  "xp.real_project": { min: 0, max: 100000 },
  "xp.streak_bonus": { min: 0, max: 10000 },
  "streak.bonus_every": { min: 1, max: 365 },
  "streak.freeze_every": { min: 1, max: 365 },
  "streak.max_freezes": { min: 0, max: 10 },
  "streak.timezone_cooldown_days": { min: 0, max: 365 },
  "points.xp_per_point": { min: 1, max: 1000 },
  "level.factor": { min: 1, max: 1000 },
  "medal.bronze_level": { min: 1, max: 1000 },
  "medal.silver_level": { min: 1, max: 1000 },
  "medal.silver_projects": { min: 0, max: 100 },
  "medal.gold_level": { min: 1, max: 1000 },
  "medal.gold_projects": { min: 0, max: 100 },
  // Premium prices apply to new checkouts only (in US cents).
  "premium.price_monthly_cents": { min: 100, max: 100000 },
  "premium.price_yearly_cents": { min: 100, max: 1000000 },
  "ai.daily_messages": { min: 0, max: 1000 },
  "ai.monthly_messages": { min: 0, max: 10000 },
  "ai.monthly_budget_cents": { min: 0, max: 10000000 },
  "ai.hints_before_answer": { min: 0, max: 10 },
  "leads.monthly_views": { min: 0, max: 10000 },
  "leads.removal_days": { min: 1, max: 30 },
};

/** Changing these changes existing totals or medals, so every learner is recalculated. */
export const REBUILD_ON_CHANGE = new Set([
  "points.xp_per_point",
  "level.factor",
  "medal.bronze_level",
  "medal.silver_level",
  "medal.silver_projects",
  "medal.gold_level",
  "medal.gold_projects",
]);

export const gameSettingSchema = z
  .object({
    key: z.string().refine((k) => k in GAME_SETTING_LIMITS, "Unknown setting."),
    value: z.coerce.number({ message: "Enter a whole number." }).int("Enter a whole number."),
  })
  .superRefine((v, ctx) => {
    const limits = GAME_SETTING_LIMITS[v.key];
    if (limits && (v.value < limits.min || v.value > limits.max)) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: `Enter a number from ${limits.min} to ${limits.max}.`,
      });
    }
  });
