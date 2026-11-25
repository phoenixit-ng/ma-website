/** True when text still holds a [bracketed placeholder] for a fact the school has not supplied. */
export function hasPlaceholder(text: string): boolean {
  return /\[[^\]]+\]/.test(text);
}

export function sortNewestFirst<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** The school's calendar day, whatever timezone the server runs in. */
function schoolDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now);
}

/** Keeps announcements with no expiry, or whose last day is today or later (school time). */
export function selectAnnouncements<T extends { expires?: string }>(items: T[], now: Date = new Date()): T[] {
  const today = schoolDay(now);
  return items.filter((item) => !item.expires || item.expires.slice(0, 10) >= today);
}

export function selectUpcoming<T extends { start: string; end?: string }>(items: T[], now: Date = new Date()): T[] {
  const today = schoolDay(now);
  return items
    .filter((item) => (item.end ?? item.start).slice(0, 10) >= today)
    .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
}
