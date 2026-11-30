import { z } from "zod";

/** https://github.com/<owner>/<repo> (same rule as the database check). */
export const GITHUB_REPO_URL =
  /^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}\/?$/;

export function isGithubRepoUrl(url: string): boolean {
  return GITHUB_REPO_URL.test(url) && !/\/\.\.?\/?$/.test(url);
}

/** A repo, or a pull request / commit / issue / file inside one. */
export function isGithubLink(url: string): boolean {
  return isGithubRepoUrl(url.replace(/\/(pull|commit|issues|tree|blob)\/.*$/, ""));
}

const trimmed = (max: number, message: string) => z.string().trim().max(max, message);

export const teamSchema = z.object({
  name: trimmed(60, "Use 60 characters or fewer.").min(
    2,
    "Give the team a name (at least 2 characters).",
  ),
  description: trimmed(500, "Use 500 characters or fewer."),
});

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, "Enter a username (3-30 letters, numbers or _).");

export const taskSchema = z.object({
  title: trimmed(140, "Use 140 characters or fewer.").min(1, "Give the task a title."),
  assignee: z.union([z.uuid(), z.literal("")]),
});

export const messageSchema = trimmed(2000, "Messages can be 2,000 characters at most.").min(
  1,
  "Write a message first.",
);

export const repoSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  projectId: z.union([z.uuid(), z.literal("")]),
});

export const contributionSchema = z.object({
  projectId: z.uuid("Choose a project or hackathon."),
  title: trimmed(140, "Use 140 characters or fewer.").min(1, "Say what you did."),
  description: trimmed(2000, "Use 2,000 characters or fewer."),
  link: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || isGithubLink(v),
      "Use a GitHub link (repository, pull request or commit).",
    ),
});

export const submitProjectSchema = z.object({
  projectId: z.uuid(),
  teamId: z.union([z.uuid(), z.literal("")]),
  repoUrl: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  notes: trimmed(4000, "Use 4,000 characters or fewer."),
});

export const reviewSchema = z.object({
  submissionId: z.uuid(),
  comments: trimmed(4000, "Use 4,000 characters or fewer."),
  scores: z.record(
    z.uuid(),
    z.object({
      score: z.number().int().min(0).max(4),
      comment: trimmed(1000, "Use 1,000 characters or fewer."),
    }),
  ),
});
