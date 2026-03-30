import React, { memo } from "react";
import { View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { getIntensityLevel, getIntensityColor } from "@/shared/utils/habits";
import { subtractDays, formatDate } from "@/shared/utils/dates";
import type { CommitData } from "@/shared/types";

const CELL_SIZE = 11;
const CELL_GAP = 2;
const COLS = 26; // ~6 months
const ROWS = 7;

interface HeatmapCellProps {
  x: number;
  y: number;
  color: string;
}

const HeatmapCell = memo(
  function HeatmapCell({ x, y, color }: HeatmapCellProps) {
    return (
      <Rect
        x={x}
        y={y}
        width={CELL_SIZE}
        height={CELL_SIZE}
        rx={2}
        ry={2}
        fill={color}
      />
    );
  },
  (prev, next) => prev.color === next.color && prev.x === next.x && prev.y === next.y
);

interface HeatmapGridProps {
  commits: CommitData[];
  baseColor?: string;
  columns?: number;
}

export function HeatmapGrid({
  commits,
  baseColor = "#00FF41",
  columns = COLS,
}: HeatmapGridProps) {
  const today = formatDate(new Date());
  const totalDays = columns * ROWS;
  const startDate = subtractDays(today, totalDays - 1);

  // Build commit lookup map
  const commitMap = new Map<string, number>();
  for (const c of commits) {
    commitMap.set(c.date, c.count);
  }

  // Find max count for intensity scaling
  let maxCount = 0;
  for (const c of commits) {
    if (c.count > maxCount) maxCount = c.count;
  }
  if (maxCount === 0) maxCount = 1;

  // Build grid cells
  const cells: React.ReactNode[] = [];
  let dateIndex = 0;

  for (let col = 0; col < columns; col++) {
    for (let row = 0; row < ROWS; row++) {
      const daysFromStart = col * ROWS + row;
      const currentDate = subtractDays(today, totalDays - 1 - daysFromStart);
      const count = commitMap.get(currentDate) || 0;
      const level = getIntensityLevel(count, maxCount);
      const color = getIntensityColor(level, baseColor);

      const x = col * (CELL_SIZE + CELL_GAP);
      const y = row * (CELL_SIZE + CELL_GAP);

      cells.push(
        <HeatmapCell
          key={`${col}-${row}`}
          x={x}
          y={y}
          color={color}
        />
      );
      dateIndex++;
    }
  }

  const svgWidth = columns * (CELL_SIZE + CELL_GAP) - CELL_GAP;
  const svgHeight = ROWS * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  return (
    <View>
      <Svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        {cells}
      </Svg>
    </View>
  );
}

/**
 * Extended yearly heatmap with 52 columns
 */
export function YearlyHeatmapGrid({
  commits,
  baseColor = "#00FF41",
}: {
  commits: CommitData[];
  baseColor?: string;
}) {
  return <HeatmapGrid commits={commits} baseColor={baseColor} columns={52} />;
}
