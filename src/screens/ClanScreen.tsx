import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ChevronLeft, Crown, Palette, Users } from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { ToggleRow } from "@/components/ToggleRow";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useAppStore } from "@/state/useAppStore";
import type { RootStackParamList } from "@/types/navigation";
import { formatArea } from "@/utils/format";

type Props = NativeStackScreenProps<RootStackParamList, "Clan">;

export function ClanScreen({ navigation }: Props) {
  const clan = useAppStore((state) => state.clan);
  const user = useAppStore((state) => state.user);
  const settings = useAppStore((state) => state.settings);
  const setUser = useAppStore((state) => state.setUser);
  const setClan = useAppStore((state) => state.setClan);
  const [clanName, setClanName] = useState(clan?.name ?? "");
  const [joinCode, setJoinCode] = useState("");

  const createClan = () => {
    if (!user) {
      return;
    }

    const name = clanName.trim() || `${user.username}'s Clan`;
    const nextClan = {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      color: user.clanColor ?? user.color,
      ownerUID: user.uid,
      memberUIDs: [user.uid],
      territoryKm2: 0
    };

    setClan(nextClan);
    setUser({ ...user, clanId: nextClan.id, clanName: nextClan.name, clanColor: nextClan.color });
  };

  const joinClan = () => {
    if (!user || !joinCode.trim()) {
      Alert.alert("Join code needed", "Enter a clan code to join.");
      return;
    }

    const code = joinCode.trim();
    const nextClan = {
      id: code.toLowerCase(),
      name: code,
      color: "#00D4FF",
      ownerUID: user.uid,
      memberUIDs: [user.uid],
      territoryKm2: 0
    };

    setClan(nextClan);
    setUser({ ...user, clanId: nextClan.id, clanName: nextClan.name, clanColor: nextClan.color });
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={colors.text} size={22} />
        </Pressable>
        <Text style={styles.topTitle}>Clan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={[styles.clanBadge, { backgroundColor: clan?.color ?? colors.surfaceAlt }]}>
            <Users color={colors.background} size={30} />
          </View>
          <Text style={styles.kicker}>{clan ? `${clan.memberUIDs.length}/10 members` : "v1 clans"}</Text>
          <Text style={styles.title}>{clan?.name ?? "No clan yet"}</Text>
          <Text style={styles.meta}>
            {clan ? `${formatArea(clan.territoryKm2, settings.units)} held together` : "Create or join a 10 runner squad."}
          </Text>
        </View>

        {user ? (
          <View style={styles.panel}>
            <ToggleRow
              label="Show clan color"
              description="Use clan color instead of personal color on map polygons."
              value={Boolean(user.useClanColor)}
              icon={<Palette color={clan?.color ?? colors.accent} size={18} />}
              onChange={(useClanColor) => setUser({ ...user, useClanColor })}
            />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Clan war rule</Text>
          <View style={styles.ruleCard}>
            <Crown color={colors.gold} size={22} />
            <Text style={styles.ruleText}>When 3+ members from opposing clans overlap territory, a 48 hour clan war starts and total clan kilometers decide the disputed polygon.</Text>
          </View>
        </View>

        <View style={styles.panelPadded}>
          <TextInput
            value={clanName}
            onChangeText={setClanName}
            placeholder="Clan name"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
          <TextInput
            value={joinCode}
            onChangeText={setJoinCode}
            placeholder="Join code"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            style={styles.input}
          />
        </View>

        <View style={styles.actionRow}>
          <AppButton label={clan ? "Update clan" : "Create clan"} onPress={createClan} />
          <AppButton label="Join code" variant="ghost" onPress={joinClan} />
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface
  },
  topTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 24
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 80,
    gap: spacing.lg
  },
  heroCard: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm
  },
  clanBadge: {
    width: 58,
    height: 58,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center"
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
  panel: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md
  },
  panelPadded: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm
  },
  input: {
    ...typography.body,
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceAlt
  },
  section: {
    gap: spacing.md
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 22
  },
  ruleCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md
  },
  ruleText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
    fontSize: 13,
    lineHeight: 19
  },
  actionRow: {
    gap: spacing.sm
  }
});
