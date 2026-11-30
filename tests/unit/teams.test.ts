import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projectSeedSql } from "../../scripts/build-project-seed.mjs";
import { loadProjects } from "../../scripts/projects.mjs";
import {
  contributionSchema,
  isGithubLink,
  isGithubRepoUrl,
  repoSchema,
  reviewSchema,
  submitProjectSchema,
  teamSchema,
  usernameSchema,
} from "@/lib/validation/teams";

const root = join(__dirname, "..", "..");

// The same cases are checked against the database rule in 05_projects_teams.test.sql.
export const REPO_CASES: [string, boolean][] = [
  ["https://github.com/skilio-dev/data-app", true],
  ["https://github.com/a/b/", true],
  ["https://github.com/A1/repo.name_2", true],
  ["http://github.com/a/b", false],
  ["https://gitlab.com/a/b", false],
  ["https://github.com/a", false],
  ["https://github.com/a/b/c", false],
  ["https://github.com/-bad/b", false],
  ["https://github.com/a/..", false],
  ["https://github.com.evil.example/a/b", false],
  ["javascript:alert(1)//github.com/a/b", false],
  ["https://github.com/a/b?x=1", false],
];

describe("GitHub links", () => {
  it.each(REPO_CASES)("%s → %s", (url, ok) => {
    expect(isGithubRepoUrl(url)).toBe(ok);
  });

  it("contribution links may point inside a repository", () => {
    expect(isGithubLink("https://github.com/team/app/pull/12")).toBe(true);
    expect(isGithubLink("https://github.com/team/app/commit/abc123")).toBe(true);
    expect(isGithubLink("https://example.com/team/app/pull/12")).toBe(false);
  });
});

describe("team and project input", () => {
  it("validates team names", () => {
    expect(teamSchema.safeParse({ name: "  Data crew  ", description: "" }).data?.name).toBe(
      "Data crew",
    );
    expect(teamSchema.safeParse({ name: "x", description: "" }).success).toBe(false);
    expect(teamSchema.safeParse({ name: "a".repeat(61), description: "" }).success).toBe(false);
  });

  it("normalises usernames for invites", () => {
    expect(usernameSchema.parse(" Mate_B2 ")).toBe("mate_b2");
    expect(usernameSchema.safeParse("no spaces").success).toBe(false);
  });

  it("refuses non-GitHub repositories and links", () => {
    expect(repoSchema.safeParse({ url: "https://bitbucket.org/a/b", projectId: "" }).success).toBe(
      false,
    );
    expect(
      contributionSchema.safeParse({
        projectId: "3f1b6a4e-0000-4000-8000-000000000001",
        title: "Did it",
        description: "",
        link: "https://evil.example",
      }).success,
    ).toBe(false);
    expect(
      submitProjectSchema.safeParse({
        projectId: "3f1b6a4e-0000-4000-8000-000000000001",
        teamId: "",
        repoUrl: "https://github.com/me/project",
        notes: "",
      }).success,
    ).toBe(true);
  });

  it("review scores are whole numbers from 0 to 4", () => {
    const id = "3f1b6a4e-0000-4000-8000-000000000001";
    const base = { submissionId: id, comments: "" };
    expect(
      reviewSchema.safeParse({ ...base, scores: { [id]: { score: 4, comment: "" } } }).success,
    ).toBe(true);
    expect(
      reviewSchema.safeParse({ ...base, scores: { [id]: { score: 5, comment: "" } } }).success,
    ).toBe(false);
    expect(
      reviewSchema.safeParse({ ...base, scores: { [id]: { score: 2.5, comment: "" } } }).success,
    ).toBe(false);
    expect(
      reviewSchema.safeParse({ ...base, scores: { "not-a-uuid": { score: 2, comment: "" } } })
        .success,
    ).toBe(false);
  });
});

describe("project content", () => {
  it("loads the two sample projects with rubrics", () => {
    const projects = loadProjects();
    expect(projects.map((p: { slug: string }) => p.slug)).toEqual([
      "sales-summary",
      "city-weather-report",
    ]);
    const team = projects.find((p: { teamAllowed: boolean }) => p.teamAllowed);
    expect(team?.kind).toBe("real_world");
    for (const p of projects) expect(p.rubric.length).toBeGreaterThan(0);
  });

  it("the generated project seed is up to date (run npm run content:build)", () => {
    expect(readFileSync(join(root, "supabase", "seeds", "projects.sql"), "utf8")).toBe(
      projectSeedSql(),
    );
  });
});
