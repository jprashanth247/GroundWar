import type { ReactNode } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

import { colors, spacing, typography } from "@/constants/theme";

type ToggleRowProps = {
  label: string;
  description?: string;
  value: boolean;
  icon?: ReactNode;
  onChange: (value: boolean) => void;
};

export function ToggleRow({ label, description, value, icon, onChange }: ToggleRowProps) {
  return (
    <Pressable style={styles.row} onPress={() => onChange(!value)}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.accent, false: colors.border }}
        thumbColor={colors.white}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  icon: {
    width: 26,
    alignItems: "center"
  },
  content: {
    flex: 1,
    gap: spacing.xs
  },
  label: {
    ...typography.label,
    color: colors.text,
    fontSize: 15
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17
  }
});
