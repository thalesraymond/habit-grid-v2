import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "@/core/theme";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type FrequencyType = "daily" | "specific_days" | "weekly";

interface FrequencySelectorProps {
  frequencyType: FrequencyType;
  onChangeType: (type: FrequencyType) => void;
  selectedDays: number[];
  onToggleDay: (day: number) => void;
  weeklyTarget: number;
  onChangeWeeklyTarget: (target: number) => void;
}

export function FrequencySelector({
  frequencyType,
  onChangeType,
  selectedDays,
  onToggleDay,
  weeklyTarget,
  onChangeWeeklyTarget,
}: FrequencySelectorProps) {
  const theme = useTheme();

  const typeOptions: { label: string; value: FrequencyType }[] = [
    { label: "Daily", value: "daily" },
    { label: "Specific Days", value: "specific_days" },
    { label: "Weekly", value: "weekly" },
  ];

  return (
    <View style={styles.container}>
      {/* Segmented control */}
      <View style={[styles.segmented, { backgroundColor: theme.colors.surface }]}>
        {typeOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChangeType(opt.value)}
            style={[
              styles.segmentItem,
              frequencyType === opt.value && {
                backgroundColor: theme.colors.primaryDim,
                borderColor: theme.colors.primary,
                borderWidth: 1,
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  fontFamily: theme.fonts.bodyMedium,
                  color:
                    frequencyType === opt.value
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Day picker for specific_days */}
      {frequencyType === "specific_days" && (
        <View style={styles.dayPicker}>
          {DAYS.map((day, index) => {
            const isSelected = selectedDays.includes(index);
            return (
              <TouchableOpacity
                key={day}
                onPress={() => onToggleDay(index)}
                style={[
                  styles.dayButton,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primaryDim
                      : theme.colors.surface,
                    borderColor: isSelected
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      fontFamily: theme.fonts.bodyMedium,
                      color: isSelected
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Weekly target selector */}
      {frequencyType === "weekly" && (
        <View style={styles.weeklyContainer}>
          <Text
            style={{
              fontFamily: theme.fonts.body,
              color: theme.colors.textSecondary,
              fontSize: theme.fontSize.md,
            }}
          >
            Times per week:
          </Text>
          <View style={styles.weeklyButtons}>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => onChangeWeeklyTarget(n)}
                style={[
                  styles.weeklyButton,
                  {
                    backgroundColor:
                      weeklyTarget === n
                        ? theme.colors.primaryDim
                        : theme.colors.surface,
                    borderColor:
                      weeklyTarget === n
                        ? theme.colors.primary
                        : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: theme.fonts.bodyMedium,
                    color:
                      weeklyTarget === n
                        ? theme.colors.primary
                        : theme.colors.textSecondary,
                    fontSize: theme.fontSize.md,
                  }}
                >
                  {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  segmented: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  segmentText: {
    fontSize: 13,
  },
  dayPicker: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
  },
  dayText: {
    fontSize: 11,
  },
  weeklyContainer: {
    gap: 12,
  },
  weeklyButtons: {
    flexDirection: "row",
    gap: 8,
  },
  weeklyButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
});
