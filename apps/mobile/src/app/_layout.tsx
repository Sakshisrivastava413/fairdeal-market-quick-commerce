import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChatProvider } from "../assistant/chat-provider";
import { colors } from "../lib/theme";

export default function RootLayout() {
  return (
    <ChatProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="assistant" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="category/[id]" options={{ presentation: "modal", headerShown: true, headerTitle: "", headerTintColor: colors.brand }} />
        <Stack.Screen name="product/[id]" options={{ presentation: "modal", headerShown: true, headerTitle: "", headerTintColor: colors.brand }} />
      </Stack>
    </ChatProvider>
  );
}
