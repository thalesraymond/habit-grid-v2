import React from "react";
import {
  ScrollView,
  TouchableOpacity,
  View,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useTheme } from "@/core/theme";

const PRESET_COLORS = [
  "#00FF41", "#58A6FF", "#FF453A", "#FFD60A", "#BF5AF2",
  "#FF9F0A", "#30D158", "#64D2FF", "#FF375F", "#AC8E68",
  "#5E5CE6", "#FF6482", "#32ADE6", "#FF2D55", "#A2845E",
  "#00C7BE", "#FF9500", "#34C759", "#007AFF", "#AF52DE",
];

const SWATCH_SIZE = 40;
const SELECTED_BORDER = 3;

interface ColorPickerProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export function ColorPicker({ selectedColor, onSelectColor }: ColorPickerProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {PRESET_COLORS.map((color) => {
        const isSelected = selectedColor === color;
        return (
          <TouchableOpacity
            key={color}
            onPress={() => onSelectColor(color)}
            style={[
              styles.swatch,
              { backgroundColor: color },
              isSelected && {
                borderColor: theme.colors.white,
                borderWidth: SELECTED_BORDER,
              },
            ]}
          >
            {isSelected && (
              <View style={[styles.checkmark, { borderColor: theme.colors.background }]} />
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  swatch: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    backgroundColor: "white",
  },
});
