// Loads projects from content/projects/** and validates them.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { stableId } from "./tutorials.mjs";

export const PROJECTS_DIR = join(import.meta.dirname, "..", "content", "projects");
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SKILLS = ["python", "numpy", "pandas", "cpp"];

function fail(where, message) {
  throw new Error(`${where}: ${message}`);
}

export function loadProjects(dir = PROJECTS_DIR) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{2}-/.test(d.name))
    .map((d) => d.name)
    .sort()
    .map((folder, index) => {
      const base = join(dir, folder);
      const meta = JSON.parse(readFileSync(join(base, "project.json"), "utf8"));
      const brief = readFileSync(join(base, "brief.md"), "utf8").trim();
      const slug = folder.replace(/^\d{2}-/, "");
      if (!SLUG.test(slug)) fail(folder, `bad slug ${slug}`);
      if (typeof meta.title !== "string" || !meta.title.trim() || meta.title.length > 120)
        fail(folder, "title required");
      if (typeof meta.summary !== "string" || meta.summary.length > 300)
        fail(folder, "summary required (max 300)");
      if (!["guided", "real_world"].includes(meta.kind))
        fail(folder, "kind must be guided or real_world");
      if (!SKILLS.includes(meta.skill)) fail(folder, `skill must be one of ${SKILLS.join(", ")}`);
      if (!Number.isInteger(meta.pass_percent) || meta.pass_percent < 1 || meta.pass_percent > 100)
        fail(folder, "pass_percent must be 1-100");
      if (/<\/?(script|iframe|style|object|embed)\b/i.test(brief))
        fail(folder, "raw HTML is not allowed");
      if (!Array.isArray(meta.rubric) || meta.rubric.length === 0) fail(folder, "needs a rubric");
      meta.rubric.forEach((c, i) => {
        if (!c.title || !Number.isInteger(c.weight) || c.weight < 1 || c.weight > 10)
          fail(folder, `rubric ${i + 1} needs a title and weight 1-10`);
      });
      if (meta.kind === "guided" && (!Array.isArray(meta.steps) || meta.steps.length === 0))
        fail(folder, "guided projects need steps");
      return {
        slug,
        id: stableId(`project:${slug}`),
        position: index + 1,
        title: meta.title.trim(),
        summary: meta.summary.trim(),
        kind: meta.kind,
        teamAllowed: Boolean(meta.team_allowed),
        passPercent: meta.pass_percent,
        skill: meta.skill,
        brief,
        steps: (meta.steps ?? []).map((s, i) => ({
          id: stableId(`project-step:${slug}:${i + 1}`),
          position: i + 1,
          title: String(s.title),
          body: String(s.body ?? ""),
        })),
        rubric: meta.rubric.map((c, i) => ({
          id: stableId(`rubric:${slug}:${i + 1}`),
          position: i + 1,
          title: String(c.title),
          description: String(c.description ?? ""),
          weight: c.weight,
        })),
      };
    });
}
