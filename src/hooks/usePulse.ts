import { useEffect } from "react";
import { Easing, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

export function usePulse(duration = 1400) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, {
        duration,
        easing: Easing.inOut(Easing.ease)
      }),
      -1,
      true
    );
  }, [duration, pulse]);

  return pulse;
}
