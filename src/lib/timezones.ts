/** IANA time zone names supported by this runtime (plus UTC). */
export function supportedTimeZones(): string[] {
  const zones = Intl.supportedValuesOf("timeZone");
  return zones.includes("UTC") ? zones : ["UTC", ...zones];
}

export function isValidTimeZone(value: string): boolean {
  if (value === "UTC") return true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return supportedTimeZones().includes(value);
  } catch {
    return false;
  }
}

/** Days a user must wait between time zone changes (anti streak-farming). */
export const TIMEZONE_CHANGE_COOLDOWN_DAYS = 30;

/** The first day (YYYY-MM-DD, UTC) a new change is allowed, or null if allowed now. */
export function nextTimezoneChangeDate(
  changedAt: string | null,
  now: Date = new Date(),
  cooldownDays: number = TIMEZONE_CHANGE_COOLDOWN_DAYS,
): string | null {
  if (!changedAt) return null;
  const next = new Date(new Date(changedAt).getTime() + cooldownDays * 86_400_000);
  return next.getTime() > now.getTime() ? next.toISOString().slice(0, 10) : null;
}

/** Minutes the time zone is ahead of UTC at a given instant (e.g. +330 for India). */
export function timeZoneOffsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60000);
}

/**
 * "2026-12-01T10:00" as clock time in a time zone → the exact instant.
 * Returns null for malformed input. Handles daylight-saving changes.
 */
export function zonedLocalToUtc(local: string, timeZone: string): Date | null {
  const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const naive = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!);
  let guess = naive - timeZoneOffsetMinutes(new Date(naive), timeZone) * 60000;
  guess = naive - timeZoneOffsetMinutes(new Date(guess), timeZone) * 60000;
  return new Date(guess);
}

/** The instant shown as "YYYY-MM-DDTHH:mm" clock time in a time zone (for datetime-local inputs). */
export function utcToZonedLocal(at: Date, timeZone: string): string {
  const shifted = new Date(at.getTime() + timeZoneOffsetMinutes(at, timeZone) * 60000);
  return shifted.toISOString().slice(0, 16);
}
