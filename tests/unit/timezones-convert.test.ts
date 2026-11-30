import { describe, expect, it } from "vitest";
import { timeZoneOffsetMinutes, utcToZonedLocal, zonedLocalToUtc } from "@/lib/timezones";

describe("organizer dates and time zones", () => {
  it("knows each zone's offset", () => {
    const at = new Date("2026-06-01T12:00:00Z");
    expect(timeZoneOffsetMinutes(at, "UTC")).toBe(0);
    expect(timeZoneOffsetMinutes(at, "Asia/Kolkata")).toBe(330);
    expect(timeZoneOffsetMinutes(at, "America/New_York")).toBe(-240);
    expect(timeZoneOffsetMinutes(new Date("2026-01-15T12:00:00Z"), "America/New_York")).toBe(-300);
  });

  it("turns local clock time into the exact instant", () => {
    expect(zonedLocalToUtc("2026-12-01T10:00", "Asia/Kolkata")?.toISOString()).toBe(
      "2026-12-01T04:30:00.000Z",
    );
    expect(zonedLocalToUtc("2026-12-01T10:00", "UTC")?.toISOString()).toBe(
      "2026-12-01T10:00:00.000Z",
    );
    expect(zonedLocalToUtc("2026-07-01T09:00", "America/New_York")?.toISOString()).toBe(
      "2026-07-01T13:00:00.000Z",
    );
    expect(zonedLocalToUtc("2026-12-01T23:30", "Pacific/Kiritimati")?.toISOString()).toBe(
      "2026-12-01T09:30:00.000Z",
    );
    expect(zonedLocalToUtc("not a date", "UTC")).toBeNull();
  });

  it("round-trips for the form", () => {
    for (const tz of ["Asia/Kolkata", "Europe/London", "America/Los_Angeles", "Etc/GMT+12"]) {
      const at = new Date("2026-11-30T15:45:00Z");
      expect(zonedLocalToUtc(utcToZonedLocal(at, tz), tz)?.toISOString()).toBe(at.toISOString());
    }
  });
});
