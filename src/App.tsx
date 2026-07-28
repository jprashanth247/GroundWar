import {
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts as useInterFonts
} from "@expo-google-fonts/inter";
import {
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts as useSpaceGroteskFonts
} from "@expo-google-fonts/space-grotesk";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { RootNavigator } from "./navigation/RootNavigator";
import { isFirebaseConfigured } from "@/firebase/config";
import { loadUserProfile, subscribeAuth } from "@/firebase/authService";
import { savePushToken } from "@/firebase/firestoreService";
import { registerForPushNotifications } from "@/services/notificationService";
import { useAppStore } from "@/state/useAppStore";

SplashScreen.preventAutoHideAsync();

export default function App() {
  const setUser = useAppStore((state) => state.setUser);
  const user = useAppStore((state) => state.user);
  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold
  });
  const [spaceLoaded] = useSpaceGroteskFonts({
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold
  });
  const fontsLoaded = interLoaded && spaceLoaded;

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return undefined;
    }

    return subscribeAuth(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        return;
      }

      const profile = await loadUserProfile(firebaseUser.uid);
      setUser(profile);
    });
  }, [setUser]);

  useEffect(() => {
    if (!user || !isFirebaseConfigured) {
      return;
    }

    registerForPushNotifications()
      .then((token) => {
        if (token) {
          return savePushToken(user.uid, token);
        }

        return undefined;
      })
      .catch(() => undefined);
  }, [user]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
