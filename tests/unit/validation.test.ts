import { describe, expect, it } from "vitest";
import { ageInYears } from "@/lib/age";
import { safeNextPath } from "@/lib/redirect";
import { nextTimezoneChangeDate } from "@/lib/timezones";
import {
  isUnderMinimumAge,
  onboardingSchema,
  passwordSchema,
  resetPasswordSchema,
  setRoleSchema,
  signUpSchema,
  usernameSchema,
} from "@/lib/validation/auth";

const yearsAgo = (n: number, extraDays = 0) => {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - n);
  d.setUTCDate(d.getUTCDate() - extraDays);
  return d.toISOString().slice(0, 10);
};

describe("ageInYears", () => {
  it("counts birthdays correctly", () => {
    const today = new Date("2026-06-15T12:00:00Z");
    expect(ageInYears("2013-06-15", today)).toBe(13);
    expect(ageInYears("2013-06-16", today)).toBe(12);
    expect(ageInYears("2008-02-29", new Date("2026-02-28T00:00:00Z"))).toBe(17);
  });
  it("detects under-13s", () => {
    expect(isUnderMinimumAge(yearsAgo(12))).toBe(true);
    expect(isUnderMinimumAge(yearsAgo(13, 1))).toBe(false);
  });
});

describe("password and sign-up", () => {
  it("requires 8+ chars with a letter and a number", () => {
    expect(passwordSchema.safeParse("short1").success).toBe(false);
    expect(passwordSchema.safeParse("longpassword").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
    expect(passwordSchema.safeParse("goodpass1").success).toBe(true);
  });
  it("normalises email", () => {
    const r = signUpSchema.parse({ email: "  Ana@Example.COM ", password: "goodpass1" });
    expect(r.email).toBe("ana@example.com");
  });
  it("reset requires matching passwords", () => {
    expect(
      resetPasswordSchema.safeParse({ password: "goodpass1", confirm: "goodpass2" }).success,
    ).toBe(false);
  });
});

describe("username", () => {
  it("accepts simple names and lower-cases them", () => {
    expect(usernameSchema.parse("Ada_Lovelace")).toBe("ada_lovelace");
  });
  it.each(["ab", "a".repeat(31), "has space", "émile", "admin", "Support"])("rejects %s", (v) => {
    expect(usernameSchema.safeParse(v).success).toBe(false);
  });
});

describe("onboarding", () => {
  const base = {
    username: "ada",
    displayName: "",
    timezone: "Europe/London",
    accountType: "learner",
  };
  it("accepts an adult learner", () => {
    expect(onboardingSchema.safeParse({ ...base, dateOfBirth: yearsAgo(30) }).success).toBe(true);
  });
  it("refuses a client under 18", () => {
    const r = onboardingSchema.safeParse({
      ...base,
      accountType: "client",
      dateOfBirth: yearsAgo(17),
    });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(["accountType"]);
  });
  it("accepts an adult client", () => {
    expect(
      onboardingSchema.safeParse({ ...base, accountType: "client", dateOfBirth: yearsAgo(18, 1) })
        .success,
    ).toBe(true);
  });
  it("refuses unknown time zones and impossible dates", () => {
    expect(
      onboardingSchema.safeParse({ ...base, timezone: "Mars/Base", dateOfBirth: yearsAgo(30) })
        .success,
    ).toBe(false);
    expect(onboardingSchema.safeParse({ ...base, dateOfBirth: "2001-02-30" }).success).toBe(false);
  });
  it("cannot smuggle in a role or staff field", () => {
    const r = onboardingSchema.parse({
      ...base,
      dateOfBirth: yearsAgo(30),
      role: "admin",
    } as never);
    expect(r).not.toHaveProperty("role");
  });
});

describe("setRoleSchema", () => {
  it("only accepts staff roles and a uuid", () => {
    expect(setRoleSchema.safeParse({ userId: "x", role: "admin", grant: "true" }).success).toBe(
      false,
    );
    expect(
      setRoleSchema.safeParse({
        userId: "7d3c6a52-5b0e-4a6f-9b1e-0c2d3e4f5a6b",
        role: "owner",
        grant: "true",
      }).success,
    ).toBe(false);
  });
});

describe("safeNextPath", () => {
  it.each([
    ["/settings/profile", "/settings/profile"],
    ["/admin?q=a", "/admin?q=a"],
    ["https://evil.example", "/dashboard"],
    ["//evil.example", "/dashboard"],
    ["/\\evil.example", "/dashboard"],
    ["javascript:alert(1)", "/dashboard"],
    [undefined, "/dashboard"],
  ])("%s → %s", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });
});

describe("nextTimezoneChangeDate", () => {
  const now = new Date("2026-03-10T00:00:00Z");
  it("is null when never changed or the cooldown has passed", () => {
    expect(nextTimezoneChangeDate(null, now)).toBeNull();
    expect(nextTimezoneChangeDate("2026-01-01T00:00:00Z", now)).toBeNull();
  });
  it("returns the first allowed day inside the cooldown", () => {
    expect(nextTimezoneChangeDate("2026-03-01T00:00:00Z", now)).toBe("2026-03-31");
  });
});
