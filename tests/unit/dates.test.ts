import { describe, expect, it } from "vitest";
import { formatDate, formatDateRange } from "@/lib/dates";

describe("dates", () => {
  it("writes a date the British way", () => {
    expect(formatDate("2027-01-09")).toBe("9 January 2027");
  });

  it("uses the school's timezone for timestamps", () => {
    // 23:30 UTC on the 9th is already the 10th in Kaduna.
    expect(formatDate("2027-01-09T23:30:00Z")).toBe("10 January 2027");
  });

  it("joins a start and end on the same day with a time range", () => {
    expect(formatDateRange("2027-01-20T09:00:00+01:00", "2027-01-20T12:00:00+01:00")).toBe("20 January 2027, 9:00 am to 12:00 pm");
  });

  it("gives the start time alone when there is no end", () => {
    expect(formatDateRange("2027-01-20T09:00:00+01:00")).toBe("20 January 2027, 9:00 am");
  });

  it("gives the day alone for a date with no time", () => {
    expect(formatDateRange("2027-01-20")).toBe("20 January 2027");
  });
});
