/** Whole years between a date of birth and a day (both YYYY-MM-DD or Date). */
export function ageInYears(dateOfBirth: string, today: Date = new Date()): number {
  const [y, m, d] = dateOfBirth.split("-").map(Number) as [number, number, number];
  const ty = today.getUTCFullYear();
  const tm = today.getUTCMonth() + 1;
  const td = today.getUTCDate();
  let age = ty - y;
  if (tm < m || (tm === m && td < d)) age -= 1;
  return age;
}

export const MIN_AGE = 13;
export const ADULT_AGE = 18;
