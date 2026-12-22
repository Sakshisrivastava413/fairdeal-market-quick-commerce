import { Pressable, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../lib/theme";

export function ResetDemo({ onReset }: { onReset: () => void }) {
  return (
    <Pressable onPress={onReset} accessibilityRole="button" style={({ pressed }) => [styles.reset, pressed && { opacity: 0.7 }]}>
      <Ionicons name="refresh" size={16} color={colors.inkMuted} />
      <Text style={styles.resetText}>Reset demo data</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reset: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  resetText: { color: colors.inkMuted, fontWeight: "600" },
});
