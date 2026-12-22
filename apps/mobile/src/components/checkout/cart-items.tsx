import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatRupees, resolveLines, type CartLine } from "@fairdeal/shared";
import { AddControl } from "../add-control";
import { ProductArt } from "../product-art";
import { base, colors, radii } from "../../lib/theme";
import { checkoutStyles as shared } from "./styles";

export function CartItems({ lines, onRemove }: { lines: CartLine[]; onRemove: (variantId: string) => void }) {
  return (
    <>
      {resolveLines(lines).map(({ line, item: { product, variant } }) => (
        <View key={line.variantId} style={styles.line}>
          <ProductArt product={product} style={styles.lineArt} emojiSize={24} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text numberOfLines={1} style={shared.lineName}>
              {product.name}
            </Text>
            <Text style={base.subtle}>{variant.label}</Text>
            <Text style={styles.lineTotal}>{formatRupees(variant.sellingPrice * line.quantity)}</Text>
          </View>
          <AddControl variant={variant} compact />
          <Pressable onPress={() => onRemove(line.variantId)} accessibilityRole="button" accessibilityLabel={`Remove ${product.name}`} hitSlop={8}>
            <Ionicons name="trash-outline" size={20} color={colors.inkSubtle} />
          </Pressable>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  lineArt: { width: 56, height: 56, borderRadius: radii.md },
  lineTotal: { fontSize: 14, fontWeight: "800", color: colors.ink },
});
