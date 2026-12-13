import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AudienceSwitch, audienceOf } from "@/components/auth/audience-switch";
import { hiringNeedsSchema } from "@/lib/validation/hire-portal";

describe("hiring needs", () => {
  it("accepts an empty form and fills in defaults", () => {
    expect(
      hiringNeedsSchema.parse({ minLevel: "", jobStatus: "", country: "", roleNote: "" }),
    ).toEqual({ skills: [], country: "", roleNote: "" });
  });

  it("keeps valid choices and trims text", () => {
    const parsed = hiringNeedsSchema.parse({
      skills: ["python", "sql"],
      minLevel: "5",
      jobStatus: "employed_open",
      country: "  Pakistan ",
      roleNote: " Junior data analyst ",
    });
    expect(parsed).toEqual({
      skills: ["python", "sql"],
      minLevel: 5,
      jobStatus: "employed_open",
      country: "Pakistan",
      roleNote: "Junior data analyst",
    });
  });

  it("rejects too many skills, odd slugs, bad levels and long notes", () => {
    const nine = Array.from({ length: 9 }, (_, i) => `skill-${i}`);
    expect(hiringNeedsSchema.safeParse({ skills: nine }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ skills: ["Py thon"] }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ minLevel: "0" }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ minLevel: "101" }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ jobStatus: "boss" }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ roleNote: "x".repeat(501) }).success).toBe(false);
    expect(hiringNeedsSchema.safeParse({ country: "x".repeat(61) }).success).toBe(false);
  });
});

describe("audience switch", () => {
  it("only treats ?as=hire as the hiring audience", () => {
    expect(audienceOf("hire")).toBe("hire");
    expect(audienceOf("learn")).toBe("learn");
    expect(audienceOf(undefined)).toBe("learn");
    expect(audienceOf(["hire"])).toBe("learn");
  });

  it("links to both versions and marks the current one", () => {
    render(<AudienceSwitch active="hire" path="/sign-up" />);
    const hire = screen.getByRole("link", { name: "I want to hire" });
    const learn = screen.getByRole("link", { name: "I want to learn" });
    expect(hire).toHaveAttribute("href", "/sign-up?as=hire");
    expect(hire).toHaveAttribute("aria-current", "page");
    expect(learn).toHaveAttribute("href", "/sign-up");
    expect(learn).not.toHaveAttribute("aria-current");
  });
});
