import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BarChart3, Footprints, Map, Shield, Swords, User } from "lucide-react-native";

import { colors, typography } from "@/constants/theme";
import { LeaderboardScreen } from "@/screens/LeaderboardScreen";
import { MapScreen } from "@/screens/MapScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { RunScreen } from "@/screens/RunScreen";
import { WarsScreen } from "@/screens/WarsScreen";
import type { TabParamList } from "@/types/navigation";

const Tab = createBottomTabNavigator<TabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8
        },
        tabBarLabelStyle: {
          ...typography.label,
          fontSize: 11
        },
        tabBarIcon: ({ color, size }) => {
          const props = { color, size };

          switch (route.name) {
            case "Map":
              return <Map {...props} />;
            case "Run":
              return <Footprints {...props} />;
            case "Wars":
              return <Swords {...props} />;
            case "Leaderboard":
              return <BarChart3 {...props} />;
            case "Profile":
              return <User {...props} />;
            default:
              return <Shield {...props} />;
          }
        }
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Run" component={RunScreen} />
      <Tab.Screen name="Wars" component={WarsScreen} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
