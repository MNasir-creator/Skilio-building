import { describe, expect, it } from "vitest";
import { planPageSync } from "@/lib/content-sync";

const page = { id: "p1", bodyMd5: "new", replaces: ["old1", "old2"] };

describe("Import courses: what happens to each page", () => {
  it("inserts pages that are not in the database", () => {
    expect(planPageSync(page, undefined)).toBe("insert");
  });

  it("replaces an untouched earlier version with the new text", () => {
    expect(planPageSync(page, { id: "p1", bodyMd5: "old1" })).toBe("replace");
    expect(planPageSync(page, { id: "p1", bodyMd5: "old2" })).toBe("replace");
  });

  it("never overwrites text an admin edited; only moves the page", () => {
    expect(planPageSync(page, { id: "p1", bodyMd5: "edited-by-admin" })).toBe("move");
  });

  it("leaves pages that are already up to date alone (apart from position)", () => {
    expect(planPageSync(page, { id: "p1", bodyMd5: "new" })).toBe("move");
  });

  it("skips a slug that belongs to a different page", () => {
    expect(planPageSync(page, { id: "other", bodyMd5: "old1" })).toBe("skip");
  });
});
