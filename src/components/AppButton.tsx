import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";

type AppButtonProps = {
  label: string;
  icon?: ReactNode;
  variant?: "primary" | "danger" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
};

export function AppButton({ label, icon, variant = "primary", disabled, loading, onPress }: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (pressed || disabled) && styles.pressed,
        disabled && styles.disabled
      ]}
    >
      {loading ? <ActivityIndicator color={variant === "ghost" ? colors.accent : colors.background} /> : null}
      {!loading && icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.label, variant === "ghost" && styles.ghostLabel]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  primary: {
    backgroundColor: colors.accent
  },
  danger: {
    backgroundColor: colors.war
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border
  },
  pressed: {
    opacity: 0.72
  },
  disabled: {
    opacity: 0.45
  },
  icon: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center"
  },
  label: {
    ...typography.label,
    color: colors.background,
    fontSize: 15
  },
  ghostLabel: {
    color: colors.text
  }
});
