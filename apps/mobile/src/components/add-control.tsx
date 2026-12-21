import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Variant } from "@fairdeal/shared";
import { shopActions, useLineQuantity } from "../lib/hooks";
import { colors, radii } from "../lib/theme";

/** "Add" that becomes a − qty + stepper once the Variant is in the Cart. */
export function AddControl({ variant, compact = false, fullWidth = false }: { variant: Variant; compact?: boolean; fullWidth?: boolean }) {
  const quantity = useLineQuantity(variant.id);
  const height = compact ? 36 : 40;
  const grow = fullWidth ? { width: "100%" as const } : null;

  if (variant.outOfStock) {
    return (
      <View style={[styles.soldOut, { height }, grow]}>
        <Text style={styles.soldOutText}>Sold out</Text>
      </View>
    );
  }

  if (quantity === 0) {
    return (
      <Pressable
        onPress={() => shopActions().addToCart(variant.id)}
        accessibilityRole="button"
        accessibilityLabel={`Add ${variant.label}`}
        style={({ pressed }) => [styles.add, { height }, grow, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.addText}>Add</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.stepper, { height }, grow]}>
      <Pressable
        onPress={() => shopActions().setQuantity(variant.id, quantity - 1)}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        style={styles.stepButton}
      >
        <Ionicons name="remove" size={18} color="#fff" />
      </Pressable>
      <Text style={styles.count} accessibilityLiveRegion="polite">
        {quantity}
      </Text>
      <Pressable
        onPress={() => shopActions().setQuantity(variant.id, quantity + 1)}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={styles.stepButton}
      >
        <Ionicons name="add" size={18} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  add: {
    minWidth: 76,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.brand,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  addText: { color: colors.brand, fontWeight: "800", fontSize: 14 },
  stepper: {
    minWidth: 100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radii.md,
    backgroundColor: colors.brand,
  },
  stepButton: { width: 32, height: "100%", alignItems: "center", justifyContent: "center" },
  count: { color: "#fff", fontWeight: "800", fontSize: 14, minWidth: 20, textAlign: "center" },
  soldOut: {
    minWidth: 76,
    paddingHorizontal: 10,
    borderRadius: radii.md,
    backgroundColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  soldOutText: { fontSize: 12, fontWeight: "600", color: colors.inkSubtle },
});
