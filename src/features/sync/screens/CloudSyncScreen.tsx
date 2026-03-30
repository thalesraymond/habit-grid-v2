import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/core/theme";
import {
  initializeDatabase,
  getAllHabitsForExport,
  getAllLogsForExport,
  atomicSyncRestore,
} from "@/core/database";
import type { Habit, HabitLog } from "@/shared/types";

/**
 * NOTE: Google Sign-In and Drive API require native builds and OAuth credentials.
 * This screen provides the UI framework with placeholder auth/sync methods
 * that should be connected to actual Google APIs when native config is ready.
 */

type SyncStatus = "idle" | "signing_in" | "backing_up" | "restoring" | "success" | "error";

export default function CloudSyncScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [lastBackup, setLastBackup] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const serialializeData = (): string => {
    initializeDatabase();
    const habits = getAllHabitsForExport();
    const logs = getAllLogsForExport();
    return JSON.stringify({ habits, logs, exportedAt: new Date().toISOString() });
  };

  const handleSignIn = async () => {
    setStatus("signing_in");
    setStatusMessage("Authenticating with Google...");

    try {
      // Placeholder for: GoogleSignin.configure({ scopes: ['https://www.googleapis.com/auth/drive.appdata'] })
      // const userInfo = await GoogleSignin.signIn();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulated sign-in success
      setIsSignedIn(true);
      setStatus("idle");
      setStatusMessage("Connected to Google Drive (appData scope)");
    } catch (err) {
      setStatus("error");
      setStatusMessage("Google Sign-In requires native build configuration. See docs.");
    }
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    setStatus("idle");
    setStatusMessage("");
    setLastBackup(null);
  };

  const handleBackup = async () => {
    if (!isSignedIn) {
      Alert.alert("Not signed in", "Please sign in with Google first.");
      return;
    }

    setStatus("backing_up");
    setStatusMessage("Serializing database...");

    try {
      const payload = serialializeData();
      setStatusMessage(`Payload: ${(payload.length / 1024).toFixed(1)} KB`);

      // Placeholder for: GDrive multipart upload to appData folder
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const now = new Date().toISOString();
      setLastBackup(now);
      setStatus("success");
      setStatusMessage(`Backup complete: ${now}`);
    } catch (err) {
      setStatus("error");
      setStatusMessage("Backup failed. Check network connection.");
    }
  };

  const handleRestore = async () => {
    if (!isSignedIn) {
      Alert.alert("Not signed in", "Please sign in with Google first.");
      return;
    }

    Alert.alert(
      "Restore from Cloud?",
      "This will OVERWRITE all local data with the cloud backup. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restore",
          style: "destructive",
          onPress: async () => {
            setStatus("restoring");
            setStatusMessage("Downloading from Google Drive...");

            try {
              // Placeholder for: GDrive download from appData folder
              await new Promise((resolve) => setTimeout(resolve, 1500));

              // Placeholder: parse from cloud payload
              // const cloudData = JSON.parse(downloadedPayload);
              // atomicSyncRestore(cloudData.habits, cloudData.logs);

              setStatus("success");
              setStatusMessage("Database restored from cloud backup.");
            } catch (err) {
              setStatus("error");
              setStatusMessage("Restore failed. Database unchanged.");
            }
          },
        },
      ]
    );
  };

  const getStatusColor = () => {
    switch (status) {
      case "success": return theme.colors.primary;
      case "error": return theme.colors.error;
      case "idle": return theme.colors.textMuted;
      default: return theme.colors.warning;
    }
  };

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
      <Text style={[styles.title, { color: theme.colors.textPrimary, fontFamily: theme.fonts.heading }]}>
        {"// CLOUD_SYNC"}
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
        {"/* google_drive.appdata */"}
      </Text>

      {/* Status Display */}
      {statusMessage ? (
        <View style={[styles.statusCard, { backgroundColor: theme.colors.surface, borderColor: getStatusColor() }]}>
          {(status === "signing_in" || status === "backing_up" || status === "restoring") && (
            <ActivityIndicator size="small" color={theme.colors.warning} />
          )}
          <Text style={[styles.statusText, { color: getStatusColor(), fontFamily: theme.fonts.mono }]}>
            {statusMessage}
          </Text>
        </View>
      ) : null}

      {/* Auth Section */}
      <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* authentication */"}
        </Text>

        <View style={styles.authRow}>
          <View style={[styles.dot, { backgroundColor: isSignedIn ? theme.colors.primary : theme.colors.error }]} />
          <Text style={[styles.authStatus, { color: theme.colors.textPrimary, fontFamily: theme.fonts.body }]}>
            {isSignedIn ? "Connected" : "Not connected"}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: isSignedIn ? theme.colors.errorDim : theme.colors.primaryDim,
              borderColor: isSignedIn ? theme.colors.error : theme.colors.primary,
            },
          ]}
          onPress={isSignedIn ? handleSignOut : handleSignIn}
          disabled={status === "signing_in"}
        >
          <Text
            style={[
              styles.buttonText,
              {
                color: isSignedIn ? theme.colors.error : theme.colors.primary,
                fontFamily: theme.fonts.heading,
              },
            ]}
          >
            {isSignedIn ? "$ disconnect" : "$ google.auth --scope appdata"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sync Actions */}
      <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary, fontFamily: theme.fonts.mono }]}>
          {"/* sync_operations */"}
        </Text>

        {lastBackup && (
          <Text style={[styles.lastBackup, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
            {`last_backup: ${lastBackup}`}
          </Text>
        )}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.primaryDim, borderColor: theme.colors.primary }]}
          onPress={handleBackup}
          disabled={status === "backing_up" || status === "restoring"}
        >
          <Text style={[styles.buttonText, { color: theme.colors.primary, fontFamily: theme.fonts.heading }]}>
            {"$ backup --upload"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.colors.warningDim, borderColor: theme.colors.warning }]}
          onPress={handleRestore}
          disabled={status === "backing_up" || status === "restoring"}
        >
          <Text style={[styles.buttonText, { color: theme.colors.warning, fontFamily: theme.fonts.heading }]}>
            {"$ restore --overwrite"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={[styles.infoCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={[styles.infoText, { color: theme.colors.textMuted, fontFamily: theme.fonts.mono }]}>
          {"// Data is stored in Google Drive's hidden\n// application data folder. Only this app\n// can access it. No other permissions needed."}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  backButton: { fontSize: 14, marginBottom: 16 },
  title: { fontSize: 24, marginBottom: 4 },
  subtitle: { fontSize: 12, marginBottom: 24 },
  statusCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  statusText: { fontSize: 12, flex: 1 },
  section: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 12 },
  authRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  authStatus: { fontSize: 14 },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: { fontSize: 14 },
  lastBackup: { fontSize: 11 },
  infoCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
  },
  infoText: { fontSize: 11, lineHeight: 18 },
});
