import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HapticTab } from "@/components/haptic-tab";
import { palette } from "@/lib/design";

const tabs = [
  { name: "index", title: "Beranda", icon: "home-outline", active: "home" },
  { name: "chat", title: "Tutor", icon: "chatbubble-ellipses-outline", active: "chatbubble-ellipses" },
  { name: "practice", title: "Latihan", icon: "sparkles-outline", active: "sparkles" },
  { name: "settings", title: "Setelan", icon: "settings-outline", active: "settings" },
] as const;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8);
  const tabBarHeight = 58 + bottomPadding;

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarButton: HapticTab,
      tabBarActiveTintColor: palette.mint,
      tabBarInactiveTintColor: palette.subtle,
      tabBarStyle: { height: tabBarHeight, paddingTop: 8, paddingBottom: bottomPadding, backgroundColor: "#0D111A", borderTopColor: "#202939", borderTopWidth: 1, elevation: 0 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 1 },
    }}>
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{
          title: tab.title,
          tabBarIcon: ({ color, focused }) => <Ionicons name={(focused ? tab.active : tab.icon) as keyof typeof Ionicons.glyphMap} size={21} color={typeof color === "string" ? color : palette.muted} />,
        }} />
      ))}
    </Tabs>
  );
}
