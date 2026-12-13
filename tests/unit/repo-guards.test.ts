import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("repository guards", () => {
  it(".env.example lists variables with empty values only", () => {
    const lines = readFileSync(join(root, ".env.example"), "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).toMatch(/^[A-Z0-9_]+=$/);
  });

  it("no NEXT_PUBLIC_ variable looks like a secret", () => {
    const names =
      readFileSync(join(root, ".env.example"), "utf8").match(/^NEXT_PUBLIC_\w+/gm) ?? [];
    for (const name of names) expect(name).not.toMatch(/SECRET|SERVICE_ROLE|PASSWORD|PRIVATE/);
  });

  it("product name appears only in src/config/site.ts", () => {
    const offenders = walk(join(root, "src"))
      .filter((f) => /\.(ts|tsx|css)$/.test(f))
      .filter((f) => !f.endsWith(join("config", "site.ts")))
      .filter((f) => readFileSync(f, "utf8").includes("Skilio"))
      .map((f) => relative(root, f));
    expect(offenders).toEqual([]);
  });

  it("the secret key is only read inside src/server", () => {
    const offenders = walk(join(root, "src"))
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .filter((f) => readFileSync(f, "utf8").includes("SUPABASE_SECRET_KEY"))
      .map((f) => relative(root, f))
      .filter((f) => !f.startsWith(join("src", "server")));
    expect(offenders).toEqual([]);
  });
});

describe("grading secrets stay on the server", () => {
  const files = walk(join(root, "src")).filter((f) => /\.(ts|tsx)$/.test(f));

  it("hidden tests, reference solutions and explanations are only read inside src/server", () => {
    const offenders = files
      .filter((f) =>
        /problem_hidden_tests|problem_grading|reference_solution|problem_explanations/.test(
          readFileSync(f, "utf8"),
        ),
      )
      .map((f) => relative(root, f))
      .filter((f) => !f.startsWith(join("src", "server")));
    expect(offenders).toEqual([]);
  });

  it("client components import nothing from src/server except server actions", () => {
    const offenders = files
      .filter((f) => readFileSync(f, "utf8").startsWith('"use client"'))
      .filter((f) =>
        /^import (?!type )[^;]*"@\/server\/(?!actions\/)/m.test(readFileSync(f, "utf8")),
      )
      .map((f) => relative(root, f));
    expect(offenders).toEqual([]);
  });

  it("problem content (with answers) is never imported by app code", () => {
    const offenders = files
      .filter((f) => /content\/problems|scripts\/problems/.test(readFileSync(f, "utf8")))
      .map((f) => relative(root, f));
    expect(offenders).toEqual([]);
  });
});
