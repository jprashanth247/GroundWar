import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { Crosshair, Shield, Swords } from "lucide-react-native";
import { useMemo, useRef, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "./AppButton";
import { StatPill } from "./StatPill";
import { colors, radius, spacing, typography } from "@/constants/theme";
import type { Zone } from "@/types/domain";
import { formatDate } from "@/utils/date";
import { formatArea } from "@/utils/format";

type ZoneBottomSheetProps = {
  zone: Zone | null;
  isMine: boolean;
  units: "km" | "miles";
  onClose: () => void;
  onDeclareWar: (zone: Zone) => void;
};

export function ZoneBottomSheet({ zone, isMine, units, onClose, onDeclareWar }: ZoneBottomSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["1%", "36%"], []);

  useEffect(() => {
    if (zone) {
      sheetRef.current?.snapToIndex(1);
    } else {
      sheetRef.current?.close();
    }
  }, [zone]);

  if (!zone) {
    return null;
  }

  return (
    <BottomSheet
      ref={sheetRef}
      index={1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.titleRow}>
          <View style={[styles.colorSwatch, { backgroundColor: zone.ownerColor }]} />
          <View style={styles.titleCopy}>
            <Text style={styles.kicker}>{zone.zoneName ?? "Unnamed zone"}</Text>
            <Text style={styles.title}>{zone.ownerName}</Text>
          </View>
          {zone.atWar ? <Text style={styles.warBadge}>WAR</Text> : null}
        </View>

        <View style={styles.stats}>
          <StatPill label="Area" value={formatArea(zone.areaKm2, units)} icon={<Crosshair color={colors.accent} size={16} />} />
          <StatPill label="Fortress" value={`Lv ${zone.fortressLevel}`} icon={<Shield color={colors.conquest} size={16} />} />
          <StatPill label="Since" value={formatDate(zone.createdAt)} />
        </View>

        <AppButton
          label={isMine ? "Your territory" : zone.atWar ? "War active" : "Declare war"}
          variant={isMine || zone.atWar ? "ghost" : "danger"}
          disabled={isMine || Boolean(zone.atWar)}
          icon={<Swords color={isMine || zone.atWar ? colors.textMuted : colors.background} size={18} />}
          onPress={() => onDeclareWar(zone)}
        />
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border
  },
  handle: {
    backgroundColor: colors.border
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  colorSwatch: {
    width: 16,
    height: 44,
    borderRadius: radius.sm
  },
  titleCopy: {
    flex: 1
  },
  kicker: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12
  },
  title: {
    ...typography.headline,
    color: colors.text,
    fontSize: 24
  },
  warBadge: {
    ...typography.label,
    color: colors.white,
    backgroundColor: colors.war,
    borderRadius: radius.sm,
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontSize: 12
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
