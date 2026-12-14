// @vitest-environment node
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coverImageFor, tutorialCourses } from "@/config/courses";

describe("course banner pictures", () => {
  it("gives every course a banner file that exists in public/", () => {
    for (const c of tutorialCourses) {
      expect(c.cover).toMatch(/^\/covers\/[a-z]+-1280\.webp$/);
      expect(existsSync(path.join(process.cwd(), "public", c.cover))).toBe(true);
    }
  });

  it("finds the same banner from the course slug and its learning-path slug", () => {
    expect(coverImageFor("python-tutorial")).toBe("/covers/python-1280.webp");
    expect(coverImageFor("python")).toBe("/covers/python-1280.webp");
    expect(coverImageFor("numpy")).toBe("/covers/numpy-1280.webp");
    expect(coverImageFor("pandas")).toBe("/covers/pandas-1280.webp");
    expect(coverImageFor("cpp")).toBe("/covers/cpp-1280.webp");
    expect(coverImageFor("cpp-tutorial")).toBe("/covers/cpp-1280.webp");
    expect(coverImageFor("statistics")).toBe("/covers/statistics-1280.webp");
    expect(coverImageFor("sql-tutorial")).toBe("/covers/sql-1280.webp");
    expect(coverImageFor("data-visualization")).toBe("/covers/dataviz-1280.webp");
    expect(coverImageFor("machine-learning-tutorial")).toBe("/covers/ml-1280.webp");
  });

  it("has no banner for an unknown slug, so the generated cover is drawn", () => {
    expect(coverImageFor("rust")).toBeUndefined();
    expect(coverImageFor("")).toBeUndefined();
  });

  it("uses a different picture for each course", () => {
    const covers = tutorialCourses.map((c) => c.cover);
    expect(new Set(covers).size).toBe(covers.length);
  });
});
