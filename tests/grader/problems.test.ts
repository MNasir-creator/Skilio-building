import { describe, expect, it } from "vitest";
import { loadProblems } from "../../scripts/problems.mjs";
import { grade } from "@/server/grading/grade";
import { testGrader } from "./backend";

const grader = testGrader();
const problems = loadProblems();

function input(p: (typeof problems)[number], code: string) {
  return {
    code,
    functionName: p.functionName,
    timeLimitMs: p.timeLimitMs,
    memoryMb: p.memoryMb,
    compare: p.compare,
    tests: [
      ...p.samples.map((t: { args: unknown[]; expected: unknown }) => ({ hidden: false, ...t })),
      ...p.hidden.map((t: { args: unknown[]; expected: unknown }) => ({ hidden: true, ...t })),
    ],
  } as Parameters<typeof grade>[0];
}

describe(`sample problems (grader: ${grader.name})`, () => {
  it("has 155 problems", () => expect(problems).toHaveLength(155));

  it("every problem has a written explanation", () => {
    for (const p of problems) expect(p.explanation.length, p.slug).toBeGreaterThanOrEqual(200);
  });

  for (const p of problems) {
    it(`${p.slug}: the reference solution is accepted`, async () => {
      const v = await grade(input(p, p.solution), grader);
      expect(v.results.filter((r) => r.status !== "passed")).toEqual([]);
      expect(v.status).toBe("accepted");
      expect(v.passed).toBe(v.total);
    });

    it(`${p.slug}: the starter code is not accepted`, async () => {
      const v = await grade(input(p, p.starter), grader);
      expect(v.status).not.toBe("accepted");
      expect(v.passed).toBeLessThan(v.total);
    });
  }
});
