import { useNavigation } from "@react-navigation/native";
import { Award, Dumbbell, Settings, Shield, Users } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { Avatar } from "@/components/Avatar";
import { StatPill } from "@/components/StatPill";
import { achievementCatalog } from "@/constants/game";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useAppStore } from "@/state/useAppStore";
import type { RootStackParamList } from "@/types/navigation";
import { formatArea, formatDistance } from "@/utils/format";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<Navigation>();
  const user = useAppStore((state) => state.user);
  const clan = useAppStore((state) => state.clan);
  const settings = useAppStore((state) => state.settings);

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <Avatar emoji={user.avatarEmoji} color={user.color} size={76} />
          <View style={styles.profileCopy}>
            <Text style={styles.kicker}>{user.rankTitle}</Text>
            <Text style={styles.title}>{user.username}</Text>
            <Text style={styles.meta}>{user.clanName ?? "Solo runner"}</Text>
          </View>
        </View>

        <View style={styles.statGrid}>
          <StatPill label="Total run" value={formatDistance(user.stats.totalKmRun, settings.units)} icon={<Dumbbell color={colors.accent} size={16} />} />
          <StatPill label="Zones" value={`${user.stats.zonesHeld}`} tone="conquest" />
          <StatPill label="Wars W/L" value={`${user.stats.warsWon}/${user.stats.warsLost}`} />
          <StatPill label="Largest" value={formatArea(user.stats.largestSingleZoneKm2, settings.units)} />
          <StatPill label="Streak" value={`${user.stats.currentStreak}d`} />
          <StatPill label="Month" value={formatArea(user.stats.territoryKm2Month, settings.units)} tone="accent" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.achievementGrid}>
            {achievementCatalog.map((achievement) => {
              const unlocked = user.achievements.includes(achievement.id);

              return (
                <View key={achievement.id} style={[styles.achievement, unlocked && styles.achievementUnlocked]}>
                  <Award color={unlocked ? colors.gold : colors.textMuted} size={20} />
                  <Text style={styles.achievementName}>{achievement.name}</Text>
                  <Text style={styles.achievementDescription}>{achievement.description}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clan</Text>
          <View style={styles.linkCard}>
            <Users color={clan?.color ?? colors.textMuted} size={24} />
            <View style={styles.linkCopy}>
              <Text style={styles.linkTitle}>{clan?.name ?? "Create or join a clan"}</Text>
              <Text style={styles.linkMeta}>{clan ? `${clan.memberUIDs.length}/10 members` : "Clan wars unlock with 3+ members"}</Text>
            </View>
            <AppButton label="Open" variant="ghost" onPress={() => navigation.navigate("Clan")} />
          </View>
        </View>

        <View style={styles.actionRow}>
          <AppButton
            label="Settings"
            variant="ghost"
            icon={<Settings color={colors.text} size={18} />}
            onPress={() => navigation.navigate("Settings")}
          />
          <AppButton
            label="Defenses"
            variant="ghost"
            icon={<Shield color={colors.text} size={18} />}
            onPress={() => navigation.navigate("Main")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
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
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg
  },
  profileCopy: {
    flex: 1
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
  meta: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 13
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  section: {
    gap: spacing.md
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 22
  },
  achievementGrid: {
    gap: spacing.sm
  },
  achievement: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.xs
  },
  achievementUnlocked: {
    borderColor: "rgba(255,209,102,0.55)",
    backgroundColor: "rgba(255,209,102,0.08)"
  },
  achievementName: {
    ...typography.label,
    color: colors.text,
    fontSize: 15
  },
  achievementDescription: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12
  },
  linkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md
  },
  linkCopy: {
    flex: 1
  },
  linkTitle: {
    ...typography.label,
    color: colors.text,
    fontSize: 15
  },
  linkMeta: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm
  }
});
