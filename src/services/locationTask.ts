import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

import type { RunPoint } from "@/types/domain";

export const LOCATION_TASK_NAME = "groundwar-background-location";
export const BACKGROUND_POINTS_KEY = "groundwar.backgroundPoints";

if (!TaskManager.isTaskDefined(LOCATION_TASK_NAME)) {
  TaskManager.defineTask<{ locations?: Location.LocationObject[] }>(LOCATION_TASK_NAME, async ({ data, error }) => {
    if (error || !data?.locations?.length) {
      return;
    }

    const existing = await AsyncStorage.getItem(BACKGROUND_POINTS_KEY);
    const queued: RunPoint[] = existing ? JSON.parse(existing) : [];
    const nextPoints = data.locations.map((location) => ({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: location.timestamp,
      speedMps: location.coords.speed
    }));

    await AsyncStorage.setItem(BACKGROUND_POINTS_KEY, JSON.stringify([...queued, ...nextPoints].slice(-1500)));
  });
}
