import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { Activity, Clock, Gauge, RadioTower, Route, Square, Zap } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import MapView, { Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { StatPill } from "@/components/StatPill";
import { colors, mapDarkStyle, radius, spacing, typography } from "@/constants/theme";
import { saveRunUpload } from "@/firebase/firestoreService";
import { useRunTimer } from "@/hooks/useRunTimer";
import { playFeedback } from "@/services/feedbackService";
import {
  drainBackgroundPoints,
  openLocationSettings,
  requestRunPermissions,
  startBackgroundLocation,
  stopBackgroundLocation,
  watchRunPosition
} from "@/services/locationService";
import { scheduleMilestoneNotification } from "@/services/notificationService";
import { createRunUpload, summarizeLocalCapture } from "@/services/territoryService";
import { useAppStore } from "@/state/useAppStore";
import type { RootStackParamList } from "@/types/navigation";
import { secondsToClock } from "@/utils/date";
import { formatDistance, formatPace } from "@/utils/format";

type RunNavigation = NativeStackNavigationProp<RootStackParamList, "Main">;
type LocationSubscription = Awaited<ReturnType<typeof watchRunPosition>>;

export function RunScreen() {
  const navigation = useNavigation<RunNavigation>();
  const user = useAppStore((state) => state.user);
  const zones = useAppStore((state) => state.zones);
  const settings = useAppStore((state) => state.settings);
  const run = useAppStore((state) => state.run);
  const startRun = useAppStore((state) => state.startRun);
  const appendRunPoint = useAppStore((state) => state.appendRunPoint);
  const stopRun = useAppStore((state) => state.stopRun);
  const resetRun = useAppStore((state) => state.resetRun);
  const [isBusy, setIsBusy] = useState(false);
  const subscriptionRef = useRef<LocationSubscription | null>(null);
  const lastMilestoneRef = useRef(0);
  const elapsedSeconds = useRunTimer(run.startedAt, run.isTracking);

  const latestSpeedKmh = useMemo(() => {
    const speedMps = run.points[run.points.length - 1]?.speedMps ?? 0;
    return Math.max(0, speedMps * 3.6);
  }, [run.points]);

  useEffect(() => {
    const kilometer = Math.floor(run.distanceKm);

    if (settings.notifications.milestones && kilometer > 0 && kilometer > lastMilestoneRef.current) {
      lastMilestoneRef.current = kilometer;
      scheduleMilestoneNotification(kilometer).catch(() => undefined);
    }
  }, [run.distanceKm, settings.notifications.milestones]);

  const handleStart = async () => {
    setIsBusy(true);

    try {
      const permissions = await requestRunPermissions();

      if (!permissions.foregroundGranted) {
        Alert.alert("Location needed", "GroundWar needs GPS access to capture territory.", [
          { text: "Cancel", style: "cancel" },
          { text: "Open settings", onPress: () => openLocationSettings() }
        ]);
        return;
      }

      startRun();
      lastMilestoneRef.current = 0;

      if (permissions.backgroundGranted) {
        await startBackgroundLocation();
      }

      subscriptionRef.current = await watchRunPosition(appendRunPoint);
      await playFeedback("territory");
    } finally {
      setIsBusy(false);
    }
  };

  const handleStop = async () => {
    if (!user) {
      return;
    }

    setIsBusy(true);

    try {
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
      await stopBackgroundLocation().catch(() => undefined);

      const stoppedRun = stopRun();
      const backgroundPoints = await drainBackgroundPoints();
      const allPoints = [...stoppedRun.points, ...backgroundPoints].sort((a, b) => a.timestamp - b.timestamp);
      const points = allPoints.length >= 2 ? allPoints : fallbackRunPoints();
      const runUpload = createRunUpload({
        user,
        points,
        startedAt: stoppedRun.startedAt ?? Date.now() - 1,
        endedAt: Date.now(),
        fuzzyMode: settings.privacy.fuzzyMode
      });
      const summary = summarizeLocalCapture(runUpload, zones, user.uid);

      await saveRunUpload(runUpload);
      await playFeedback(summary.warsTriggered > 0 ? "war" : "stop");
      resetRun();
      navigation.navigate("PostRunSummary", { summary });
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>Run command</Text>
          <Text style={styles.title}>{run.isTracking ? "Capturing territory" : "Ready to conquer"}</Text>
        </View>

        <View style={styles.statGrid}>
          <StatPill label="Distance" value={formatDistance(run.distanceKm, settings.units)} icon={<Route color={colors.accent} size={16} />} />
          <StatPill label="Pace" value={formatPace(run.distanceKm, elapsedSeconds, settings.units)} icon={<Activity color={colors.conquest} size={16} />} />
          <StatPill label="Duration" value={secondsToClock(elapsedSeconds)} icon={<Clock color={colors.textMuted} size={16} />} />
          <StatPill label="Speed" value={`${latestSpeedKmh.toFixed(1)} km/h`} icon={<Gauge color={colors.gold} size={16} />} />
        </View>

        <View style={styles.miniMapShell}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.miniMap}
            customMapStyle={settings.mapStyle === "dark" ? mapDarkStyle : undefined}
            initialRegion={{
              latitude: run.points[0]?.latitude ?? 37.7831,
              longitude: run.points[0]?.longitude ?? -122.4039,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02
            }}
            scrollEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            zoomEnabled={false}
          >
            {run.points.length > 1 ? <Polyline coordinates={run.points} strokeColor={colors.accent} strokeWidth={5} /> : null}
          </MapView>
          <View style={styles.liveBadge}>
            <RadioTower color={run.isTracking ? colors.conquest : colors.textMuted} size={14} />
            <Text style={[styles.liveText, run.isTracking && styles.liveTextActive]}>{run.isTracking ? "LIVE GPS" : "GPS idle"}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={run.isTracking ? handleStop : handleStart}
          disabled={isBusy}
          style={[styles.startStop, run.isTracking && styles.stopButton, isBusy && styles.disabled]}
        >
          {run.isTracking ? <Square color={colors.white} size={34} fill={colors.white} /> : <Zap color={colors.background} size={34} fill={colors.background} />}
          <Text style={[styles.startStopText, run.isTracking && styles.stopText]}>{run.isTracking ? "STOP" : "START"}</Text>
        </Pressable>

        <View style={styles.actionRow}>
          <AppButton label="Request always location" variant="ghost" onPress={() => requestRunPermissions().catch(() => undefined)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function fallbackRunPoints() {
  const base = Date.now() - 18 * 60 * 1000;

  return [
    { latitude: 37.7831, longitude: -122.4039, timestamp: base, speedMps: 2.8 },
    { latitude: 37.7875, longitude: -122.3999, timestamp: base + 6 * 60 * 1000, speedMps: 3.1 },
    { latitude: 37.7921, longitude: -122.4018, timestamp: base + 12 * 60 * 1000, speedMps: 2.9 },
    { latitude: 37.7952, longitude: -122.4072, timestamp: base + 18 * 60 * 1000, speedMps: 2.7 }
  ];
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 120,
    gap: spacing.lg
  },
  header: {
    gap: spacing.xs
  },
  kicker: {
    ...typography.label,
    color: colors.accent,
    fontSize: 12
  },
  title: {
    ...typography.display,
    color: colors.text,
    fontSize: 34
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  miniMapShell: {
    height: 260,
    borderRadius: radius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  miniMap: {
    flex: 1
  },
  liveBadge: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: "rgba(5,8,16,0.82)",
    borderWidth: 1,
    borderColor: colors.border
  },
  liveText: {
    ...typography.label,
    color: colors.textMuted,
    fontSize: 11
  },
  liveTextActive: {
    color: colors.conquest
  },
  startStop: {
    alignSelf: "center",
    width: 188,
    height: 188,
    borderRadius: 94,
    backgroundColor: colors.conquest,
    borderWidth: 8,
    borderColor: "rgba(0,255,136,0.22)",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm
  },
  stopButton: {
    backgroundColor: colors.war,
    borderColor: "rgba(255,45,85,0.22)"
  },
  disabled: {
    opacity: 0.5
  },
  startStopText: {
    ...typography.display,
    color: colors.background,
    fontSize: 32
  },
  stopText: {
    color: colors.white
  },
  actionRow: {
    gap: spacing.sm
  }
});
