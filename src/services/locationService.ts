import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { Linking, Platform } from "react-native";

import { BACKGROUND_POINTS_KEY, LOCATION_TASK_NAME } from "./locationTask";
import type { RunPoint } from "@/types/domain";

export async function requestRunPermissions() {
  const foreground = await Location.requestForegroundPermissionsAsync();

  if (foreground.status !== "granted") {
    return {
      foregroundGranted: false,
      backgroundGranted: false,
      canAskAgain: foreground.canAskAgain
    };
  }

  const background = await Location.requestBackgroundPermissionsAsync();

  return {
    foregroundGranted: true,
    backgroundGranted: background.status === "granted",
    canAskAgain: background.canAskAgain
  };
}

export async function openLocationSettings() {
  if (Platform.OS === "ios") {
    await Linking.openURL("app-settings:");
    return;
  }

  await Linking.openSettings();
}

export async function startBackgroundLocation() {
  const isRegistered = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

  if (isRegistered) {
    return;
  }

  await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 5000,
    distanceInterval: 8,
    pausesUpdatesAutomatically: false,
    activityType: Location.ActivityType.Fitness,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: "GroundWar run active",
      notificationBody: "Tracking territory capture in the background.",
      notificationColor: "#00D4FF"
    }
  });
}

export async function stopBackgroundLocation() {
  const isRegistered = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);

  if (isRegistered) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
}

export async function watchRunPosition(onPoint: (point: RunPoint) => void) {
  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.BestForNavigation,
      distanceInterval: 5,
      timeInterval: 2000
    },
    (location) => {
      onPoint({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: location.timestamp,
        speedMps: location.coords.speed
      });
    }
  );
}

export async function getCurrentLatLng() {
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude
  };
}

export async function drainBackgroundPoints() {
  const raw = await AsyncStorage.getItem(BACKGROUND_POINTS_KEY);

  if (!raw) {
    return [] as RunPoint[];
  }

  await AsyncStorage.removeItem(BACKGROUND_POINTS_KEY);
  return JSON.parse(raw) as RunPoint[];
}
