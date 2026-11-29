import { z } from "zod";
import { ADULT_AGE, MIN_AGE, ageInYears } from "@/lib/age";
import { isValidTimeZone } from "@/lib/timezones";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long.")
  .pipe(z.email("Enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[a-zA-Z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const signUpSchema = z.object({ email: emailSchema, password: passwordSchema });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "The passwords do not match.",
  });

export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "support",
  "help",
  "staff",
  "mentor",
  "judge",
  "moderator",
  "system",
  "security",
  "api",
  "auth",
  "settings",
  "dashboard",
  "skilio",
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters.")
  .max(30, "Use at most 30 characters.")
  .regex(/^[a-z0-9_]+$/, "Use only letters, numbers and underscores.")
  .refine((v) => !RESERVED_USERNAMES.has(v), "This username is reserved.");

export const displayNameSchema = z
  .string()
  .trim()
  .max(60, "Use at most 60 characters.")
  .transform((v) => (v === "" ? null : v));

export const timezoneSchema = z
  .string()
  .trim()
  .refine(isValidTimeZone, "Choose a time zone from the list.");

const dateOfBirthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth.")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) && v > "1900-01-01";
  }, "Enter a real date.")
  .refine((v) => ageInYears(v) >= 0, "That date is in the future.");

export const onboardingSchema = z
  .object({
    username: usernameSchema,
    displayName: displayNameSchema,
    dateOfBirth: dateOfBirthSchema,
    timezone: timezoneSchema,
    accountType: z.enum(["learner", "client"], "Choose how you will use the platform."),
  })
  .refine((v) => v.accountType !== "client" || ageInYears(v.dateOfBirth) >= ADULT_AGE, {
    path: ["accountType"],
    message: "Client accounts are for people aged 18 or over.",
  });

/** Under the minimum age: handled separately so no data is stored. */
export function isUnderMinimumAge(dateOfBirth: string, today = new Date()): boolean {
  return ageInYears(dateOfBirth, today) < MIN_AGE;
}

export const profileSchema = z.object({
  displayName: displayNameSchema,
  bio: z
    .string()
    .trim()
    .max(500, "Use at most 500 characters.")
    .transform((v) => (v === "" ? null : v)),
});

export const privacySchema = z.object({
  leaderboardVisible: z.boolean(),
});

export const roleSchema = z.enum(["mentor", "judge", "admin"]);
export type AppRole = z.infer<typeof roleSchema>;

export const setRoleSchema = z.object({
  userId: z.uuid(),
  role: roleSchema,
  grant: z.enum(["true", "false"]).transform((v) => v === "true"),
});

/** Turn Zod issues into { field: firstMessage } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
