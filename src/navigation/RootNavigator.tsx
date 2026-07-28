import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { MainTabs } from "./TabsNavigator";
import { colors } from "@/constants/theme";
import { AuthScreen } from "@/screens/AuthScreen";
import { ClanScreen } from "@/screens/ClanScreen";
import { PostRunSummaryScreen } from "@/screens/PostRunSummaryScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import type { RootStackParamList } from "@/types/navigation";
import { useAppStore } from "@/state/useAppStore";

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    primary: colors.accent,
    text: colors.text
  }
};

export function RootNavigator() {
  const user = useAppStore((state) => state.user);

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="PostRunSummary" component={PostRunSummaryScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Clan" component={ClanScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
