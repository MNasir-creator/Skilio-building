import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tutorialCourses } from "@/config/courses";
import { loadTutorials, stableId } from "../../scripts/tutorials.mjs";

type Course = {
  course: { slug: string };
  pages: {
    slug: string;
    title: string;
    body: string;
    quiz: { options: unknown[]; correct: string[] }[];
  }[];
};

const courses = loadTutorials() as Course[];
const seed = readFileSync(
  join(__dirname, "..", "..", "supabase", "seeds", "tutorials.sql"),
  "utf8",
);

describe("tutorial content", () => {
  it("has every course, in tab order", () => {
    expect(courses.map((c) => c.course.slug)).toEqual(tutorialCourses.map((c) => c.slug));
  });

  it("every page has a body and at least two quiz questions", () => {
    for (const c of courses) {
      expect(c.pages.length).toBeGreaterThanOrEqual(8);
      for (const p of c.pages) {
        expect(p.body.length, p.slug).toBeGreaterThan(300);
        expect(p.quiz.length, p.slug).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("quiz options never contain the word 'correct' (the database test forbids it)", () => {
    for (const c of courses) {
      for (const p of c.pages) {
        for (const q of p.quiz) expect(JSON.stringify(q.options), p.slug).not.toMatch(/correct/i);
      }
    }
  });

  it("page slugs are unique across courses", () => {
    const slugs = courses.flatMap((c) => c.pages.map((p) => p.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("stable ids do not change between runs", () => {
    expect(stableId("lesson:python-intro")).toBe(stableId("lesson:python-intro"));
    expect(stableId("lesson:python-intro")).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it("the generated seed is up to date (run npm run content:build)", () => {
    for (const c of courses) {
      for (const p of c.pages) {
        expect(seed, `${p.slug} missing from seed`).toContain(stableId(`lesson:${p.slug}`));
        expect(seed).toContain(p.body.slice(0, 80));
      }
    }
  });
});
