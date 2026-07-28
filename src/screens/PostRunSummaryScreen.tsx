import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { CheckCircle2, MapPinned, Swords, Trophy } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import MapView, { Polygon, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { StatPill } from "@/components/StatPill";
import { colors, mapDarkStyle, radius, spacing, typography } from "@/constants/theme";
import { useAppStore } from "@/state/useAppStore";
import type { RootStackParamList } from "@/types/navigation";
import { secondsToClock } from "@/utils/date";
import { formatArea, formatDistance } from "@/utils/format";
import { areaKm2, toMapCoordinates } from "@/utils/geo";

type Props = NativeStackScreenProps<RootStackParamList, "PostRunSummary">;

export function PostRunSummaryScreen({ navigation, route }: Props) {
  const settings = useAppStore((state) => state.settings);
  const { summary } = route.params;
  const polygonCoordinates = toMapCoordinates(summary.run.territoryPolygon);
  const firstPoint = summary.run.path[0] ?? { latitude: 37.7831, longitude: -122.4039 };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <CheckCircle2 color={colors.conquest} size={32} />
          <Text style={styles.kicker}>Run complete</Text>
          <Text style={styles.title}>Territory captured</Text>
        </View>

        <View style={styles.mapShell}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            customMapStyle={settings.mapStyle === "dark" ? mapDarkStyle : undefined}
            initialRegion={{
              latitude: firstPoint.latitude,
              longitude: firstPoint.longitude,
              latitudeDelta: 0.035,
              longitudeDelta: 0.035
            }}
            scrollEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            zoomEnabled={false}
          >
            <Polygon
              coordinates={polygonCoordinates}
              fillColor={`${summary.run.runnerColor}55`}
              strokeColor={summary.run.runnerColor}
              strokeWidth={3}
            />
            <Polyline coordinates={summary.run.path} strokeColor={colors.accent} strokeWidth={5} />
          </MapView>
        </View>

        <View style={styles.statGrid}>
          <StatPill label="Distance" value={formatDistance(summary.run.distanceKm, settings.units)} icon={<MapPinned color={colors.accent} size={16} />} />
          <StatPill label="Duration" value={secondsToClock(summary.run.durationSeconds)} />
          <StatPill label="Area" value={formatArea(areaKm2(summary.run.territoryPolygon), settings.units)} />
          <StatPill label="Zones" value={`${summary.zonesCaptured}`} tone="conquest" />
          <StatPill label="Wars" value={`${summary.warsTriggered}`} tone={summary.warsTriggered ? "war" : "normal"} icon={<Swords color={colors.war} size={16} />} />
          <StatPill label="XP" value={`+${summary.xpGained}`} tone="accent" icon={<Trophy color={colors.gold} size={16} />} />
        </View>

        <AppButton label="Back to map" onPress={() => navigation.navigate("Main")} />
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
    paddingBottom: 64,
    gap: spacing.lg
  },
  hero: {
    gap: spacing.xs
  },
  kicker: {
    ...typography.label,
    color: colors.conquest,
    fontSize: 12
  },
  title: {
    ...typography.display,
    color: colors.text,
    fontSize: 34
  },
  mapShell: {
    height: 300,
    borderRadius: radius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  map: {
    flex: 1
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
