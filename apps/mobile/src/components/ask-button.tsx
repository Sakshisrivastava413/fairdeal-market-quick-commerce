import { Pressable, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../lib/theme";

/** Floating "Ask AI" button, shown above the tab bar on every shopping screen. */
export function AskButton() {
  return (
    <Pressable
      onPress={() => router.push("/assistant")}
      accessibilityRole="button"
      accessibilityLabel="Open shopping assistant"
      style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <Ionicons name="sparkles" size={18} color="#fff" />
      <Text style={styles.label}>Ask AI</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 16,
    bottom: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 52,
    paddingLeft: 16,
    paddingRight: 20,
    borderRadius: 999,
    backgroundColor: colors.calm,
    shadowColor: "#0E1B17",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  label: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
