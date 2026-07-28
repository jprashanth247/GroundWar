import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Bell, ChevronLeft, EyeOff, HeartPulse, Map, Moon, Ruler } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/SegmentedControl";
import { ToggleRow } from "@/components/ToggleRow";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useAppStore } from "@/state/useAppStore";
import type { MapStylePreference, UnitPreference } from "@/types/domain";
import type { RootStackParamList } from "@/types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

const unitOptions: { label: string; value: UnitPreference }[] = [
  { label: "km", value: "km" },
  { label: "miles", value: "miles" }
];

const mapOptions: { label: string; value: MapStylePreference }[] = [
  { label: "Dark", value: "dark" },
  { label: "Standard", value: "standard" },
  { label: "Satellite", value: "satellite" }
];

export function SettingsScreen({ navigation }: Props) {
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft color={colors.text} size={22} />
        </Pressable>
        <Text style={styles.topTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ruler color={colors.accent} size={18} />
            <Text style={styles.sectionTitle}>Units</Text>
          </View>
          <SegmentedControl
            options={unitOptions}
            value={settings.units}
            onChange={(units) => updateSettings({ units })}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Map color={colors.accent} size={18} />
            <Text style={styles.sectionTitle}>Map style</Text>
          </View>
          <SegmentedControl
            options={mapOptions}
            value={settings.mapStyle}
            onChange={(mapStyle) => updateSettings({ mapStyle })}
          />
        </View>

        <View style={styles.panel}>
          <ToggleRow
            label="War push notifications"
            value={settings.notifications.warEvents}
            onChange={(warEvents) => updateSettings({ notifications: { ...settings.notifications, warEvents } })}
            icon={<Bell color={colors.war} size={18} />}
          />
          <ToggleRow
            label="Run milestone alerts"
            value={settings.notifications.milestones}
            onChange={(milestones) => updateSettings({ notifications: { ...settings.notifications, milestones } })}
            icon={<Moon color={colors.conquest} size={18} />}
          />
          <ToggleRow
            label="War countdown reminders"
            value={settings.notifications.countdowns}
            onChange={(countdowns) => updateSettings({ notifications: { ...settings.notifications, countdowns } })}
            icon={<Bell color={colors.accent} size={18} />}
          />
        </View>

        <View style={styles.panel}>
          <ToggleRow
            label="Fuzzy territory mode"
            description="Uploads simplified paths while keeping territory polygons visible."
            value={settings.privacy.fuzzyMode}
            onChange={(fuzzyMode) => updateSettings({ privacy: { ...settings.privacy, fuzzyMode } })}
            icon={<EyeOff color={colors.textMuted} size={18} />}
          />
          <ToggleRow
            label="Apple Health"
            value={settings.health.appleHealthLinked}
            onChange={(appleHealthLinked) => updateSettings({ health: { ...settings.health, appleHealthLinked } })}
            icon={<HeartPulse color={colors.conquest} size={18} />}
          />
          <ToggleRow
            label="Google Fit"
            value={settings.health.googleFitLinked}
            onChange={(googleFitLinked) => updateSettings({ health: { ...settings.health, googleFitLinked } })}
            icon={<HeartPulse color={colors.accent} size={18} />}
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
  section: {
    gap: spacing.md
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  sectionTitle: {
    ...typography.headline,
    color: colors.text,
    fontSize: 20
  },
  panel: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md
  }
});
