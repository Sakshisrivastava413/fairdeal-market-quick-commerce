import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { getProduct, getVariantsOf } from "@fairdeal/shared";
import { AddControl } from "../../components/add-control";
import { PriceTag } from "../../components/price-tag";
import { ProductArt } from "../../components/product-art";
import { base, colors, radii, cardShadow } from "../../lib/theme";

/** One product with all its sizes, each with its own Add control. */
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id);
  const variants = getVariantsOf(id);

  if (!product) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: "Product" }} />
        <Text style={base.muted}>This product is no longer available.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: product.name }} />
      <ProductArt product={product} style={styles.hero} emojiSize={96} />
      <Text style={base.subtle}>{product.brand}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.sizes}>Sizes</Text>
      {variants.map((variant) => (
        <View key={variant.id} style={[styles.variant, cardShadow]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.label}>{variant.label}</Text>
            <PriceTag variant={variant} />
          </View>
          <AddControl variant={variant} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  hero: { width: "100%", aspectRatio: 1, borderRadius: radii.lg, marginBottom: 8 },
  name: { fontSize: 22, fontWeight: "800", color: colors.ink, letterSpacing: -0.3 },
  sizes: { fontSize: 13, fontWeight: "700", color: colors.inkMuted, marginTop: 12, textTransform: "uppercase", letterSpacing: 1 },
  variant: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.surface, borderRadius: radii.lg, padding: 14 },
  label: { fontSize: 15, fontWeight: "700", color: colors.ink },
});
