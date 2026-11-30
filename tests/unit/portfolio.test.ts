import { describe, expect, it } from "vitest";
import {
  cleanFileName,
  contactSchema,
  hireRequestSchema,
  portfolioSchema,
  ratingText,
  reviewSchema,
  searchSchema,
  sniffFileType,
  uploadRequestSchema,
} from "@/lib/validation/portfolio";

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);

describe("file type sniffing", () => {
  it("recognises PDFs and images by their first bytes", () => {
    expect(sniffFileType(bytes(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31))).toBe("application/pdf");
    expect(sniffFileType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("image/png");
    expect(sniffFileType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    const webp = bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50);
    expect(sniffFileType(webp)).toBe("image/webp");
  });

  it("refuses HTML, SVG, scripts and renamed files", () => {
    const enc = new TextEncoder();
    expect(sniffFileType(enc.encode("<html><script>alert(1)</script>"))).toBeNull();
    expect(sniffFileType(enc.encode('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
    expect(sniffFileType(enc.encode("MZ\x90\x00 executable"))).toBeNull();
    expect(sniffFileType(bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x41, 0x56, 0x49))).toBeNull(); // AVI, not WebP
    expect(sniffFileType(new Uint8Array())).toBeNull();
  });
});

describe("file names", () => {
  it("drops folders and odd characters", () => {
    expect(cleanFileName("../../etc/passwd")).toBe("passwd");
    expect(cleanFileName("C:\\Users\\me\\CV final.pdf")).toBe("CV final.pdf");
    expect(cleanFileName('<img src=x onerror="x">.png')).toBe("img srcx onerrorx.png");
    expect(cleanFileName("...hidden")).toBe("hidden");
    expect(cleanFileName("")).toBe("file");
  });
});

describe("upload requests", () => {
  const ok = {
    target: "item",
    targetId: "3f1b6a4e-0000-4000-8000-000000000001",
    fileName: "a.pdf",
    size: 1000,
    mime: "application/pdf",
  };
  it("accepts PDFs and images up to 10 MB", () => {
    expect(uploadRequestSchema.safeParse(ok).success).toBe(true);
    expect(uploadRequestSchema.safeParse({ ...ok, size: 10 * 1024 * 1024 + 1 }).success).toBe(
      false,
    );
    expect(uploadRequestSchema.safeParse({ ...ok, mime: "image/svg+xml" }).success).toBe(false);
    expect(uploadRequestSchema.safeParse({ ...ok, mime: "text/html" }).success).toBe(false);
  });
});

describe("forms", () => {
  it("portfolio settings", () => {
    const base = {
      isPublic: true,
      headline: "Analyst",
      about: "",
      city: "",
      country: "",
      locationVisibility: "clients",
      jobStatus: "",
      jobStatusVisibility: "clients",
      qualificationsVisibility: "public",
    };
    expect(portfolioSchema.safeParse(base).success).toBe(true);
    expect(portfolioSchema.safeParse({ ...base, jobStatus: "student" }).success).toBe(true);
    expect(portfolioSchema.safeParse({ ...base, jobStatus: "astronaut" }).success).toBe(false);
    expect(portfolioSchema.safeParse({ ...base, locationVisibility: "everyone" }).success).toBe(
      false,
    );
  });

  it("contact details", () => {
    expect(
      contactSchema.safeParse({ email: "a@b.example", phone: "+92 300 1234567" }).success,
    ).toBe(true);
    expect(contactSchema.safeParse({ email: "a@b.example", phone: "" }).success).toBe(true);
    expect(contactSchema.safeParse({ email: "not an email", phone: "" }).success).toBe(false);
    expect(contactSchema.safeParse({ email: "a@b.example", phone: "call me maybe" }).success).toBe(
      false,
    );
  });

  it("hire requests and reviews", () => {
    expect(hireRequestSchema.safeParse({ title: "Help", message: "short" }).success).toBe(false);
    expect(
      hireRequestSchema.safeParse({ title: "Help", message: "Please analyse our sales." }).success,
    ).toBe(true);
    expect(reviewSchema.safeParse({ rating: "5", comment: "" }).success).toBe(true);
    expect(reviewSchema.safeParse({ rating: "0", comment: "" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: "6", comment: "" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: "4.5", comment: "" }).success).toBe(false);
  });

  it("search filters ignore nothing unsafe", () => {
    expect(searchSchema.safeParse({ skill: "pandas", level: "3", rating: "4" }).success).toBe(true);
    expect(searchSchema.safeParse({ skill: "pandas'; drop table" }).success).toBe(false);
    expect(searchSchema.safeParse({ status: "pirate" }).success).toBe(false);
  });

  it("rating text", () => {
    expect(ratingText(null, 0)).toBe("No reviews yet");
    expect(ratingText(4.25, 4)).toBe("4.3 out of 5 (4 reviews)");
    expect(ratingText(5, 1)).toBe("5.0 out of 5 (1 review)");
  });
});
