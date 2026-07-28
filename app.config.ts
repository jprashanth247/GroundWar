import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "GroundWar",
  slug: "groundwar",
  scheme: "groundwar",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  runtimeVersion: {
    policy: "appVersion"
  },
  assetBundlePatterns: ["**/*"],
  ios: {
    bundleIdentifier: "com.groundwar.app",
    buildNumber: "1",
    supportsTablet: false,
    config: {
      googleMapsApiKey: process.env.GOOGLE_MAPS_IOS_API_KEY
    },
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "GroundWar uses your location to draw your live run and calculate conquered territory.",
      NSLocationAlwaysAndWhenInUseUsageDescription:
        "GroundWar needs background location so your run continues if the screen locks.",
      NSMotionUsageDescription:
        "GroundWar can use activity data to improve run tracking accuracy.",
      UIBackgroundModes: ["location"]
    }
  },
  android: {
    package: "com.groundwar.app",
    versionCode: 1,
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "ACCESS_BACKGROUND_LOCATION",
      "ACTIVITY_RECOGNITION",
      "FOREGROUND_SERVICE",
      "FOREGROUND_SERVICE_LOCATION",
      "POST_NOTIFICATIONS",
      "VIBRATE"
    ],
    adaptiveIcon: {
      backgroundColor: "#050810"
    },
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY
      }
    }
  },
  plugins: [
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission:
          "Allow GroundWar to keep tracking runs while the app is in the background.",
        locationWhenInUsePermission:
          "Allow GroundWar to use your location while you run.",
        isIosBackgroundLocationEnabled: true,
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true
      }
    ],
    [
      "expo-notifications",
      {
        color: "#00D4FF"
      }
    ],
    "expo-av",
    "expo-font",
    "expo-splash-screen"
  ],
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? "replace-with-eas-project-id"
    },
    firebaseProjectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID
  }
};

export default config;
