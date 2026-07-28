import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

export async function registerForPushNotifications() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("war-events", {
      name: "War events",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF2D55"
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  const finalStatus =
    existing.status === "granted" ? existing.status : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== "granted") {
    return null;
  }

  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch {
    return null;
  }
}

export async function scheduleMilestoneNotification(kilometer: number) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${kilometer} km captured`,
      body: "Keep pushing. Every street is territory.",
      sound: true
    },
    trigger: null
  });
}

export async function scheduleWarCountdown(warId: string, endTime: string) {
  const end = new Date(endTime).getTime();
  const reminders = [
    { label: "24 hours", offsetMs: 24 * 60 * 60 * 1000 },
    { label: "6 hours", offsetMs: 6 * 60 * 60 * 1000 },
    { label: "1 hour", offsetMs: 60 * 60 * 1000 }
  ];

  await Promise.all(
    reminders.map(({ label, offsetMs }) => {
      const seconds = Math.floor((end - Date.now() - offsetMs) / 1000);

      if (seconds <= 0) {
        return Promise.resolve(null);
      }

      return Notifications.scheduleNotificationAsync({
        content: {
          title: `War ends in ${label}`,
          body: "Log a run before the disputed zone is decided.",
          sound: true,
          data: { warId, reminder: label }
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds,
          repeats: false
        }
      });
    })
  );
}
