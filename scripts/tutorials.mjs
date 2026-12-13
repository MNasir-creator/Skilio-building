// Loads tutorial content from content/tutorials/** and validates it.
// Shared by the seed builder and the unit tests.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

export const TUTORIALS_DIR = join(import.meta.dirname, "..", "content", "tutorials");
// New courses go at the end, so existing learning paths keep their positions.
export const COURSE_ORDER = [
  "python",
  "numpy",
  "pandas",
  "cpp",
  "statistics",
  "sql",
  "data-visualization",
  "machine-learning",
];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const OPTION_IDS = ["a", "b", "c", "d", "e", "f"];

/** Stable UUID (v5-style) from a name, so re-running the seed never duplicates rows. */
export function stableId(name) {
  const h = createHash("sha1").update(`skilio:${name}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function fail(file, message) {
  throw new Error(`${file}: ${message}`);
}

function parsePage(file, raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) fail(file, "missing YAML front matter");
  const meta = parseYaml(match[1]);
  const body = match[2].trim();
  for (const key of ["title", "summary", "chapter"]) {
    if (typeof meta[key] !== "string" || !meta[key].trim()) fail(file, `missing ${key}`);
  }
  if (meta.title.length > 120) fail(file, "title longer than 120 characters");
  if (meta.summary.length > 300) fail(file, "summary longer than 300 characters");
  const minutes = meta.minutes ?? 5;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240)
    fail(file, "minutes must be 1-240");
  if (/<\/?(script|iframe|style|object|embed)\b/i.test(body)) fail(file, "raw HTML is not allowed");
  if (body.length > 50000) fail(file, "page too long");

  const quiz = (meta.quiz ?? []).map((q, i) => {
    const where = `${file} quiz question ${i + 1}`;
    if (typeof q.q !== "string" || !q.q.trim()) fail(where, "missing q");
    if (!["single", "multiple"].includes(q.kind)) fail(where, "kind must be single or multiple");
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > OPTION_IDS.length) {
      fail(where, `needs 2-${OPTION_IDS.length} options`);
    }
    if (!Array.isArray(q.correct) || q.correct.length === 0)
      fail(where, "needs at least one correct index");
    for (const c of q.correct) {
      if (!Number.isInteger(c) || c < 0 || c >= q.options.length)
        fail(where, `correct index ${c} out of range`);
    }
    if (q.kind === "single" && q.correct.length !== 1)
      fail(where, "single questions have exactly one answer");
    return {
      prompt: q.q.trim(),
      kind: q.kind,
      options: q.options.map((text, j) => ({ id: OPTION_IDS[j], text: String(text) })),
      correct: q.correct.map((c) => OPTION_IDS[c]),
      explanation: String(q.explain ?? ""),
    };
  });
  return {
    title: meta.title.trim(),
    summary: meta.summary.trim(),
    chapter: meta.chapter.trim(),
    minutes,
    body,
    quiz,
  };
}

export function loadTutorials(dir = TUTORIALS_DIR) {
  const courses = [];
  const seenSlugs = new Set();
  for (const folder of COURSE_ORDER) {
    const base = join(dir, folder);
    const meta = JSON.parse(readFileSync(join(base, "course.json"), "utf8"));
    for (const s of [meta.path.slug, meta.course.slug])
      if (!SLUG.test(s)) fail(folder, `bad slug ${s}`);
    const files = readdirSync(base)
      .filter((f) => /^\d{2}-[a-z0-9-]+\.md$/.test(f))
      .sort();
    if (files.length === 0) fail(folder, "no pages");
    const pages = files.map((f, index) => {
      const slug = f.replace(/^\d{2}-/, "").replace(/\.md$/, "");
      if (!SLUG.test(slug)) fail(f, `bad slug ${slug}`);
      if (seenSlugs.has(slug)) fail(f, `duplicate slug ${slug}`);
      seenSlugs.add(slug);
      return {
        slug,
        position: index + 1,
        file: f,
        ...parsePage(`${folder}/${f}`, readFileSync(join(base, f), "utf8")),
      };
    });
    const chapters = [];
    for (const p of pages) if (!chapters.includes(p.chapter)) chapters.push(p.chapter);
    courses.push({ folder, ...meta, chapters, pages });
  }
  return courses;
}
