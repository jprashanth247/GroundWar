import { Layers, LocateFixed, Trophy } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polygon, PROVIDER_GOOGLE, type Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PulsingDot } from "@/components/PulsingDot";
import { ToggleRow } from "@/components/ToggleRow";
import { ZoneBottomSheet } from "@/components/ZoneBottomSheet";
import { colors, mapDarkStyle, radius, spacing, typography } from "@/constants/theme";
import { declareWar } from "@/firebase/firestoreService";
import { getCurrentLatLng } from "@/services/locationService";
import { createWarFromOverlap } from "@/services/territoryService";
import { useAppStore } from "@/state/useAppStore";
import type { LatLng, Zone } from "@/types/domain";
import { formatArea } from "@/utils/format";
import { overlapPolygon, toMapCoordinates } from "@/utils/geo";

const initialRegion: Region = {
  latitude: 37.7831,
  longitude: -122.4039,
  latitudeDelta: 0.075,
  longitudeDelta: 0.075
};

export function MapScreen() {
  const insets = useSafeAreaInsets();
  const user = useAppStore((state) => state.user);
  const zones = useAppStore((state) => state.zones);
  const selectedZone = useAppStore((state) => state.selectedZone);
  const setSelectedZone = useAppStore((state) => state.setSelectedZone);
  const myZonesOnly = useAppStore((state) => state.map.myZonesOnly);
  const setMyZonesOnly = useAppStore((state) => state.setMyZonesOnly);
  const settings = useAppStore((state) => state.settings);
  const updateZone = useAppStore((state) => state.updateZone);
  const upsertWar = useAppStore((state) => state.upsertWar);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    getCurrentLatLng()
      .then(setLocation)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setPulse((value) => !value), 900);
    return () => clearInterval(id);
  }, []);

  const visibleZones = useMemo(() => {
    if (!user || !myZonesOnly) {
      return zones;
    }

    return zones.filter((zone) => zone.ownerUID === user.uid);
  }, [myZonesOnly, user, zones]);

  const topHolders = useMemo(() => {
    const byOwner = new Map<string, { name: string; color: string; area: number }>();

    visibleZones.forEach((zone) => {
      const current = byOwner.get(zone.ownerUID);
      byOwner.set(zone.ownerUID, {
        name: zone.ownerName,
        color: zone.ownerColor,
        area: (current?.area ?? 0) + zone.areaKm2
      });
    });

    return [...byOwner.values()].sort((a, b) => b.area - a.area).slice(0, 5);
  }, [visibleZones]);

  const onDeclareWar = async (zone: Zone) => {
    if (!user) {
      return;
    }

    const disputedZone = overlapPolygon(zone.polygon, zone.polygon) ?? zone.polygon;
    const war = createWarFromOverlap({ challenger: user, defenderZone: zone, disputedZone });
    upsertWar(war);
    updateZone(zone.id, { atWar: true });
    await declareWar(user.uid, zone.ownerUID, zone);
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        customMapStyle={settings.mapStyle === "dark" ? mapDarkStyle : undefined}
        mapType={settings.mapStyle === "satellite" ? "satellite" : "standard"}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {visibleZones.map((zone) => {
          const isFortress = zone.fortressLevel > 0;
          const coordinates = toMapCoordinates(zone.polygon);
          const strokeWidth = zone.atWar ? (pulse ? 5 : 3) : isFortress ? (pulse ? 4 : 2) : 2;

          return (
            <Polygon
              key={zone.id}
              tappable
              coordinates={coordinates}
              fillColor={`${zone.ownerColor}66`}
              strokeColor={zone.atWar ? colors.war : zone.ownerColor}
              strokeWidth={strokeWidth}
              onPress={() => setSelectedZone(zone)}
            />
          );
        })}

        {visibleZones
          .filter((zone) => zone.atWar)
          .map((zone) => (
            <Polygon
              key={`${zone.id}-war-overlay`}
              coordinates={toMapCoordinates(zone.polygon)}
              fillColor="rgba(255,45,85,0.16)"
              strokeColor="rgba(255,45,85,0.8)"
              strokeWidth={1}
            />
          ))}

        {location ? (
          <Marker coordinate={location} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={styles.runnerMarker}>
              <PulsingDot color={colors.accent} size={18} />
            </View>
          </Marker>
        ) : null}
      </MapView>

      <View style={[styles.topChrome, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.titleBlock}>
          <Text style={styles.kicker}>GroundWar</Text>
          <Text style={styles.title}>Territory Map</Text>
        </View>
        <Pressable style={styles.iconButton} onPress={() => getCurrentLatLng().then(setLocation).catch(() => undefined)}>
          <LocateFixed color={colors.accent} size={22} />
        </Pressable>
      </View>

      <View style={[styles.filterPanel, { top: insets.top + 88 }]}>
        <ToggleRow
          label="My zones only"
          value={myZonesOnly}
          onChange={setMyZonesOnly}
          icon={<Layers color={colors.accent} size={18} />}
        />
      </View>

      <View style={[styles.legend, { bottom: insets.bottom + 96 }]}>
        <View style={styles.legendHeader}>
          <Trophy color={colors.gold} size={16} />
          <Text style={styles.legendTitle}>Viewport holders</Text>
        </View>
        {topHolders.map((holder, index) => (
          <View key={holder.name} style={styles.legendRow}>
            <Text style={styles.legendRank}>{index + 1}</Text>
            <View style={[styles.legendSwatch, { backgroundColor: holder.color }]} />
            <Text style={styles.legendName} numberOfLines={1}>
              {holder.name}
            </Text>
            <Text style={styles.legendArea}>{formatArea(holder.area, settings.units)}</Text>
          </View>
        ))}
      </View>

      <ZoneBottomSheet
        zone={selectedZone}
        isMine={Boolean(user && selectedZone?.ownerUID === user.uid)}
        units={settings.units}
        onClose={() => setSelectedZone(null)}
        onDeclareWar={onDeclareWar}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  topChrome: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  titleBlock: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(5,8,16,0.82)"
  },
  kicker: {
    ...typography.label,
    color: colors.accent,
    fontSize: 12
  },
  title: {
    ...typography.headline,
    color: colors.text,
    fontSize: 24
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: "rgba(5,8,16,0.82)",
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center"
  },
  filterPanel: {
    position: "absolute",
    right: spacing.lg,
    width: 210,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(5,8,16,0.82)"
  },
  legend: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(5,8,16,0.86)",
    gap: spacing.sm
  },
  legendHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  legendTitle: {
    ...typography.label,
    color: colors.text,
    fontSize: 13
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  legendRank: {
    ...typography.label,
    width: 18,
    color: colors.textMuted,
    fontSize: 12
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  legendName: {
    ...typography.body,
    flex: 1,
    color: colors.text,
    fontSize: 13
  },
  legendArea: {
    ...typography.label,
    color: colors.textMuted,
    fontSize: 12
  },
  runnerMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,212,255,0.12)",
    alignItems: "center",
    justifyContent: "center"
  }
});
