import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useCartCount, useHydrated } from "../../lib/hooks";
import { colors } from "../../lib/theme";

export default function TabsLayout() {
  const hydrated = useHydrated();
  const count = useCartCount();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.inkSubtle,
        // Fixed height, so the Ask AI button can sit just above it on every device.
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 72, paddingBottom: 14, paddingTop: 8 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={String(color)} /> }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Checkout",
          tabBarIcon: ({ color, size }) => <Ionicons name="bag-handle" size={size} color={String(color)} />,
          tabBarBadge: hydrated && count > 0 ? count : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={String(color)} /> }}
      />
    </Tabs>
  );
}
