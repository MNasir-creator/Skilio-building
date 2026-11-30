import { describe, expect, it } from "vitest";
import {
  checkAvatar,
  communitySearchSchema,
  communitySettingsSchema,
  initials,
  messageSchema,
} from "@/lib/validation/community";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const pdf = new TextEncoder().encode("%PDF-1.4 not a picture");

describe("profile pictures", () => {
  it("accepts PNG, JPG and WebP up to 2 MB", () => {
    expect(checkAvatar(png, 1000)).toEqual({ ok: true, mime: "image/png" });
    expect(checkAvatar(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), 1000)).toEqual({
      ok: true,
      mime: "image/jpeg",
    });
  });
  it("refuses PDFs, SVG, HTML, empty and oversized files", () => {
    expect(checkAvatar(pdf, 100).ok).toBe(false);
    expect(checkAvatar(new TextEncoder().encode("<svg onload=alert(1)>"), 100).ok).toBe(false);
    expect(checkAvatar(new TextEncoder().encode("<html>"), 100).ok).toBe(false);
    expect(checkAvatar(png, 0).ok).toBe(false);
    expect(checkAvatar(png, 2 * 1024 * 1024 + 1).ok).toBe(false);
  });
});

describe("community forms", () => {
  it("settings", () => {
    const base = {
      isListed: true,
      headline: "Analyst",
      openToCollaborate: false,
      collaborateNote: "",
    };
    expect(communitySettingsSchema.safeParse(base).success).toBe(true);
    expect(
      communitySettingsSchema.safeParse({ ...base, collaborateNote: "x".repeat(301) }).success,
    ).toBe(false);
  });
  it("messages", () => {
    expect(messageSchema.safeParse("  hi  ").data).toBe("hi");
    expect(messageSchema.safeParse("   ").success).toBe(false);
    expect(messageSchema.safeParse("x".repeat(2001)).success).toBe(false);
  });
  it("search filters", () => {
    expect(
      communitySearchSchema.safeParse({ skill: "pandas", skillLevel: "2", level: "5", open: "1" })
        .success,
    ).toBe(true);
    expect(communitySearchSchema.safeParse({ skill: "../etc" }).success).toBe(false);
    expect(communitySearchSchema.safeParse({ open: "yes" }).success).toBe(false);
  });
  it("initials", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("grace_hopper")).toBe("GH");
    expect(initials("x")).toBe("X");
    expect(initials("")).toBe("?");
  });
});
