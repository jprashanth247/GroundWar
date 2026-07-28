import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";

type StatPillProps = {
  label: string;
  value: string;
  icon?: ReactNode;
  tone?: "normal" | "accent" | "war" | "conquest";
};

export function StatPill({ label, value, icon, tone = "normal" }: StatPillProps) {
  const toneColor = tone === "accent" ? colors.accent : tone === "war" ? colors.war : tone === "conquest" ? colors.conquest : colors.text;

  return (
    <View style={styles.container}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <View>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, { color: toneColor }]} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minWidth: 96,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(11,16,32,0.88)",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  icon: {
    width: 18,
    alignItems: "center"
  },
  label: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 11
  },
  value: {
    ...typography.label,
    fontSize: 15
  }
});
