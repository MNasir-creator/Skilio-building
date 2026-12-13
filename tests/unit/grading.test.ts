import { describe, expect, it } from "vitest";
import { graderFilesSource } from "../../scripts/build-grader-files.mjs";
import { problemSeedSql } from "../../scripts/build-problem-seed.mjs";
import { loadProblems } from "../../scripts/problems.mjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { formatValue, valuesMatch, type JsonValue } from "@/lib/grading/values";
import { overallStatus } from "@/lib/grading/verdict";
import { grade, type GradeInput } from "@/server/grading/grade";
import { parseRunnerOutput } from "@/server/grading/parse";
import type { Grader, RunnerJob } from "@/server/grading/types";

const root = join(__dirname, "..", "..");
const opts = { float_tolerance: 1e-6, ignore_index: false };

describe("valuesMatch", () => {
  it("compares whole numbers exactly and decimals with tolerance", () => {
    expect(valuesMatch(700003, 700000, opts)).toBe(false);
    expect(valuesMatch(6, 6, opts)).toBe(true);
    expect(valuesMatch(0.3, 0.1 + 0.2, opts)).toBe(true);
    expect(valuesMatch(0.3, 0.31, opts)).toBe(false);
  });

  it("treats NaN as equal to NaN and keeps types apart", () => {
    const nan = { __float__: "nan" };
    expect(valuesMatch(nan, nan, opts)).toBe(true);
    expect(valuesMatch(nan, 0, opts)).toBe(false);
    expect(valuesMatch(true, 1, opts)).toBe(false);
    expect(valuesMatch("1", 1, opts)).toBe(false);
    expect(valuesMatch(null, 0, opts)).toBe(false);
  });

  it("compares lists in order and dicts by keys", () => {
    expect(valuesMatch([1, 2], [1, 2], opts)).toBe(true);
    expect(valuesMatch([1, 2], [2, 1], opts)).toBe(false);
    expect(valuesMatch([1, 2], [1, 2, 3], opts)).toBe(false);
    expect(valuesMatch({ a: 1, b: 2 }, { b: 2, a: 1 }, opts)).toBe(true);
    expect(valuesMatch({ a: 1 }, { a: 1, extra: 0 }, opts)).toBe(false);
  });

  it("compares DataFrames and Series, optionally ignoring the index", () => {
    const df = (index: JsonValue[]) => ({
      __dataframe__: { columns: ["a"], index, data: [[1], [2]] },
    });
    expect(valuesMatch(df([0, 1]), df([0, 1]), opts)).toBe(true);
    expect(valuesMatch(df([0, 1]), df([5, 6]), opts)).toBe(false);
    expect(valuesMatch(df([0, 1]), df([5, 6]), { ...opts, ignore_index: true })).toBe(true);
    const s = { __series__: { index: ["x"], data: [1.5] } };
    expect(valuesMatch(s, s, opts)).toBe(true);
    expect(valuesMatch(s, { __series__: { index: ["y"], data: [1.5] } }, opts)).toBe(false);
    expect(valuesMatch(s, [1.5], opts)).toBe(false);
  });

  it("formats values like Python", () => {
    expect(formatValue([1, "a", true, null])).toBe('[1, "a", True, None]');
    expect(formatValue({ __float__: "nan" })).toBe("nan");
  });
});

describe("overallStatus", () => {
  it("is accepted only when every test passed", () => {
    expect(overallStatus(["passed", "passed"])).toBe("accepted");
    expect(overallStatus(["passed", "time_limit", "wrong_answer"])).toBe("time_limit");
  });
});

/** A fake sandbox that returns whatever stdout we tell it to. */
function fakeGrader(make: (job: RunnerJob) => string): Grader {
  return { name: "fake", run: async (job) => ({ stdout: make(job) }) };
}

function frame(job: RunnerJob, results: unknown[]) {
  return `noise\n===SKILIO-BEGIN-${job.nonce}===\n${JSON.stringify({ results })}\n===SKILIO-END-${job.nonce}===\n`;
}

const input: GradeInput = {
  code: "def f(x): return x",
  functionName: "f",
  timeLimitMs: 1000,
  memoryMb: 128,
  tests: [
    { hidden: false, args: [1], expected: 1 },
    { hidden: true, args: [987654320], expected: 987654321 },
  ],
};

