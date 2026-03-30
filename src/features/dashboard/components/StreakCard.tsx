import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/core/theme";

interface StreakCardProps {
  title: string;
  colorHex: string;
  streak: number;
}

export function StreakCard({ title, colorHex, streak }: StreakCardProps) {
  const theme = useTheme();

  const getStreakLabel = (s: number): string => {
    if (s === 0) return "INACTIVE";
    if (s < 7) return "BUILDING";
    if (s < 30) return "ON_FIRE";
    return "LEGENDARY";
  };

  const progressWidth = Math.min((streak / 30) * 100, 100);

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: colorHex }]} />
        <Text
          style={[styles.title, { color: theme.colors.textPrimary, fontFamily: theme.fonts.bodyMedium }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text
          style={[styles.streakCount, { color: colorHex, fontFamily: theme.fonts.heading }]}
        >
          {streak}d
        </Text>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceLight }]}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${progressWidth}%`,
              backgroundColor: colorHex,
            } as any,
          ]}
        />
      </View>

      <Text
        style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}
      >
        {`status: ${getStreakLabel(streak)}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  title: {
    flex: 1,
    fontSize: 13,
  },
  streakCount: {
    fontSize: 16,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 2,
  },
  label: {
    fontSize: 10,
  },
});
