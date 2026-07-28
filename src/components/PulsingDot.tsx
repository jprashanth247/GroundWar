import { StyleSheet } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";

import { colors } from "@/constants/theme";
import { usePulse } from "@/hooks/usePulse";

type PulsingDotProps = {
  color?: string;
  size?: number;
};

export function PulsingDot({ color = colors.war, size = 10 }: PulsingDotProps) {
  const pulse = usePulse();
  const ringStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.6, 0]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 2.3]) }]
  }));

  return (
    <Animated.View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[styles.ring, { borderColor: color, borderRadius: size }, ringStyle]} />
      <Animated.View style={[styles.core, { backgroundColor: color, borderRadius: size / 2 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center"
  },
  ring: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderWidth: 2
  },
  core: {
    width: "70%",
    height: "70%"
  }
});
