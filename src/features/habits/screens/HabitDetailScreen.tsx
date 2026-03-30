import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useFocusEffect } from "expo-router";
import { useTheme } from "@/core/theme";
import {
  initializeDatabase,
  getHabitById,
  getHabitCommits,
  getHabitLogDates,
} from "@/core/database";
import { getTodayDate, subtractDays } from "@/shared/utils";
import { calculateStreak } from "@/shared/utils/habits";
import { YearlyHeatmapGrid } from "@/features/dashboard/components/HeatmapGrid";
import type { Habit, CommitData } from "@/shared/types";

export default function HabitDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [habit, setHabit] = useState<Habit | null>(null);
  const [commits, setCommits] = useState<CommitData[]>([]);
  const [streak, setStreak] = useState(0);
  const [totalCommits, setTotalCommits] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      try {
        initializeDatabase();
        const h = getHabitById(id);
        if (!h) return;
        setHabit(h);

        const today = getTodayDate();
        const startDate = subtractDays(today, 365);
        const commitData = getHabitCommits(id, startDate, today);
        setCommits(commitData);

        const logDates = getHabitLogDates(id);
        setStreak(calculateStreak(logDates, today));

        const total = commitData.reduce((sum, c) => sum + c.count, 0);
        setTotalCommits(total);
      } catch (err) {
        console.error("Failed to load habit detail:", err);
      }
    }, [id])
  );

  if (!habit) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.mono }}>
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={[styles.backButton, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"< back"}
        </Text>
      </TouchableOpacity>

      <View style={styles.titleRow}>
        <View style={[styles.colorDot, { backgroundColor: habit.color_hex }]} />
        <Text style={[styles.title, { color: theme.colors.textPrimary, fontFamily: theme.fonts.heading }]}>
          {habit.title}
        </Text>
      </View>

      {habit.objective ? (
        <Text style={[styles.objective, { color: theme.colors.textSecondary, fontFamily: theme.fonts.body }]}>
          {habit.objective}
        </Text>
      ) : null}

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: habit.color_hex, fontFamily: theme.fonts.heading }]}>
            {streak}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
            streak_days
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: habit.color_hex, fontFamily: theme.fonts.heading }]}>
            {totalCommits}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
            total_commits
          </Text>
        </View>
      </View>

      {/* Yearly Heatmap */}
      <View style={[styles.heatmapCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* yearly_contribution_map */"}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <YearlyHeatmapGrid commits={commits} baseColor={habit.color_hex} />
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backButton: {
    fontSize: 14,
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  title: {
    fontSize: 24,
  },
  objective: {
    fontSize: 14,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 28,
  },
  statLabel: {
    fontSize: 10,
  },
  heatmapCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 12,
  },
});