describe("grade() with an untrusted sandbox", () => {
  it("the server decides: correct values pass, wrong values fail", async () => {
    const ok = await grade(
      input,
      fakeGrader((job) =>
        frame(job, [
          { id: job.tests[0]!.id, status: "ok", value: 1, ms: 1 },
          { id: job.tests[1]!.id, status: "ok", value: 987654321, ms: 1 },
        ]),
      ),
    );
    expect(ok.status).toBe("accepted");
    const wrong = await grade(
      input,
      fakeGrader((job) =>
        frame(job, [
          { id: job.tests[0]!.id, status: "ok", value: 1, ms: 1 },
          { id: job.tests[1]!.id, status: "ok", value: 987654320, ms: 1 },
        ]),
      ),
    );
    expect(wrong.status).toBe("wrong_answer");
    expect(wrong.passed).toBe(1);
  });

  it("claims of passing are ignored: only values are read", async () => {
    const v = await grade(
      input,
      fakeGrader((job) =>
        frame(job, [
          { id: job.tests[0]!.id, status: "ok", value: 1, ms: 1, passed: true },
          { id: job.tests[1]!.id, status: "passed", ms: 1 },
        ]),
      ),
    );
    expect(v.status).not.toBe("accepted");
  });

  it("a block with the wrong nonce, wrong ids or missing tests is not graded", async () => {
    const forged = await grade(
      input,
      fakeGrader((job) =>
        frame({ ...job, nonce: "guess" }, [
          { id: job.tests[0]!.id, status: "ok", value: 1, ms: 1 },
          { id: job.tests[1]!.id, status: "ok", value: 987654321, ms: 1 },
        ]),
      ),
    );
    expect(forged.status).toBe("internal_error");
    const short = await grade(
      input,
      fakeGrader((job) => frame(job, [{ id: job.tests[0]!.id, status: "ok", value: 1, ms: 1 }])),
    );
    expect(short.status).toBe("internal_error");
    const swapped = await grade(
      input,
      fakeGrader((job) =>
        frame(job, [
          { id: job.tests[1]!.id, status: "ok", value: 987654321, ms: 1 },
          { id: job.tests[0]!.id, status: "ok", value: 1, ms: 1 },
        ]),
      ),
    );
    expect(swapped.status).toBe("internal_error");
    expect(
      (
        await grade(
          input,
          fakeGrader(() => "garbage"),
        )
      ).status,
    ).toBe("internal_error");
  });

  it("oversized sandbox output is not even parsed", () => {
    expect(parseRunnerOutput("x".repeat(3 * 1024 * 1024), "n", ["a"])).toBeNull();
  });

  it("the sandbox receives inputs only, with opaque ids", async () => {
    const jobs: RunnerJob[] = [];
    await grade(
      input,
      fakeGrader((job) => {
        jobs.push(job);
        return "";
      }),
    );
    const sent = JSON.stringify(jobs[0]);
    expect(sent).not.toContain("987654321");
    expect(sent).not.toContain("expected");
    expect(sent).not.toContain("hidden");
    expect(jobs[0]!.nonce).toMatch(/^[0-9a-f]{32}$/);
  });

  it("hidden tests are reported without inputs, outputs or errors", async () => {
    const v = await grade(
      input,
      fakeGrader((job) =>
        frame(job, [
          {
            id: job.tests[0]!.id,
            status: "runtime_error",
            error: "ValueError",
            message: "bad 1",
            ms: 1,
          },
          {
            id: job.tests[1]!.id,
            status: "runtime_error",
            error: "ValueError",
            message: "bad 987654320",
            ms: 1,
          },
        ]),
      ),
    );
    expect(v.results[0]).toMatchObject({ kind: "sample", error: "ValueError: bad 1" });
    expect(v.results[1]).toEqual({ kind: "hidden", n: 1, status: "runtime_error" });
    expect(JSON.stringify(v)).not.toContain("987654320");
  });
});

describe("problem content", () => {
  it("loads 155 valid problems, the first five in their original order", () => {
    const problems = loadProblems();
    const slugs = problems.map((p: { slug: string }) => p.slug);
    expect(slugs).toHaveLength(155);
    expect(new Set(slugs).size).toBe(155);
    expect(slugs.slice(0, 5)).toEqual([
      "sum-of-evens",
      "word-counts",
      "moving-average",
      "revenue-by-city",
      "monthly-growth",
    ]);
    const levels = (d: string) =>
      problems.filter((p: { difficulty: string }) => p.difficulty === d).length;
    expect([levels("easy"), levels("medium"), levels("hard")]).toEqual([58, 55, 42]);
  });

  it("every problem has a detailed explanation", () => {
    for (const p of loadProblems() as { slug: string; explanation: string }[]) {
      expect(p.explanation.length, p.slug).toBeGreaterThanOrEqual(200);
      expect(p.explanation, p.slug).toContain("## Full solution");
    }
  });

  it("the generated problem seed is up to date (run npm run content:build)", () => {
    expect(readFileSync(join(root, "supabase", "seeds", "problems.sql"), "utf8")).toBe(
      problemSeedSql(),
    );
  });

  it("the bundled grader files are up to date (run npm run content:build)", () => {
    expect(readFileSync(join(root, "src", "generated", "grader-files.ts"), "utf8")).toBe(
      graderFilesSource(),
    );
  });
});
