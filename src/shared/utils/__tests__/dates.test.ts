import {
  getTodayDate,
  formatDate,
  parseDate,
  addDays,
  subtractDays,
  getDayOfWeek,
  getDateRange,
  daysBetween,
  isHabitActiveToday,
} from "../dates";

describe("date utilities", () => {
  describe("formatDate", () => {
    it("formats a date as YYYY-MM-DD", () => {
      expect(formatDate(new Date(2026, 2, 27))).toBe("2026-03-27");
    });

    it("pads single-digit months and days", () => {
      expect(formatDate(new Date(2026, 0, 5))).toBe("2026-01-05");
    });
  });

  describe("parseDate", () => {
    it("parses YYYY-MM-DD into a Date", () => {
      const date = parseDate("2026-03-27");
      expect(date.getFullYear()).toBe(2026);
      expect(date.getMonth()).toBe(2); // 0-indexed
      expect(date.getDate()).toBe(27);
    });
  });

  describe("addDays / subtractDays", () => {
    it("adds days correctly", () => {
      expect(addDays("2026-03-27", 3)).toBe("2026-03-30");
    });

    it("subtracts days correctly", () => {
      expect(subtractDays("2026-03-27", 3)).toBe("2026-03-24");
    });

    it("handles month boundaries", () => {
      expect(addDays("2026-03-30", 2)).toBe("2026-04-01");
    });
  });

  describe("getDayOfWeek", () => {
    it("returns 0 for Sunday", () => {
      // 2026-03-22 is a Sunday
      expect(getDayOfWeek("2026-03-22")).toBe(0);
    });
  });

  describe("getDateRange", () => {
    it("generates inclusive date range", () => {
      const range = getDateRange("2026-03-25", "2026-03-27");
      expect(range).toEqual(["2026-03-25", "2026-03-26", "2026-03-27"]);
    });

    it("returns single date for same start/end", () => {
      expect(getDateRange("2026-03-27", "2026-03-27")).toEqual(["2026-03-27"]);
    });
  });

  describe("daysBetween", () => {
    it("calculates correct number of days", () => {
      expect(daysBetween("2026-03-20", "2026-03-27")).toBe(7);
    });

    it("returns 0 for same date", () => {
      expect(daysBetween("2026-03-27", "2026-03-27")).toBe(0);
    });
  });

  describe("isHabitActiveToday", () => {
    it("returns true for daily habits", () => {
      expect(isHabitActiveToday("daily", "[]", "2026-03-27")).toBe(true);
    });

    it("returns true for specific_days matching today", () => {
      // 2026-03-27 is a Friday (day 5)
      expect(isHabitActiveToday("specific_days", "[5]", "2026-03-27")).toBe(true);
    });

    it("returns false for specific_days not matching today", () => {
      // 2026-03-27 is a Friday (day 5), config says only Monday (1)
      expect(isHabitActiveToday("specific_days", "[1]", "2026-03-27")).toBe(false);
    });

    it("returns true for weekly habits", () => {
      expect(isHabitActiveToday("weekly", "3", "2026-03-27")).toBe(true);
    });
  });
});
