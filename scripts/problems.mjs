// Loads coding problems from content/problems/** and validates them.
// Shared by the seed builder and the tests.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { stableId } from "./tutorials.mjs";

export const PROBLEMS_DIR = join(import.meta.dirname, "..", "content", "problems");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FUNCTION = /^[a-z_][a-z0-9_]{0,59}$/;
const DIFFICULTIES = ["easy", "medium", "hard"];

function fail(where, message) {
  throw new Error(`${where}: ${message}`);
}

export function loadProblems(dir = PROBLEMS_DIR) {
  const folders = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{2}-/.test(d.name))
    .map((d) => d.name)
    .sort();
  const seen = new Set();
  return folders.map((folder, index) => {
    const base = join(dir, folder);
    const read = (f) => readFileSync(join(base, f), "utf8");
    const slug = folder.replace(/^\d{2}-/, "");
    if (!SLUG.test(slug)) fail(folder, `bad slug ${slug}`);
    if (seen.has(slug)) fail(folder, `duplicate slug ${slug}`);
    seen.add(slug);
    const meta = JSON.parse(read("problem.json"));
    const tests = JSON.parse(read("tests.json"));
    const statement = read("statement.md").trim();
    if (typeof meta.title !== "string" || !meta.title.trim() || meta.title.length > 120)
      fail(folder, "title is required (max 120 characters)");
    if (typeof meta.summary !== "string" || meta.summary.length > 300)
      fail(folder, "summary is required (max 300 characters)");
    if (!DIFFICULTIES.includes(meta.difficulty))
      fail(folder, "difficulty must be easy, medium or hard");
    if (!FUNCTION.test(meta.function ?? ""))
      fail(folder, "function must be a lowercase Python name");
    if (
      !Number.isInteger(meta.time_limit_ms) ||
      meta.time_limit_ms < 100 ||
      meta.time_limit_ms > 10000
    )
      fail(folder, "time_limit_ms must be 100-10000");
    if (!Number.isInteger(meta.memory_mb) || meta.memory_mb < 64 || meta.memory_mb > 1024)
      fail(folder, "memory_mb must be 64-1024");
    if (/<\/?(script|iframe|style|object|embed)\b/i.test(statement))
      fail(folder, "raw HTML is not allowed");
    for (const kind of ["samples", "hidden"]) {
      if (!Array.isArray(tests[kind]) || tests[kind].length === 0)
        fail(folder, `needs ${kind} tests`);
      tests[kind].forEach((t, i) => {
        if (!Array.isArray(t.args) || !("expected" in t))
          fail(folder, `${kind}[${i}] needs args and expected`);
      });
    }
    return {
      folder,
      slug,
      id: stableId(`problem:${slug}`),
      position: index + 1,
      title: meta.title.trim(),
      summary: meta.summary.trim(),
      topic: String(meta.topic ?? "Python"),
      skill:
        { numpy: "numpy", pandas: "pandas", "c++": "cpp" }[
          String(meta.topic ?? "").toLowerCase()
        ] ?? "python",
      difficulty: meta.difficulty,
      functionName: meta.function,
      timeLimitMs: meta.time_limit_ms,
      memoryMb: meta.memory_mb,
      compare: meta.compare ?? {},
      statement,
      starter: read("starter.py"),
      solution: read("solution.py"),
      samples: tests.samples,
      hidden: tests.hidden,
    };
  });
}
