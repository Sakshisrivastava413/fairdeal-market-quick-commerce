import { View, Text, Pressable, FlatList, StyleSheet, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { Image } from "expo-image";
import type { Promo } from "@fairdeal/shared";
import { localImage } from "../../lib/images";
import { radii } from "../../lib/theme";
import { SectionHeader } from "./section-header";

export function PromoCarousel({ title, promos }: { title?: string; promos: Promo[] }) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width * 0.82, 380);
  return (
    <View>
      {title && <SectionHeader title={title} />}
      <FlatList
        horizontal
        data={promos}
        keyExtractor={(p) => p.id}
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardWidth + 12}
        decelerationRate="fast"
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item: promo }) => (
          <View style={[styles.promo, { width: cardWidth, backgroundColor: promo.theme.from }]}>
            <View style={styles.promoText}>
              <Text style={[styles.promoEyebrow, { color: promo.theme.ink }]}>{promo.eyebrow}</Text>
              <Text style={[styles.promoTitle, { color: promo.theme.ink }]}>{promo.title}</Text>
              <Pressable
                onPress={() => router.push({ pathname: "/category/[id]", params: { id: promo.categoryId } })}
                accessibilityRole="button"
                style={[styles.promoCta, { backgroundColor: "#fff" }]}
              >
                <Text style={[styles.promoCtaText, { color: promo.theme.to }]}>{promo.cta}</Text>
              </Pressable>
            </View>
            {localImage(promo.image) ? (
              <Image source={localImage(promo.image)} style={styles.promoImage} contentFit="cover" transition={150} />
            ) : (
              <View style={[styles.promoImage, styles.promoEmojiWrap]}>
                <Text style={styles.promoEmoji}>{promo.emoji}</Text>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  promo: { height: 150, borderRadius: radii.lg, flexDirection: "row", overflow: "hidden" },
  promoText: { flex: 1, padding: 16, justifyContent: "center", gap: 4 },
  promoEyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.6, textTransform: "uppercase", opacity: 0.8 },
  promoTitle: { fontSize: 20, fontWeight: "800", lineHeight: 23 },
  promoCta: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  promoCtaText: { fontSize: 13, fontWeight: "800" },
  promoImage: { width: "42%", height: "100%" },
  promoEmojiWrap: { alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.25)" },
  promoEmoji: { fontSize: 44 },
});
