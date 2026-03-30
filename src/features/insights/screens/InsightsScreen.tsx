import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useTheme } from "@/core/theme";
import {
  initializeDatabase,
  getAllActiveHabits,
  getHabitCommits,
  getHabitLogDates,
} from "@/core/database";
import { getTodayDate, subtractDays, getDayOfWeek, getDayName } from "@/shared/utils";
import { calculateStreak } from "@/shared/utils/habits";
import type { Habit, InsightData } from "@/shared/types";

// ─── Analytics Utilities ─────────────────────────────────────────────

function calculateFocusSpread(habits: Habit[], today: string): InsightData[] {
  const startDate = subtractDays(today, 30);
  let totalAllCommits = 0;
  const data: InsightData[] = [];

  for (const habit of habits) {
    const commits = getHabitCommits(habit.id, startDate, today);
    const total = commits.reduce((sum, c) => sum + c.count, 0);
    totalAllCommits += total;
    data.push({
      habitId: habit.id,
      habitTitle: habit.title,
      colorHex: habit.color_hex,
      totalCommits: total,
      percentage: 0,
    });
  }

  // Calculate percentages
  for (const d of data) {
    d.percentage = totalAllCommits > 0 ? Math.round((d.totalCommits / totalAllCommits) * 100) : 0;
  }

  return data.sort((a, b) => b.percentage - a.percentage);
}

interface RiskInsight {
  habitTitle: string;
  colorHex: string;
  riskyDay: string;
  failureRate: number;
}

function calculateNeuralInsights(habits: Habit[], today: string): RiskInsight[] {
  const insights: RiskInsight[] = [];
  const dayWindow = 60;
  const startDate = subtractDays(today, dayWindow);

  for (const habit of habits) {
    const logDates = new Set(
      getHabitCommits(habit.id, startDate, today).map((c) => c.date)
    );

    // Count failures per day of week
    const dayFailures: Record<number, number> = {};
    const dayTotal: Record<number, number> = {};

    for (let i = 0; i < dayWindow; i++) {
      const date = subtractDays(today, i);
      const dow = getDayOfWeek(date);
      dayTotal[dow] = (dayTotal[dow] || 0) + 1;
      if (!logDates.has(date)) {
        dayFailures[dow] = (dayFailures[dow] || 0) + 1;
      }
    }

    // Find the day with highest failure rate
    let maxFailRate = 0;
    let riskyDow = 0;
    for (let d = 0; d < 7; d++) {
      const total = dayTotal[d] || 1;
      const failures = dayFailures[d] || 0;
      const rate = failures / total;
      if (rate > maxFailRate) {
        maxFailRate = rate;
        riskyDow = d;
      }
    }

    if (maxFailRate > 0.5) {
      insights.push({
        habitTitle: habit.title,
        colorHex: habit.color_hex,
        riskyDay: getDayName(riskyDow),
        failureRate: Math.round(maxFailRate * 100),
      });
    }
  }

  return insights;
}

interface KpiData {
  totalCommits: number;
  longestStreak: number;
  activeHabits: number;
  completionRate: number;
}

function calculateKpis(habits: Habit[], today: string): KpiData {
  let totalCommits = 0;
  let longestStreak = 0;
  const dayWindow = 30;
  const startDate = subtractDays(today, dayWindow);
  let totalExpected = 0;
  let totalCompleted = 0;

  for (const habit of habits) {
    const commits = getHabitCommits(habit.id, startDate, today);
    const commitTotal = commits.reduce((s, c) => s + c.count, 0);
    totalCommits += commitTotal;

    const logDates = getHabitLogDates(habit.id);
    const streak = calculateStreak(logDates, today);
    if (streak > longestStreak) longestStreak = streak;

    // Completion rate calculation
    totalExpected += dayWindow;
    totalCompleted += commits.length;
  }

  return {
    totalCommits,
    longestStreak,
    activeHabits: habits.length,
    completionRate: totalExpected > 0 ? Math.round((totalCompleted / totalExpected) * 100) : 0,
  };
}

// ─── Component ───────────────────────────────────────────────────────

