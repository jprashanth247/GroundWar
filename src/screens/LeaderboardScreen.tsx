import { Crown, TrendingDown, TrendingUp } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp, Layout } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useAppStore } from "@/state/useAppStore";
import type { LeaderboardEntry, LeaderboardScope } from "@/types/domain";
import { formatArea, formatDistance } from "@/utils/format";

const scopeOptions: { label: string; value: LeaderboardScope }[] = [
  { label: "Global", value: "global" },
  { label: "Country", value: "country" },
  { label: "City", value: "city" },
  { label: "Friends", value: "friends" }
];

export function LeaderboardScreen() {
  const user = useAppStore((state) => state.user);
  const settings = useAppStore((state) => state.settings);
  const leaderboard = useAppStore((state) => state.leaderboard);
  const setLeaderboardScope = useAppStore((state) => state.setLeaderboardScope);
  const [scope, setScope] = useState<LeaderboardScope>("global");
  const [month] = useState("Current");

  const entries = useMemo(
    () =>
      leaderboard
        .map((entry) => ({ ...entry, scope }))
        .sort((a, b) => a.rank - b.rank),
    [leaderboard, scope]
  );
  const me = entries.find((entry) => entry.uid === user?.uid) ?? entries[0];

  const onScopeChange = (nextScope: LeaderboardScope) => {
    setScope(nextScope);
    setLeaderboardScope(nextScope);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.uid}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.kicker}>Leaderboard</Text>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Ranks</Text>
              <View style={styles.monthSelect}>
                <Text style={styles.monthText}>{month}</Text>
              </View>
            </View>
            <SegmentedControl options={scopeOptions} value={scope} onChange={onScopeChange} />
          </View>
        }
        renderItem={({ item, index }) => <LeaderboardRow entry={item} index={index} units={settings.units} />}
      />

      {me ? (
        <View style={styles.stickyRank}>
          <Text style={styles.stickyLabel}>Your rank</Text>
          <LeaderboardRow entry={me} index={me.rank - 1} units={settings.units} compact />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function LeaderboardRow({
  entry,
  index,
  units,
  compact
}: {
  entry: LeaderboardEntry;
  index: number;
  units: "km" | "miles";
  compact?: boolean;
}) {
  const rankDelta = entry.previousRank ? entry.previousRank - entry.rank : 0;
  const crownColor = entry.rank === 1 ? colors.gold : entry.rank === 2 ? colors.silver : entry.rank === 3 ? colors.bronze : null;

  return (
    <Animated.View entering={FadeInUp.delay(index * 60)} layout={Layout.springify()} style={[styles.row, compact && styles.compactRow]}>
      <View style={styles.rankBlock}>
        {crownColor ? <Crown color={crownColor} fill={crownColor} size={22} /> : <Text style={styles.rankText}>{entry.rank}</Text>}
      </View>
      <Avatar emoji={entry.avatarEmoji} color={entry.color} size={compact ? 36 : 44} />
      <View style={styles.rowCopy}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.username}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatArea(entry.territoryKm2, units)} territory
        </Text>
      </View>
      <View style={styles.scoreBlock}>
        <Text style={styles.score}>{formatDistance(entry.totalKmRun, units)}</Text>
        <View style={styles.deltaRow}>
          {rankDelta > 0 ? <TrendingUp color={colors.conquest} size={13} /> : rankDelta < 0 ? <TrendingDown color={colors.war} size={13} /> : null}
          <Text style={[styles.delta, rankDelta > 0 && styles.deltaUp, rankDelta < 0 && styles.deltaDown]}>
            {rankDelta === 0 ? "No move" : `${Math.abs(rankDelta)}`}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 180,
    gap: spacing.md
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm
  },
  kicker: {
    ...typography.label,
    color: colors.accent,
    fontSize: 12
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  title: {
    ...typography.display,
    color: colors.text,
    fontSize: 34
  },
  monthSelect: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface
  },
  monthText: {
    ...typography.label,
    color: colors.text,
    fontSize: 12
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 74,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md
  },
  compactRow: {
    minHeight: 62,
    paddingVertical: spacing.sm
  },
  rankBlock: {
    width: 30,
    alignItems: "center"
  },
  rankText: {
    ...typography.label,
    color: colors.textMuted,
    fontSize: 16
  },
  rowCopy: {
    flex: 1
  },
  name: {
    ...typography.headline,
    color: colors.text,
    fontSize: 18
  },
  meta: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12
  },
  scoreBlock: {
    alignItems: "flex-end",
    gap: spacing.xs
  },
  score: {
    ...typography.label,
    color: colors.text,
    fontSize: 12
  },
  deltaRow: {
    minHeight: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 2
  },
  delta: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 11
  },
  deltaUp: {
    color: colors.conquest
  },
  deltaDown: {
    color: colors.war
  },
  stickyRank: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: 88,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: "rgba(5,8,16,0.96)",
    padding: spacing.sm,
    gap: spacing.xs
  },
  stickyLabel: {
    ...typography.label,
    color: colors.accent,
    fontSize: 11,
    paddingHorizontal: spacing.xs
  }
});
