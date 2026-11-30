import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { font } from "@/src/fonts";
import { useTheme } from "@/src/theme";

const TABS = [
  { name: "index", title: "Learn", icon: "home" as const },
  { name: "languages", title: "Languages", icon: "globe" as const },
  { name: "practice", title: "Practice", icon: "repeat" as const },
  { name: "phrasebook", title: "Phrasebook", icon: "book-open" as const },
  { name: "profile", title: "You", icon: "user" as const },
];

export default function TabLayout() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.brand,
        tabBarInactiveTintColor: palette.faint,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontFamily: font.semibold,
          fontSize: 10,
          marginTop: 2,
        },
        tabBarItemStyle: { paddingTop: 5 },
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.line,
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        sceneStyle: { backgroundColor: palette.bg },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused }) => (
              <Feather name={tab.icon} size={20} color={String(color)} opacity={focused ? 1 : 0.8} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
