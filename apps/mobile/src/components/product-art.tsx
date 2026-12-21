import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { localImage } from "../lib/images";
import { getCategory, type Product } from "@fairdeal/shared";
import { colors } from "../lib/theme";

/**
 * A product's free-licence photo, or its emoji on a white plate over the
 * category tint when there is no photo.
 */
export function ProductArt({
  product,
  outOfStock = false,
  style,
  emojiSize = 40,
}: {
  product: Product;
  outOfStock?: boolean;
  style?: StyleProp<ViewStyle>;
  emojiSize?: number;
}) {
  const tint = getCategory(product.categoryId)?.tint ?? "#F1F3F2";
  const source = localImage(product.image);

  if (source) {
    return (
      <View style={[styles.box, style]}>
        <Image
          source={source}
          style={[StyleSheet.absoluteFill, outOfStock && styles.faded]}
          contentFit="cover"
          transition={150}
          accessibilityLabel={product.name}
        />
      </View>
    );
  }

  return (
    <View style={[styles.box, { backgroundColor: tint }, style]}>
      <View style={styles.plate}>
        <Text style={[{ fontSize: emojiSize }, outOfStock && styles.faded]} accessibilityLabel={product.name}>
          {product.emoji}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
  plate: {
    width: "60%",
    aspectRatio: 1,
    maxWidth: 120,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  faded: { opacity: 0.4 },
});
