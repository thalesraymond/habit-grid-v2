import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { z } from "zod";
import { useTheme } from "@/core/theme";
import { insertHabitCommand, initializeDatabase } from "@/core/database";
import { ColorPicker } from "../components/ColorPicker";
import { FrequencySelector } from "../components/FrequencySelector";

const habitSchema = z.object({
  title: z.string().min(1, "Protocol name required").max(50),
  objective: z.string().max(200).optional(),
  color_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex"),
  frequency_type: z.enum(["daily", "specific_days", "weekly"]),
  frequency_config: z.string(),
});

export default function AddHabitScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [colorHex, setColorHex] = useState("#00FF41");
  const [frequencyType, setFrequencyType] = useState<"daily" | "specific_days" | "weekly">("daily");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [weeklyTarget, setWeeklyTarget] = useState(3);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const getFrequencyConfig = (): string => {
    switch (frequencyType) {
      case "daily":
        return "[]";
      case "specific_days":
        return JSON.stringify(selectedDays);
      case "weekly":
        return String(weeklyTarget);
    }
  };

  const handleSubmit = () => {
    const data = {
      title: title.trim(),
      objective: objective.trim(),
      color_hex: colorHex,
      frequency_type: frequencyType,
      frequency_config: getFrequencyConfig(),
    };

    const result = habitSchema.safeParse(data);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((e) => {
        const field = e.path[0];
        if (field) fieldErrors[String(field)] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (frequencyType === "specific_days" && selectedDays.length === 0) {
      setErrors({ frequency_config: "Select at least one day" });
      return;
    }

    try {
      initializeDatabase();
      insertHabitCommand(data);
      router.back();
    } catch (err) {
      Alert.alert("Error", "Failed to initialize protocol. Try again.");
    }
  };

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.backButton, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
              {"< back"}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            {"// NEW_PROTOCOL"}
          </Text>
        </View>

        {/* Title Field */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.colors.primary, fontFamily: theme.fonts.mono }]}>
            {"protocol.name ="}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.surface,
                color: theme.colors.textPrimary,
                fontFamily: theme.fonts.body,
                borderColor: errors.title ? theme.colors.error : theme.colors.border,
              },
            ]}
            value={title}
            onChangeText={(t) => { setTitle(t); setErrors({}); }}
            placeholder="e.g., meditation_session"
            placeholderTextColor={theme.colors.textMuted}
            maxLength={50}
          />
          {errors.title && (
            <Text style={[styles.error, { color: theme.colors.error, fontFamily: theme.fonts.body }]}>
              {`// ERROR: ${errors.title}`}
            </Text>
          )}
        </View>

        {/* Objective Field */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.colors.primary, fontFamily: theme.fonts.mono }]}>
            {"protocol.objective ="}
          </Text>
          <TextInput
            style={[
              styles.input,
              styles.multilineInput,
              {
                backgroundColor: theme.colors.surface,
                color: theme.colors.textPrimary,
                fontFamily: theme.fonts.body,
                borderColor: theme.colors.border,
              },
            ]}
            value={objective}
            onChangeText={setObjective}
            placeholder="Optional description..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={200}
          />
        </View>

        {/* Color Picker */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.colors.primary, fontFamily: theme.fonts.mono }]}>
            {"protocol.color ="}
          </Text>
          <ColorPicker selectedColor={colorHex} onSelectColor={setColorHex} />
        </View>

        {/* Frequency Selector */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.colors.primary, fontFamily: theme.fonts.mono }]}>
            {"protocol.frequency ="}
          </Text>
          <FrequencySelector
            frequencyType={frequencyType}
            onChangeType={setFrequencyType}
            selectedDays={selectedDays}
            onToggleDay={toggleDay}
            weeklyTarget={weeklyTarget}
            onChangeWeeklyTarget={setWeeklyTarget}
          />
          {errors.frequency_config && (
            <Text style={[styles.error, { color: theme.colors.error, fontFamily: theme.fonts.body }]}>
              {`// ERROR: ${errors.frequency_config}`}
            </Text>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: theme.colors.primaryDim,
              borderColor: theme.colors.primary,
            },
          ]}
          onPress={handleSubmit}
        >
          <Text
            style={[
              styles.submitText,
              { color: theme.colors.primary, fontFamily: theme.fonts.heading },
            ]}
          >
            {"$ deploy --protocol"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    gap: 8,
  },
  backButton: {
    fontSize: 14,
  },
  title: {
    fontSize: 24,
  },
  field: {
    marginBottom: 24,
    gap: 8,
  },
  label: {
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  submitText: {
    fontSize: 16,
  },
});
