import { describe, expect, it } from "vitest";
import {
  addDays,
  combineDateTime,
  formatDayDate,
  formatDayLabel,
  formatFullDay,
  formatLongDate,
  formatMonthYear,
  formatTime,
  formatWeekdayShort,
  formatWeekRange,
  isSameDay,
  parseDateKey,
  startOfWeek,
  toDateKey,
  weekDays,
  weekRangeIso,
} from "./dates.js";

describe("dates", () => {
  it("starts the week on Monday at local midnight", () => {
    const wednesday = new Date(2026, 11, 16, 15, 45);
    const start = startOfWeek(wednesday);

    expect(toDateKey(start)).toBe("2026-12-14");
    expect(start.getDay()).toBe(1);
    expect(start.getHours()).toBe(0);
  });

  it("maps a Sunday back to the preceding Monday", () => {
    expect(toDateKey(startOfWeek(new Date(2026, 11, 20, 23, 59)))).toBe("2026-12-14");
  });

  it("keeps a Monday as its own week start", () => {
    expect(toDateKey(startOfWeek(new Date(2026, 11, 14)))).toBe("2026-12-14");
  });

  it("adds days by calendar day across month and year ends", () => {
    expect(toDateKey(addDays(new Date(2026, 11, 30), 3))).toBe("2027-01-02");
    expect(toDateKey(addDays(new Date(2026, 2, 3), -3))).toBe("2026-02-28");
  });

  it("adds days without drifting across DST changes", () => {
    for (const start of [new Date(2026, 2, 7), new Date(2026, 9, 31), new Date(2026, 10, 1)]) {
      const next = addDays(start, 1);
      expect(next.getHours()).toBe(0);
      expect(next.getDate()).toBe(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1).getDate());
    }
  });

  it("lists seven days Monday to Sunday", () => {
    const days = weekDays(new Date(2026, 11, 14));

    expect(days).toHaveLength(7);
    expect(days.map(toDateKey)).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
  });

  it("round-trips date keys in local time", () => {
    const date = parseDateKey("2026-01-05");

    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(0);
    expect(date.getDate()).toBe(5);
    expect(date.getHours()).toBe(0);
    expect(toDateKey(date)).toBe("2026-01-05");
  });

  it("builds a half-open week range from Monday 00:00 to next Monday 00:00", () => {
    const { from, to } = weekRangeIso(new Date(2026, 11, 14));

    expect(from).toBe(new Date(2026, 11, 14, 0, 0, 0, 0).toISOString());
    expect(to).toBe(new Date(2026, 11, 21, 0, 0, 0, 0).toISOString());
  });

  it("combines a date key and time into an ISO instant", () => {
    const iso = combineDateTime("2026-12-21", "09:30");

    expect(iso).toBe(new Date(2026, 11, 21, 9, 30).toISOString());
    expect(iso.endsWith("Z")).toBe(true);
  });

  it("formats time as zero-padded local HH:mm", () => {
    expect(formatTime(new Date(2026, 11, 21, 7, 5).toISOString())).toBe("07:05");
  });

  it("formats a week range", () => {
    expect(formatWeekRange(new Date(2026, 11, 14))).toBe("Dec 14 – Dec 20");
  });

  it("formats a long date", () => {
    expect(formatLongDate(new Date(2027, 0, 14, 10))).toBe("Thursday 14, January");
  });

  it("compares days ignoring time", () => {
    expect(isSameDay(new Date(2026, 11, 14, 1), new Date(2026, 11, 14, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 14, 23), new Date(2026, 11, 15, 0))).toBe(false);
  });

  it("formats a short weekday", () => {
    expect(formatWeekdayShort(new Date(2026, 11, 18))).toBe("Fri");
  });

  it("formats a day label as weekday and unpadded day", () => {
    expect(formatDayLabel(new Date(2027, 0, 5, 9).toISOString())).toBe("Tue 5");
  });

  it("formats a day with weekday, day and short month", () => {
    expect(formatDayDate(new Date(2027, 0, 14, 9).toISOString())).toBe("Thu 14 Jan");
  });

  it("formats a month and year", () => {
    expect(formatMonthYear(new Date(2026, 11, 14))).toBe("December 2026");
  });

  it("formats a full day for screen readers", () => {
    expect(formatFullDay(new Date(2026, 11, 18))).toBe("Friday, December 18");
  });
});
