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
