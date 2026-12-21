import { useEffect, useState } from "react";
import { View, Text, Pressable, FlatList, StyleSheet, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import {
  discountPercent,
  formatRupees,
  getVariantsOf,
  WELCOME_COUPON,
  type CardStyle,
  type CatalogItem,
  type HomeSection,
  type Promo,
  type Category,
} from "@fairdeal/shared";
import { localImage } from "../lib/images";
import { AddControl } from "./add-control";
import { ProductArt } from "./product-art";
import { ProductCard } from "./product-card";
import { colors, radii, base } from "../lib/theme";

/** Maps each Section type from the Layout to a component. Unknown types are skipped. */
export function HomeSectionView({ section, cardStyle }: { section: HomeSection; cardStyle: CardStyle }) {
  switch (section.type) {
    case "banner":
      return section.banner === "welcome-coupon" ? <WelcomeBanner /> : <SaleBanner />;
    case "promos":
      return <PromoCarousel title={section.title} promos={section.promos} />;
    case "categories":
      return <CategoryTiles title={section.title} categories={section.categories} />;
    case "carousel":
      return <ProductRow title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "grid":
      return <ProductGrid title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "discount-strip":
      return <DiscountStrip title={section.title} subtitle={section.subtitle} items={section.items} />;
    default:
      return null;
  }
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={base.title}>{title}</Text>
      {subtitle && <Text style={base.muted}>{subtitle}</Text>}
    </View>
  );
}

export function WelcomeBanner() {
  const firstCategory = "beverages";
  return (
    <View style={[styles.banner, { backgroundColor: colors.brand }]}>
      <View style={styles.pill}>
        <Ionicons name="ticket" size={14} color="#fff" />
        <Text style={styles.pillText}>Welcome offer</Text>
      </View>
      <Text style={styles.bannerTitle}>{formatRupees(WELCOME_COUPON.amount)} off your first order</Text>
      <Text style={styles.bannerBody}>
        On orders above {formatRupees(WELCOME_COUPON.minItemTotal)}. Applied automatically at checkout, no code needed.
      </Text>
      <View style={styles.code}>
        <Text style={styles.codeLabel}>CODE</Text>
        <Text style={styles.codeValue}>{WELCOME_COUPON.code}</Text>
      </View>
      <CtaButton label="Shop now" onPress={() => router.push({ pathname: "/category/[id]", params: { id: firstCategory } })} light />
    </View>
  );
}

export function SaleBanner() {
  const [left, setLeft] = useState(secondsToMidnight);
  useEffect(() => {
    const t = setInterval(() => setLeft(secondsToMidnight()), 1000);
    return () => clearInterval(t);
  }, []);
  const [h, m, s] = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));
  return (
    <View style={[styles.banner, { backgroundColor: colors.deal }]}>
      <View style={styles.pill}>
        <Ionicons name="flame" size={14} color="#fff" />
        <Text style={styles.pillText}>Mega Savings Day</Text>
      </View>
      <Text style={styles.bannerTitle}>Up to 17% off</Text>
      <Text style={styles.bannerBody}>Value packs, pantry staples and party drinks at their lowest prices.</Text>
      <View style={styles.countdown} accessibilityLabel={`Ends in ${h} hours ${m} minutes`}>
        {[h, m, s].map((v, i) => (
          <View key={i} style={styles.countCell}>
            <Text style={styles.countValue}>{v}</Text>
            <Text style={styles.countLabel}>{["hrs", "min", "sec"][i]}</Text>
          </View>
        ))}
      </View>
      <View style={styles.ctaRow}>
        <CtaButton label="Shop party drinks" onPress={() => router.push({ pathname: "/category/[id]", params: { id: "beverages" } })} light />
        <CtaButton label="Shop pantry staples" onPress={() => router.push({ pathname: "/category/[id]", params: { id: "staples" } })} />
      </View>
    </View>
  );
}

function secondsToMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

export function CategoryTiles({ title, categories }: { title: string; categories: Category[] }) {
  return (
    <View>
      <SectionHeader title={title} />
      <View style={styles.tiles}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: "/category/[id]", params: { id: c.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Shop ${c.name}`}
            style={({ pressed }) => [styles.tile, { backgroundColor: c.tint }, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.tileEmoji}>{c.emoji}</Text>
            <Text style={styles.tileName}>{c.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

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

function ProductRow({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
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

function ProductGrid({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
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

function DiscountStrip({ title, subtitle, items }: { title: string; subtitle?: string; items: CatalogItem[] }) {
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

function CtaButton({ label, onPress, light = false }: { label: string; onPress: () => void; light?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.cta, light ? styles.ctaLight : styles.ctaGhost, pressed && { opacity: 0.8 }]}
    >
      <Text style={[styles.ctaText, { color: light ? colors.ink : "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

export const variantCountOf = (productId: string) => getVariantsOf(productId).length;

const styles = StyleSheet.create({
  banner: { borderRadius: 24, padding: 20, gap: 8, overflow: "hidden" },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  bannerTitle: { color: "#fff", fontSize: 28, fontWeight: "800", letterSpacing: -0.5, lineHeight: 32, marginTop: 4 },
  bannerBody: { color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 20 },
  code: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  codeLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, letterSpacing: 1.5 },
  codeValue: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: 1.5 },
  countdown: { flexDirection: "row", gap: 8, marginTop: 6 },
  countCell: { width: 64, alignItems: "center", paddingVertical: 8, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.18)" },
  countValue: { color: "#fff", fontSize: 22, fontWeight: "800", fontVariant: ["tabular-nums"] },
  countLabel: { color: "rgba(255,255,255,0.75)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  ctaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  cta: { alignSelf: "flex-start", paddingHorizontal: 16, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 8 },
  ctaLight: { backgroundColor: "#fff" },
  ctaGhost: { backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1, borderColor: "rgba(255,255,255,0.4)" },
  ctaText: { fontWeight: "800", fontSize: 14 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "31%", aspectRatio: 0.95, borderRadius: radii.lg, alignItems: "center", justifyContent: "center", padding: 8, gap: 6 },
  tileEmoji: { fontSize: 34 },
  tileName: { fontSize: 12, fontWeight: "700", color: colors.ink, textAlign: "center" },
  promo: { height: 150, borderRadius: radii.lg, flexDirection: "row", overflow: "hidden" },
  promoText: { flex: 1, padding: 16, justifyContent: "center", gap: 4 },
  promoEyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.6, textTransform: "uppercase", opacity: 0.8 },
  promoTitle: { fontSize: 20, fontWeight: "800", lineHeight: 23 },
  promoCta: { alignSelf: "flex-start", marginTop: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  promoCtaText: { fontSize: 13, fontWeight: "800" },
  promoImage: { width: "42%", height: "100%" },
  promoEmojiWrap: { alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.25)" },
  promoEmoji: { fontSize: 44 },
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
