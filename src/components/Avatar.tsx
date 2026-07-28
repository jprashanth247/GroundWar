import { StyleSheet, Text, View } from "react-native";

import { colors, typography } from "@/constants/theme";

type AvatarProps = {
  emoji: string;
  color: string;
  size?: number;
};

export function Avatar({ emoji, color, size = 44 }: AvatarProps) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, borderColor: color }]}>
      <Text style={[styles.text, { fontSize: Math.max(16, size * 0.42) }]}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center"
  },
  text: {
    ...typography.label,
    color: colors.text
  }
});
