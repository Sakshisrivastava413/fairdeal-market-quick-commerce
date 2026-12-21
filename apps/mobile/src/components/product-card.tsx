import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { discountPercent, formatRupees, getVariantsOf, hasDiscount, type CardStyle, type CatalogItem } from "@fairdeal/shared";
import { AddControl } from "./add-control";
import { PriceTag } from "./price-tag";
import { ProductArt } from "./product-art";
import { base, cardShadow, colors, radii } from "../lib/theme";

/**
 * One product card in three presentations, as on the web: large (image-led),
 * compact (fast reordering) and price-led (savings first).
 */
export function ProductCard({ item, cardStyle, style }: { item: CatalogItem; cardStyle: CardStyle; style?: StyleProp<ViewStyle> }) {
  const { product, variant } = item;
  const optionCount = getVariantsOf(product.id).length;
  const discounted = hasDiscount(variant);
  const open = () => router.push({ pathname: "/product/[id]", params: { id: product.id } });

  const options =
    optionCount > 1 ? (
      <Pressable onPress={open} accessibilityRole="button" hitSlop={8}>
        <Text style={styles.options}>
          {variant.label} · {optionCount} options ▾
        </Text>
      </Pressable>
    ) : (
      <Text style={styles.muted}>{variant.label}</Text>
    );

  if (cardStyle === "compact") {
    return (
      <View style={[styles.card, style]}>
        <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`View ${product.name}`}>
          <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.artCompact} emojiSize={34} />
        </Pressable>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        {options}
        <View style={styles.footer}>
          <Text style={styles.priceSmall}>{formatRupees(variant.sellingPrice)}</Text>
          <AddControl variant={variant} compact />
        </View>
      </View>
    );
  }

  if (cardStyle === "price-led") {
    return (
      <View style={[styles.card, style]}>
        <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`View ${product.name}`}>
          <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.artLarge} emojiSize={56} />
          {discounted && !variant.outOfStock && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{discountPercent(variant)}% OFF</Text>
            </View>
          )}
        </Pressable>
        {discounted && (
          <Text style={styles.save}>Save {formatRupees(variant.mrp - variant.sellingPrice)}</Text>
        )}
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        {options}
        <View style={styles.footerColumn}>
          <PriceTag variant={variant} emphasis={discounted} />
          <AddControl variant={variant} compact fullWidth />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, style]}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`View ${product.name}`}>
        <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.artLarge} emojiSize={64} />
      </Pressable>
      <Text style={styles.brand}>{product.brand}</Text>
      <Text numberOfLines={2} style={styles.name}>
        {product.name}
      </Text>
      {options}
      <View style={styles.footerColumn}>
        <PriceTag variant={variant} />
        <AddControl variant={variant} compact fullWidth />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 10, gap: 4, ...cardShadow },
  artLarge: { width: "100%", aspectRatio: 1, borderRadius: radii.md },
  artCompact: { width: "100%", aspectRatio: 4 / 3, borderRadius: radii.md },
  brand: { fontSize: 11, fontWeight: "700", color: colors.inkSubtle, textTransform: "uppercase", marginTop: 4 },
  name: { fontSize: 14, fontWeight: "700", color: colors.ink, marginTop: 2, minHeight: 36 },
  muted: { fontSize: 12, color: colors.inkMuted },
  options: { fontSize: 12, fontWeight: "600", color: colors.inkMuted },
  save: {
    alignSelf: "flex-start",
    fontSize: 11,
    fontWeight: "700",
    color: colors.dealStrong,
    backgroundColor: colors.dealSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  badge: {
    position: "absolute",
    left: 0,
    top: 8,
    backgroundColor: colors.deal,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  footer: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 8, marginTop: 8 },
  footerColumn: { gap: 8, marginTop: 8 },
  priceSmall: { fontSize: 15, fontWeight: "800", color: colors.ink },
});
