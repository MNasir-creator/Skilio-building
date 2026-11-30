import { describe, expect, it } from "vitest";
import {
  criteriaSchema,
  entrySchema,
  hackathonPhase,
  hackathonSchema,
} from "@/lib/validation/hackathons";

const base = {
  title: "Data Sprint",
  slug: "data-sprint",
  organizerName: "Acme",
  summary: "",
  briefMd: "",
  prizesMd: "",
  registrationOpens: "2026-12-01T09:00",
  registrationCloses: "2026-12-05T09:00",
  submissionDeadline: "2026-12-07T18:00",
  allowSolo: true,
  minTeamSize: 1,
  maxTeamSize: 4,
};

describe("hackathon input", () => {
  it("accepts a well-formed event", () => {
    expect(hackathonSchema.safeParse(base).success).toBe(true);
  });

  it("keeps the timeline in order", () => {
    expect(
      hackathonSchema.safeParse({ ...base, registrationCloses: "2026-11-30T09:00" }).success,
    ).toBe(false);
    expect(
      hackathonSchema.safeParse({ ...base, submissionDeadline: "2026-12-04T09:00" }).success,
    ).toBe(false);
    expect(hackathonSchema.safeParse({ ...base, minTeamSize: 5, maxTeamSize: 2 }).success).toBe(
      false,
    );
  });

  it("checks slugs, rubric and entry links", () => {
    expect(hackathonSchema.safeParse({ ...base, slug: "Bad Slug!" }).success).toBe(false);
    expect(criteriaSchema.safeParse([]).success).toBe(false);
    expect(
      criteriaSchema.safeParse([{ title: "Impact", description: "", weight: 11 }]).success,
    ).toBe(false);
    expect(
      entrySchema.safeParse({ repoUrl: "https://github.com/a/b", demoUrl: "", description: "" })
        .success,
    ).toBe(true);
    expect(
      entrySchema.safeParse({
        repoUrl: "https://github.com/a/b",
        demoUrl: "javascript:alert(1)",
        description: "",
      }).success,
    ).toBe(false);
  });
});

describe("hackathon phase (display)", () => {
  const h = {
    status: "published",
    registration_opens_at: "2026-12-01T09:00:00Z",
    registration_closes_at: "2026-12-05T09:00:00Z",
    submission_deadline: "2026-12-07T18:00:00Z",
  };
  it.each([
    ["2026-11-30T00:00:00Z", "upcoming"],
    ["2026-12-01T09:00:00Z", "registration"],
    ["2026-12-05T09:00:00Z", "building"],
    ["2026-12-07T18:00:00Z", "judging"],
  ])("at %s it is %s", (at, phase) => {
    expect(hackathonPhase(h, new Date(at))).toBe(phase);
  });
  it("results and drafts", () => {
    expect(hackathonPhase({ ...h, status: "results_published" })).toBe("results");
    expect(hackathonPhase({ ...h, status: "pending_review" })).toBe("unpublished");
  });
});
