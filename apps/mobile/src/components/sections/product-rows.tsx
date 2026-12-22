import { View, Text, FlatList, StyleSheet, useWindowDimensions } from "react-native";
import { discountPercent, formatRupees, type CardStyle, type CatalogItem } from "@fairdeal/shared";
import { AddControl } from "../add-control";
import { ProductArt } from "../product-art";
import { ProductCard } from "../product-card";
import { base, colors, radii } from "../../lib/theme";
import { SectionHeader } from "./section-header";

export function ProductRow({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
  const { width } = useWindowDimensions();
  return (
    <View>
      <SectionHeader title={title} subtitle={subtitle} />
      <FlatList
        horizontal
        data={items}
        keyExtractor={(i) => i.variant.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item }) => <ProductCard item={item} cardStyle={cardStyle} style={{ width: Math.min(width * 0.44, 176) }} />}
      />
    </View>
  );
}

export function ProductGrid({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
  return (
    <View>
      <SectionHeader title={title} subtitle={subtitle} />
      <View style={styles.grid}>
        {items.map((item) => (
          <ProductCard key={item.variant.id} item={item} cardStyle={cardStyle} style={styles.gridItem} />
        ))}
      </View>
    </View>
  );
}

export function DiscountStrip({ title, subtitle, items }: { title: string; subtitle?: string; items: CatalogItem[] }) {
  const { width } = useWindowDimensions();
  return (
    <View>
      <SectionHeader title={title} subtitle={subtitle} />
      <FlatList
        horizontal
        data={items}
        keyExtractor={(i) => i.variant.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item: { product, variant } }) => (
          <View style={[styles.strip, { width: Math.min(width * 0.78, 300) }]}>
            <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.stripArt} emojiSize={30} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text numberOfLines={2} style={styles.stripName}>
                {product.name}
              </Text>
              <Text style={base.subtle}>{variant.label}</Text>
              <View style={styles.stripPrice}>
                <Text style={styles.stripSale}>{formatRupees(variant.sellingPrice)}</Text>
                <Text style={styles.stripMrp}>{formatRupees(variant.mrp)}</Text>
                <Text style={styles.stripOff}>{discountPercent(variant)}% off</Text>
              </View>
              <View style={{ alignSelf: "flex-start", marginTop: 2 }}>
                <AddControl variant={variant} compact />
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  gridItem: { width: "48.5%" },
  strip: { flexDirection: "row", gap: 12, backgroundColor: colors.surface, borderRadius: radii.lg, padding: 12, borderWidth: 1, borderColor: colors.line },
  stripArt: { width: 84, height: 84, borderRadius: radii.md },
  stripName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  stripPrice: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
  stripSale: { fontSize: 15, fontWeight: "800", color: colors.ink },
  stripMrp: { fontSize: 12, color: colors.inkSubtle, textDecorationLine: "line-through" },
  stripOff: { fontSize: 12, fontWeight: "700", color: colors.success },
});
