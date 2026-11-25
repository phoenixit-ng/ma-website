const ZONE = "Africa/Lagos";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: ZONE });
const clock = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hourCycle: "h12", timeZone: ZONE });

// A bare date such as "2027-01-09" is a calendar day, not midnight UTC; noon keeps it on that day.
const parse = (value: string) => new Date(value.length === 10 ? `${value}T12:00:00+01:00` : value);
const time = (value: string) => clock.format(parse(value)).replace(/\u202f|\s/g, " ").toLowerCase();

/** "9 January 2027", in the school's timezone. */
export function formatDate(value: string): string {
  return day.format(parse(value));
}

/** "20 January 2027, 9:00 am to 12:00 pm". Times are left out for dates that carry none. */
export function formatDateRange(start: string, end?: string): string {
  if (start.length === 10) return formatDate(start);
  const sameDay = !end || formatDate(end) === formatDate(start);
  if (!end) return `${formatDate(start)}, ${time(start)}`;
  if (sameDay) return `${formatDate(start)}, ${time(start)} to ${time(end)}`;
  return `${formatDate(start)} to ${formatDate(end)}`;
}
