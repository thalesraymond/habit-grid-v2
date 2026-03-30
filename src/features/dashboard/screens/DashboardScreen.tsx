import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useTheme } from "@/core/theme";
import {
  initializeDatabase,
  getAllActiveHabits,
  getTodayLogs,
  logHabitCommand,
  unlogHabitCommand,
  archiveHabitCommand,
  getAggregatedCommits,
  getHabitLogDates,
} from "@/core/database";
import { getTodayDate, isHabitActiveToday, subtractDays } from "@/shared/utils";
import { calculateStreak } from "@/shared/utils/habits";
import { HeatmapGrid } from "../components/HeatmapGrid";
import { StreakCard } from "../components/StreakCard";
import type { Habit, HabitWithStreak, CommitData } from "@/shared/types";

export default function DashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [habits, setHabits] = useState<HabitWithStreak[]>([]);
  const [commits, setCommits] = useState<CommitData[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(() => {
    try {
      initializeDatabase();
      const today = getTodayDate();
      const allHabits = getAllActiveHabits();
      const todayLogs = getTodayLogs(today);
      const todayLogMap = new Map(todayLogs.map((l) => [l.habit_id, l.commit_count]));

      // Filter today's active habits
      const todayHabits = allHabits.filter((h) =>
        isHabitActiveToday(h.frequency_type, h.frequency_config, today)
      );

      // Calculate streaks
      const habitsWithStreaks: HabitWithStreak[] = todayHabits.map((h) => {
        const logDates = getHabitLogDates(h.id);
        const streak = calculateStreak(logDates, today);
        return {
          ...h,
          streak,
          completedToday: todayLogMap.has(h.id),
        };
      });

      setHabits(habitsWithStreaks);

      // Load heatmap data (last 6 months)
      const startDate = subtractDays(today, 182);
      const commitData = getAggregatedCommits(startDate, today);
      setCommits(commitData);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleToggle = (habitId: string, isCompleted: boolean) => {
    const today = getTodayDate();

    // Optimistic update
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId ? { ...h, completedToday: !isCompleted } : h
      )
    );

    try {
      if (isCompleted) {
        unlogHabitCommand(habitId, today);
      } else {
        logHabitCommand(habitId, today);
      }
      // Reload to get fresh data
      setTimeout(loadData, 100);
    } catch (err) {
      // Revert on error
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habitId ? { ...h, completedToday: isCompleted } : h
        )
      );
    }
  };

  const handleArchive = (habitId: string) => {
    try {
      archiveHabitCommand(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
    } catch (err) {
      console.error("Failed to archive:", err);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  }, [loadData]);

  const completedCount = habits.filter((h) => h.completedToday).length;
  const totalCount = habits.length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.logo, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
          {"HABIT_GRID"}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
          {`// ${getTodayDate()}`}
        </Text>
      </View>

      {/* Heatmap */}
      <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* contribution_matrix */"}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <HeatmapGrid commits={commits} />
        </ScrollView>
      </View>

      {/* Today's Checklist */}
      <View style={styles.section}>
        <View style={styles.checklistHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
            {"/* today_deployment */"}
          </Text>
          <Text style={[styles.counter, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            {`${completedCount}/${totalCount}`}
          </Text>
        </View>

        {habits.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.emptyText, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
              {"// no protocols deployed"}
            </Text>
            <Text style={[styles.emptyHint, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
              {"Add your first habit to get started"}
            </Text>
          </View>
        ) : (
          <View style={styles.checklist}>
            {habits.map((habit) => (
              <TouchableOpacity
                key={habit.id}
                style={[
                  styles.checkItem,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: habit.completedToday ? habit.color_hex : theme.colors.border,
                    borderLeftWidth: 3,
                    borderLeftColor: habit.color_hex,
                  },
                ]}
                onPress={() => handleToggle(habit.id, habit.completedToday)}
                onLongPress={() => handleArchive(habit.id)}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: habit.completedToday ? habit.color_hex : theme.colors.textMuted,
                      backgroundColor: habit.completedToday ? habit.color_hex : "transparent",
                    },
                  ]}
                >
                  {habit.completedToday && (
                    <Text style={{ color: theme.colors.background, fontSize: 10, fontWeight: "700" }}>✓</Text>
                  )}
                </View>
                <View style={styles.checkContent}>
                  <Text
                    style={[
                      styles.checkTitle,
                      {
                        color: habit.completedToday ? theme.colors.textMuted : theme.colors.textPrimary,
                        fontFamily: theme.fonts.bodyMedium,
                        textDecorationLine: habit.completedToday ? "line-through" : "none",
                      },
                    ]}
                  >
                    {habit.title}
                  </Text>
                  {habit.streak > 0 && (
                    <Text style={[styles.streakBadge, { color: habit.color_hex, fontFamily: theme.fonts.mono }]}>
                      {`🔥 ${habit.streak}d`}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Streak Cards */}
      {habits.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
            {"/* active_streaks */"}
          </Text>
          <View style={styles.streakGrid}>
            {habits.map((habit) => (
              <StreakCard
                key={habit.id}
                title={habit.title}
                colorHex={habit.color_hex}
                streak={habit.streak}
              />
            ))}
          </View>
        </View>
      )}

      {/* Navigation Buttons */}
      <View style={styles.navButtons}>
        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: theme.colors.primaryDim, borderColor: theme.colors.primary }]}
          onPress={() => router.push("/add-habit")}
        >
          <Text style={[styles.navButtonText, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            {"+ new_protocol"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={() => router.push("/insights")}
        >
          <Text style={[styles.navButtonText, { color: theme.colors.secondary, fontFamily: theme.fonts.heading }]}>
            {"$ insights --analyze"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          onPress={() => router.push("/sync")}
        >
          <Text style={[styles.navButtonText, { color: theme.colors.textSecondary, fontFamily: theme.fonts.heading }]}>
            {"☁ cloud_sync"}
          </Text>
        </TouchableOpacity>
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
  header: {
    marginBottom: 24,
    gap: 4,
  },
  logo: {
    fontSize: 28,
  },
  subtitle: {
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  sectionTitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  checklistHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counter: {
    fontSize: 18,
  },
  emptyState: {
    borderWidth: 1,
    borderRadius: 8,
    borderStyle: "dashed",
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
  },
  emptyHint: {
    fontSize: 12,
  },
  checklist: {
    gap: 8,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  checkContent: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  checkTitle: {
    fontSize: 15,
    flex: 1,
  },
  streakBadge: {
    fontSize: 11,
  },
  streakGrid: {
    gap: 8,
  },
  navButtons: {
    gap: 10,
    marginTop: 8,
  },
  navButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  navButtonText: {
    fontSize: 14,
  },
});
