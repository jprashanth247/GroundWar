import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";

type FeedbackKind = "territory" | "war" | "stop";

const soundUris: Record<FeedbackKind, string | undefined> = {
  territory: process.env.EXPO_PUBLIC_CAPTURE_SOUND_URL,
  war: process.env.EXPO_PUBLIC_WAR_SOUND_URL,
  stop: process.env.EXPO_PUBLIC_CAPTURE_SOUND_URL
};

export async function playFeedback(kind: FeedbackKind) {
  if (kind === "war") {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } else {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  const uri = soundUris[kind];

  if (!uri) {
    return;
  }

  const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
  sound.setOnPlaybackStatusUpdate((status) => {
    if (status.isLoaded && status.didJustFinish) {
      sound.unloadAsync();
    }
  });
}
