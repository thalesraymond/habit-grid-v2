/**
 * Calculate the current streak for a habit based on sorted log dates
 * descending from today.
 */
export function calculateStreak(logDates: string[], today: string): number {
  if (logDates.length === 0) return 0;

  // logDates should already be sorted DESC
  let streak = 0;
  let expectedDate = today;

  for (const date of logDates) {
    if (date === expectedDate) {
      streak++;
      // Move to the previous day
      const d = new Date(expectedDate + "T00:00:00");
      d.setDate(d.getDate() - 1);
      expectedDate = d.toISOString().split("T")[0];
    } else if (date < expectedDate) {
      // If the first date is yesterday (user hasn't completed today yet), start from there
      if (streak === 0) {
        const yesterday = new Date(today + "T00:00:00");
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        if (date === yesterdayStr) {
          streak++;
          const d = new Date(yesterdayStr + "T00:00:00");
          d.setDate(d.getDate() - 1);
          expectedDate = d.toISOString().split("T")[0];
          continue;
        }
      }
      break;
    }
  }

  return streak;
}

/**
 * Heuristic intensity algorithm mapping commit counts to 5 transparency/color tiers.
 * Returns a level from 0 (no commits) to 4 (maximum intensity).
 */
export function getIntensityLevel(count: number, maxCount: number): number {
  if (count === 0 || maxCount === 0) return 0;

  const ratio = count / maxCount;

  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

/**
 * Get the color for a given intensity level based on a habit's base color.
 * Uses opacity scaling for the 5 tiers.
 */
export function getIntensityColor(
  level: number,
  baseColor: string,
  emptyColor: string = "#161B22"
): string {
  if (level === 0) return emptyColor;

  // Parse hex color to RGB
  const r = parseInt(baseColor.slice(1, 3), 16);
  const g = parseInt(baseColor.slice(3, 5), 16);
  const b = parseInt(baseColor.slice(5, 7), 16);

  const opacityMap: Record<number, number> = {
    1: 0.25,
    2: 0.5,
    3: 0.75,
    4: 1.0,
  };

  const opacity = opacityMap[level] ?? 0;

  // Blend with dark background (#161B22)
  const bgR = 22, bgG = 27, bgB = 34;
  const blendR = Math.round(bgR + (r - bgR) * opacity);
  const blendG = Math.round(bgG + (g - bgG) * opacity);
  const blendB = Math.round(bgB + (b - bgB) * opacity);

  return `#${blendR.toString(16).padStart(2, "0")}${blendG.toString(16).padStart(2, "0")}${blendB.toString(16).padStart(2, "0")}`;
}
