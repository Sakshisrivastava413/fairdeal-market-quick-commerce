import { View, Text, StyleSheet } from "react-native";
import { discountPercent, formatRupees, hasDiscount, type Variant } from "@fairdeal/shared";
import { colors } from "../lib/theme";

export function PriceTag({ variant, emphasis = false }: { variant: Variant; emphasis?: boolean }) {
  const discounted = hasDiscount(variant);
  return (
    <View style={styles.row}>
      <Text style={[styles.price, emphasis && styles.emphasis]}>{formatRupees(variant.sellingPrice)}</Text>
      {discounted && <Text style={styles.mrp}>{formatRupees(variant.mrp)}</Text>}
      {discounted && !emphasis && <Text style={styles.off}>{discountPercent(variant)}% off</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 6 },
  price: { fontSize: 15, fontWeight: "800", color: colors.ink },
  emphasis: { fontSize: 17, color: colors.dealStrong },
  mrp: { fontSize: 12, color: colors.inkSubtle, textDecorationLine: "line-through" },
  off: { fontSize: 12, fontWeight: "700", color: colors.success },
});
