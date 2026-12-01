// Records the md5 of every page body at a git ref into
// content/tutorials/previous-versions.json, so "Import courses" knows which
// texts are untouched earlier versions that it may replace with the new ones.
// Usage: node scripts/record-tutorial-versions.mjs <git-ref>
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COURSE_ORDER } from "./tutorials.mjs";

const ref = process.argv[2];
if (!ref) throw new Error("Usage: node scripts/record-tutorial-versions.mjs <git-ref>");
const target = join(import.meta.dirname, "..", "content", "tutorials", "previous-versions.json");
const versions = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
let added = 0;
for (const folder of COURSE_ORDER) {
  const files = execFileSync(
    "git",
    ["ls-tree", "--name-only", ref, `content/tutorials/${folder}/`],
    {
      encoding: "utf8",
    },
  )
    .split("\n")
    .filter((f) => /\d{2}-[a-z0-9-]+\.md$/.test(f));
  for (const f of files) {
    const raw = execFileSync("git", ["show", `${ref}:${f}`], { encoding: "utf8" });
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) continue;
    const slug = f
      .split("/")
      .pop()
      .replace(/^\d{2}-/, "")
      .replace(/\.md$/, "");
    const hash = createHash("md5").update(m[2].trim()).digest("hex");
    versions[slug] ??= [];
    if (!versions[slug].includes(hash)) {
      versions[slug].push(hash);
      added += 1;
    }
  }
}
const sorted = Object.fromEntries(
  Object.keys(versions)
    .sort()
    .map((k) => [k, versions[k]]),
);
writeFileSync(target, JSON.stringify(sorted, null, 2) + "\n");
console.log(`Recorded ${added} earlier page version(s) from ${ref}.`);
