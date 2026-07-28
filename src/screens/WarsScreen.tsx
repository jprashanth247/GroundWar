import { Shield, Swords, Timer, Trophy } from "lucide-react-native";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import MapView, { Polygon, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { PulsingDot } from "@/components/PulsingDot";
import { colors, mapDarkStyle, radius, spacing, typography } from "@/constants/theme";
import { useInterval } from "@/hooks/useInterval";
import { useAppStore } from "@/state/useAppStore";
import type { War } from "@/types/domain";
import { formatCountdown } from "@/utils/date";
import { clamp } from "@/utils/format";
import { toMapCoordinates } from "@/utils/geo";

export function WarsScreen() {
  const user = useAppStore((state) => state.user);
  const wars = useAppStore((state) => state.wars);
  const settings = useAppStore((state) => state.settings);
  const [, setTick] = useState(Date.now());
  useInterval(() => setTick(Date.now()), 30_000);

  const activeWars = wars.filter((war) => war.status === "active");
  const completedWars = wars.filter((war) => war.status === "resolved");

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={activeWars}
        keyExtractor={(war) => war.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.kicker}>Wars</Text>
            <Text style={styles.title}>Active battles</Text>
          </View>
        }
        renderItem={({ item }) => <WarCard war={item} currentUserId={user?.uid} darkMap={settings.mapStyle === "dark"} />}
        ListFooterComponent={
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Completed wars</Text>
            {completedWars.length === 0 ? (
              <View style={styles.emptyState}>
                <Shield color={colors.textMuted} size={24} />
                <Text style={styles.emptyText}>Resolved war history will land here after the first battle closes.</Text>
              </View>
            ) : (
              completedWars.map((war) => <WarHistoryRow key={war.id} war={war} currentUserId={user?.uid} />)
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

function WarCard({ war, currentUserId, darkMap }: { war: War; currentUserId?: string; darkMap: boolean }) {
  const iAmChallenger = currentUserId === war.challengerUID;
  const opponentName = iAmChallenger ? war.defenderName : war.challengerName;
  const opponentColor = iAmChallenger ? war.defenderColor : war.challengerColor;
  const opponentInitial = opponentName.slice(0, 1).toUpperCase();
  const total = Math.max(1, war.challengerKm, war.defenderKm);
  const fortressMultiplier = 1 + war.fortressLevel * 0.25;
  const defenderProgress = clamp(war.defenderKm / (total * fortressMultiplier), 0, 1);
  const challengerProgress = clamp(war.challengerKm / total, 0, 1);
  const coordinates = toMapCoordinates(war.disputedZone);
  const center = coordinates[Math.floor(coordinates.length / 2)] ?? { latitude: 37.7831, longitude: -122.4039 };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Avatar emoji={opponentInitial} color={opponentColor} />
        <View style={styles.cardTitleBlock}>
          <Text style={styles.cardKicker}>Opponent</Text>
          <Text style={styles.cardTitle}>{opponentName}</Text>
        </View>
        <View style={styles.countdown}>
          <Timer color={colors.war} size={15} />
          <Text style={styles.countdownText}>{formatCountdown(war.endTime)}</Text>
        </View>
      </View>

      <View style={styles.warMapShell}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.warMap}
          customMapStyle={darkMap ? mapDarkStyle : undefined}
          initialRegion={{
            latitude: center.latitude,
            longitude: center.longitude,
            latitudeDelta: 0.018,
            longitudeDelta: 0.018
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >
          <Polygon coordinates={coordinates} fillColor="rgba(255,45,85,0.28)" strokeColor={colors.war} strokeWidth={3} />
        </MapView>
        <View style={styles.mapBadge}>
          <PulsingDot color={colors.war} size={12} />
          <Text style={styles.mapBadgeText}>Disputed zone</Text>
        </View>
      </View>

      <View style={styles.progressGroup}>
        <ProgressRow label={war.challengerName} color={war.challengerColor} km={war.challengerKm} progress={challengerProgress} />
        <ProgressRow label={`${war.defenderName} fortress x${fortressMultiplier.toFixed(2)}`} color={war.defenderColor} km={war.defenderKm} progress={defenderProgress} />
      </View>
    </View>
  );
}

function ProgressRow({ label, color, km, progress }: { label: string; color: string; km: number; progress: number }) {
  return (
    <View style={styles.progressRow}>
      <View style={styles.progressMeta}>
        <Text style={styles.progressLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.progressKm}>{km.toFixed(1)} km</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function WarHistoryRow({ war, currentUserId }: { war: War; currentUserId?: string }) {
  const won = war.winnerId === currentUserId;

  return (
    <View style={styles.historyRow}>
      {won ? <Trophy color={colors.gold} size={18} /> : <Swords color={colors.textMuted} size={18} />}
      <Text style={styles.historyText}>{won ? "Won" : "Lost"} against {currentUserId === war.challengerUID ? war.defenderName : war.challengerName}</Text>
      <Text style={[styles.historyBadge, won ? styles.winBadge : styles.lossBadge]}>{won ? "WIN" : "LOSS"}</Text>
    </View>
  );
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
    color: colors.war,
    fontSize: 12
  },
  title: {
    ...typography.display,
    color: colors.text,
    fontSize: 34
  },
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.md
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  cardTitleBlock: {
    flex: 1
  },
  cardKicker: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12
  },
  cardTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 22
  },
  countdown: {
    flexDirection: "row",
    gap: spacing.xs,
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,45,85,0.12)"
  },
  countdownText: {
    ...typography.label,
    color: colors.war,
    fontSize: 12
  },
  warMapShell: {
    height: 150,
    overflow: "hidden",
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt
  },
  warMap: {
    flex: 1
  },
  mapBadge: {
    position: "absolute",
    left: spacing.sm,
    top: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: "rgba(5,8,16,0.8)",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill
  },
  mapBadgeText: {
    ...typography.label,
    color: colors.text,
    fontSize: 11
  },
  progressGroup: {
    gap: spacing.md
  },
  progressRow: {
    gap: spacing.xs
  },
  progressMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  progressLabel: {
    ...typography.label,
    flex: 1,
    color: colors.text,
    fontSize: 13
  },
  progressKm: {
    ...typography.label,
    color: colors.textMuted,
    fontSize: 12
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    overflow: "hidden",
    backgroundColor: colors.surfaceAlt
  },
  progressFill: {
    height: "100%"
  },
  historySection: {
    gap: spacing.md,
    marginTop: spacing.md
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 22
  },
  emptyState: {
    minHeight: 96,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.sm
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    fontSize: 13,
    lineHeight: 18
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.surface
  },
  historyText: {
    ...typography.body,
    color: colors.text,
    flex: 1
  },
  historyBadge: {
    ...typography.label,
    fontSize: 11,
    borderRadius: radius.sm,
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  winBadge: {
    color: colors.background,
    backgroundColor: colors.conquest
  },
  lossBadge: {
    color: colors.white,
    backgroundColor: colors.war
  }
});
