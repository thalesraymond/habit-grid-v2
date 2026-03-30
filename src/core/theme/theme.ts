export const theme = {
  colors: {
    background: "#0D1117",
    surface: "#161B22",
    surfaceLight: "#21262D",
    border: "#30363D",
    primary: "#00FF41",
    primaryDim: "rgba(0, 255, 65, 0.15)",
    secondary: "#58A6FF",
    error: "#FF453A",
    errorDim: "rgba(255, 69, 58, 0.15)",
    warning: "#FFD60A",
    warningDim: "rgba(255, 214, 10, 0.15)",
    textPrimary: "#E6EDF3",
    textSecondary: "#8B949E",
    textMuted: "#484F58",
    white: "#FFFFFF",
    black: "#000000",
    transparent: "transparent",
  },
  fonts: {
    heading: "SpaceGrotesk_700Bold",
    headingMedium: "SpaceGrotesk_500Medium",
    body: "Inter_400Regular",
    bodyMedium: "Inter_500Medium",
    bodySemiBold: "Inter_600SemiBold",
    bodyBold: "Inter_700Bold",
    mono: "SpaceGrotesk_400Regular",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 40,
  },
} as const;

export type Theme = typeof theme;
export type ThemeColors = keyof typeof theme.colors;
export type ThemeFonts = keyof typeof theme.fonts;
