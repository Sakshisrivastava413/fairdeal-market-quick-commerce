import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { getCategory, getProducts, primaryVariant, type Product } from "@fairdeal/shared";
import { AddControl } from "../../components/add-control";
import { PriceTag } from "../../components/price-tag";
import { ProductArt } from "../../components/product-art";
import { base, colors, radii, cardShadow } from "../../lib/theme";

/** A category's products, as a list, opened from the category tiles and offers. */
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = getCategory(id);
  const products = getProducts()
    .filter((p) => p.categoryId === id)
    .sort((a, b) => b.popularity - a.popularity)
    .sort((a, b) => Number(primaryVariant(a).outOfStock) - Number(primaryVariant(b).outOfStock));

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: category?.name ?? "Shop" }} />
      <View style={styles.heading}>
        <View style={[styles.emojiBox, { backgroundColor: category?.tint }]}>
          <Text style={{ fontSize: 26 }}>{category?.emoji}</Text>
        </View>
        <View>
          <Text style={base.title}>{category?.name ?? "Products"}</Text>
          <Text style={base.muted}>{products.length} products</Text>
        </View>
      </View>
      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <ProductRow product={item} />}
      />
    </View>
  );
}

function ProductRow({ product }: { product: Product }) {
  const variant = primaryVariant(product);
  return (
    <View style={[styles.row, cardShadow]}>
      <Pressable
        onPress={() => router.push({ pathname: "/product/[id]", params: { id: product.id } })}
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name}`}
        style={styles.rowMain}
      >
        <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.art} emojiSize={26} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text numberOfLines={2} style={styles.name}>
            {product.name}
          </Text>
          <Text style={base.subtle}>{variant.label}</Text>
          <PriceTag variant={variant} />
        </View>
      </Pressable>
      <AddControl variant={variant} compact />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  heading: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  emojiBox: { width: 52, height: 52, borderRadius: radii.lg, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingTop: 0, gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.surface, borderRadius: radii.lg, padding: 10 },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  art: { width: 64, height: 64, borderRadius: radii.md },
  name: { fontSize: 14, fontWeight: "700", color: colors.ink },
});
