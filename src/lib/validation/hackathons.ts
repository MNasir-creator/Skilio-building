import { z } from "zod";
import { isGithubRepoUrl } from "@/lib/validation/teams";

const text = (max: number, message: string) => z.string().trim().max(max, message);
const local = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time.");

export const hackathonSchema = z
  .object({
    title: text(120, "Use 120 characters or fewer.").min(3, "Give the hackathon a title."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes.")
      .max(80),
    organizerName: text(80, "Use 80 characters or fewer.").min(2, "Who is organising it?"),
    summary: text(300, "Use 300 characters or fewer."),
    briefMd: text(30000, "The brief is too long."),
    prizesMd: text(5000, "The prizes text is too long."),
    registrationOpens: local,
    registrationCloses: local,
    submissionDeadline: local,
    allowSolo: z.boolean(),
    minTeamSize: z.coerce.number().int().min(1).max(10),
    maxTeamSize: z.coerce.number().int().min(1).max(10),
  })
  .refine((v) => v.registrationOpens < v.registrationCloses, {
    path: ["registrationCloses"],
    message: "Registration must close after it opens.",
  })
  .refine((v) => v.registrationCloses <= v.submissionDeadline, {
    path: ["submissionDeadline"],
    message: "The submission deadline cannot be before registration closes.",
  })
  .refine((v) => v.minTeamSize <= v.maxTeamSize, {
    path: ["maxTeamSize"],
    message: "The largest team size must be at least the smallest.",
  });

export const criteriaSchema = z
  .array(
    z.object({
      title: text(120, "Use 120 characters or fewer.").min(1, "Each criterion needs a title."),
      description: text(1000, "Use 1,000 characters or fewer."),
      weight: z.coerce.number().int().min(1).max(10),
    }),
  )
  .min(1, "Add at least one criterion.")
  .max(10, "Use at most 10 criteria.");

export const announcementSchema = z.object({
  title: text(140, "Use 140 characters or fewer.").min(1, "Give it a title."),
  body: text(5000, "Use 5,000 characters or fewer."),
});

export const entrySchema = z.object({
  repoUrl: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  demoUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 300),
      "Use an https:// link.",
    ),
  description: text(4000, "Use 4,000 characters or fewer."),
});

export const judgeScoresSchema = z.record(z.uuid(), z.number().int().min(0).max(4));

export type HackathonPhase =
  "upcoming" | "registration" | "building" | "judging" | "results" | "cancelled" | "unpublished";

/** Where an event is in its timeline right now (display only; the database enforces it). */
export function hackathonPhase(
  h: {
    status: string;
    registration_opens_at: string;
    registration_closes_at: string;
    submission_deadline: string;
  },
  now: Date = new Date(),
): HackathonPhase {
  if (h.status === "results_published") return "results";
  if (h.status === "cancelled") return "cancelled";
  if (h.status !== "published") return "unpublished";
  const t = now.getTime();
  if (t < Date.parse(h.registration_opens_at)) return "upcoming";
  if (t < Date.parse(h.registration_closes_at)) return "registration";
  if (t < Date.parse(h.submission_deadline)) return "building";
  return "judging";
}

/** True once the submission deadline has passed (display only; SQL decides with its own clock). */
export function isPastDeadline(h: { submission_deadline: string }, now: Date = new Date()) {
  return now.getTime() >= Date.parse(h.submission_deadline);
}
