import { calculateStreak, getIntensityLevel, getIntensityColor } from "../habits";

describe("calculateStreak", () => {
  const today = "2026-03-27";

  it("returns 0 for empty log dates", () => {
    expect(calculateStreak([], today)).toBe(0);
  });

  it("returns 1 when only today is logged", () => {
    expect(calculateStreak(["2026-03-27"], today)).toBe(1);
  });

  it("counts consecutive days from today", () => {
    const logDates = ["2026-03-27", "2026-03-26", "2026-03-25", "2026-03-24"];
    expect(calculateStreak(logDates, today)).toBe(4);
  });

  it("starts from yesterday if today is not logged", () => {
    const logDates = ["2026-03-26", "2026-03-25", "2026-03-24"];
    expect(calculateStreak(logDates, today)).toBe(3);
  });

  it("breaks streak on gap", () => {
    const logDates = ["2026-03-27", "2026-03-26", "2026-03-24"]; // gap on 03-25
    expect(calculateStreak(logDates, today)).toBe(2);
  });

  it("returns 0 when no recent dates", () => {
    const logDates = ["2026-03-20", "2026-03-19"];
    expect(calculateStreak(logDates, today)).toBe(0);
  });

  it("handles single day streak from yesterday", () => {
    expect(calculateStreak(["2026-03-26"], today)).toBe(1);
  });
});

describe("getIntensityLevel", () => {
  it("returns 0 for zero count", () => {
    expect(getIntensityLevel(0, 10)).toBe(0);
  });

  it("returns 0 for zero max", () => {
    expect(getIntensityLevel(5, 0)).toBe(0);
  });

  it("returns 1 for <= 25% intensity", () => {
    expect(getIntensityLevel(1, 10)).toBe(1);
    expect(getIntensityLevel(2, 10)).toBe(1);
  });

  it("returns 2 for <= 50% intensity", () => {
    expect(getIntensityLevel(3, 10)).toBe(2);
    expect(getIntensityLevel(5, 10)).toBe(2);
  });

  it("returns 3 for <= 75% intensity", () => {
    expect(getIntensityLevel(6, 10)).toBe(3);
    expect(getIntensityLevel(7, 10)).toBe(3);
  });

  it("returns 4 for > 75% intensity", () => {
    expect(getIntensityLevel(8, 10)).toBe(4);
    expect(getIntensityLevel(10, 10)).toBe(4);
  });

  it("returns 4 for full intensity (1/1)", () => {
    expect(getIntensityLevel(1, 1)).toBe(4);
  });
});

describe("getIntensityColor", () => {
  it("returns empty color for level 0", () => {
    expect(getIntensityColor(0, "#00FF41")).toBe("#161B22");
  });

  it("returns a valid hex color for levels 1-4", () => {
    for (let level = 1; level <= 4; level++) {
      const color = getIntensityColor(level, "#00FF41");
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("returns the base color blended at full intensity for level 4", () => {
    const color = getIntensityColor(4, "#00FF41");
    // At full opacity, should be very close to the base color
    expect(color).toBe("#00ff41"); // at full opacity, matches base color (blended with bg)
  });

  it("lightens progressively from level 1 to 4", () => {
    const colors = [1, 2, 3, 4].map((l) => getIntensityColor(l, "#00FF41"));
    // Each subsequent color should have higher green channel
    const greenValues = colors.map((c) => parseInt(c.slice(3, 5), 16));
    for (let i = 1; i < greenValues.length; i++) {
      expect(greenValues[i]).toBeGreaterThanOrEqual(greenValues[i - 1]);
    }
  });
});
