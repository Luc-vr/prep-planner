// Calendar dates are "YYYY-MM-DD" strings in local time, just like the
// Postgres date type. Working with strings avoids time zone surprises.

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** A Date at local midnight of the given calendar date. */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toISODate(parseISODate(value)) === value
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/** The Monday of the week the date is in. */
export function startOfWeek(iso: string): string {
  const daysSinceMonday = (parseISODate(iso).getDay() + 6) % 7
  return addDays(iso, -daysSinceMonday)
}

/** The seven dates of a week, Monday through Sunday. */
export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

/**
 * The ISO 8601 week number (1–53). Weeks start on Monday, and a week belongs
 * to the year its Thursday falls in, so 2027-01-01 is in week 53 of 2026.
 */
export function isoWeek(iso: string): number {
  const thursday = addDays(startOfWeek(iso), 3)
  const firstOfYear = parseISODate(`${thursday.slice(0, 4)}-01-01`)
  // Math.round absorbs the hour a daylight saving change adds or removes.
  const days = Math.round((parseISODate(thursday).getTime() - firstOfYear.getTime()) / 86_400_000)
  return Math.floor(days / 7) + 1
}

/** Whole days from one date to a later one: 0 for the same day. */
export function daysBetween(from: string, to: string): number {
  // Math.round absorbs the hour a daylight saving change adds or removes.
  return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000)
}