export default function InsightsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [focusSpread, setFocusSpread] = useState<InsightData[]>([]);
  const [riskInsights, setRiskInsights] = useState<RiskInsight[]>([]);
  const [kpis, setKpis] = useState<KpiData>({ totalCommits: 0, longestStreak: 0, activeHabits: 0, completionRate: 0 });
  const [comparisonData, setComparisonData] = useState<{ period: string; commits: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      try {
        initializeDatabase();
        const today = getTodayDate();
        const habits = getAllActiveHabits();

        setFocusSpread(calculateFocusSpread(habits, today));
        setRiskInsights(calculateNeuralInsights(habits, today));
        setKpis(calculateKpis(habits, today));

        // Epoch comparison
        const periods = [
          { label: "Last 15d", days: 15 },
          { label: "Last 30d", days: 30 },
          { label: "Today", days: 1 },
        ];

        const comparison = periods.map(({ label, days }) => {
          const start = subtractDays(today, days);
          let total = 0;
          for (const h of habits) {
            const commits = getHabitCommits(h.id, start, today);
            total += commits.reduce((s, c) => s + c.count, 0);
          }
          return { period: label, commits: total };
        });

        setComparisonData(comparison);
      } catch (err) {
        console.error("Failed to load insights:", err);
      }
    }, [])
  );

  const maxComparison = Math.max(...comparisonData.map((c) => c.commits), 1);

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
      <Text style={[styles.title, { color: theme.colors.secondary, fontFamily: theme.fonts.heading }]}>
        {"// NEURAL_INSIGHTS"}
      </Text>

      {/* KPI Grid */}
      <View style={styles.kpiGrid}>
        {[
          { label: "total_commits", value: String(kpis.totalCommits), color: theme.colors.primary },
          { label: "longest_streak", value: `${kpis.longestStreak}d`, color: theme.colors.warning },
          { label: "active_protocols", value: String(kpis.activeHabits), color: theme.colors.secondary },
          { label: "completion_%", value: `${kpis.completionRate}%`, color: kpis.completionRate >= 70 ? theme.colors.primary : theme.colors.error },
        ].map((kpi) => (
          <View
            key={kpi.label}
            style={[styles.kpiCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <Text style={[styles.kpiValue, { color: kpi.color, fontFamily: theme.fonts.heading }]}>
              {kpi.value}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
              {kpi.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Epoch Comparison */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* temporal_comparison */"}
        </Text>
        {comparisonData.map((item) => (
          <View key={item.period} style={styles.barRow}>
            <Text style={[styles.barLabel, { color: theme.colors.textSecondary, fontFamily: theme.fonts.body }]}>
              {item.period}
            </Text>
            <View style={[styles.barTrack, { backgroundColor: theme.colors.surfaceLight }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(item.commits / maxComparison) * 100}%`,
                    backgroundColor: theme.colors.secondary,
                  } as any,
                ]}
              />
            </View>
            <Text style={[styles.barValue, { color: theme.colors.textPrimary, fontFamily: theme.fonts.heading }]}>
              {item.commits}
            </Text>
          </View>
        ))}
      </View>

      {/* Focus Spread */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* focus_spread_30d */"}
        </Text>
        {focusSpread.length === 0 ? (
          <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.mono, fontSize: 12 }}>
            // insufficient data
          </Text>
        ) : (
          focusSpread.map((item) => (
            <View key={item.habitId} style={styles.barRow}>
              <Text
                style={[styles.barLabel, { color: theme.colors.textSecondary, fontFamily: theme.fonts.body }]}
                numberOfLines={1}
              >
                {item.habitTitle}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: theme.colors.surfaceLight }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${item.percentage}%`,
                      backgroundColor: item.colorHex,
                    } as any,
                  ]}
                />
              </View>
              <Text style={[styles.barValue, { color: item.colorHex, fontFamily: theme.fonts.heading }]}>
                {`${item.percentage}%`}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Neural Risk Insights */}
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* risk_assessment */"}
        </Text>
        {riskInsights.length === 0 ? (
          <Text style={{ color: theme.colors.primary, fontFamily: theme.fonts.mono, fontSize: 12 }}>
            // no risk vectors detected ✓
          </Text>
        ) : (
          riskInsights.map((risk, i) => (
            <View
              key={i}
              style={[styles.riskCard, { backgroundColor: theme.colors.errorDim, borderColor: theme.colors.error }]}
            >
              <View style={styles.riskHeader}>
                <View style={[styles.dot, { backgroundColor: risk.colorHex }]} />
                <Text style={[styles.riskTitle, { color: theme.colors.textPrimary, fontFamily: theme.fonts.bodyMedium }]}>
                  {risk.habitTitle}
                </Text>
              </View>
              <Text style={[styles.riskBody, { color: theme.colors.error, fontFamily: theme.fonts.mono }]}>
                {`⚠ ${risk.failureRate}% failure rate on ${risk.riskyDay}s`}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  backButton: { fontSize: 14, marginBottom: 16 },
  title: { fontSize: 24, marginBottom: 24 },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  kpiCard: {
    width: "47%",
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  kpiValue: { fontSize: 24 },
  kpiLabel: { fontSize: 10 },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 12 },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barLabel: { width: 80, fontSize: 12 },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },
  barValue: { width: 40, textAlign: "right", fontSize: 13 },
  riskCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    gap: 6,
  },
  riskHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  riskTitle: { fontSize: 13 },
  riskBody: { fontSize: 11 },
});
