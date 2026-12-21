import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { DELIVERY_ETA_MINUTES, formatRupees, getCatalogItem, type Order } from "@fairdeal/shared";
import { AddControl } from "../../components/add-control";
import { ProductArt } from "../../components/product-art";
import { FreeDeliveryNote, PriceBreakdown } from "../../components/summary";
import { shopActions, useCart, useCartCount, useCartSummary, useCurrentUser, useHydrated } from "../../lib/hooks";
import { shopStore } from "../../lib/store";
import { AskButton } from "../../components/ask-button";
import { base, cardShadow, colors, radii } from "../../lib/theme";

const PAYMENT = [
  { id: "upi", label: "UPI", hint: "Pay with any UPI app", icon: "phone-portrait" },
  { id: "card", label: "Card", hint: "Visa, Mastercard, RuPay", icon: "card" },
  { id: "cod", label: "Cash on delivery", hint: "Pay when it arrives", icon: "cash" },
] as const;

export default function CartScreen() {
  const hydrated = useHydrated();
  const [placed, setPlaced] = useState<Order | null>(null);
  const [payment, setPayment] = useState<(typeof PAYMENT)[number]["id"]>("upi");
  const [processing, setProcessing] = useState(false);
  const cart = useCart();
  const count = useCartCount();
  const summary = useCartSummary();
  const user = useCurrentUser();

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.center} edges={["top"]}>
        <ActivityIndicator color={colors.brand} />
      </SafeAreaView>
    );
  }

  if (placed) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.card, styles.success]}>
            <Ionicons name="checkmark-circle" size={44} color="#fff" />
            <Text style={styles.successTitle}>Order placed</Text>
            <Text style={styles.successBody}>
              <Text style={styles.mono}>{placed.id}</Text> · {formatRupees(placed.summary.total)}
            </Text>
            <Text style={styles.successBody}>Arriving in {DELIVERY_ETA_MINUTES} minutes</Text>
          </View>
          <Pressable onPress={() => setPlaced(null)} accessibilityRole="button" style={styles.primary}>
            <Text style={styles.primaryText}>Back to shopping</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <View style={styles.empty}>
          <Ionicons name="bag-handle-outline" size={52} color={colors.inkSubtle} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={base.muted}>Add something from Home, or ask the assistant.</Text>
          <Pressable onPress={() => router.navigate("/")} accessibilityRole="button" style={styles.primary}>
            <Text style={styles.primaryText}>Start shopping</Text>
          </Pressable>
        </View>
        <AskButton />
      </SafeAreaView>
    );
  }

  const placeOrder = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1200)); // simulated payment, as on the web
    const result = shopStore.getState().placeOrder();
    setProcessing(false);
    if (result.ok) setPlaced(result.order);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Checkout</Text>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>
            Your cart · {count} {count === 1 ? "item" : "items"}
          </Text>
          {cart.map((line) => {
            const item = getCatalogItem(line.variantId);
            if (!item) return null;
            const { product, variant } = item;
            return (
              <View key={line.variantId} style={styles.line}>
                <ProductArt product={product} style={styles.lineArt} emojiSize={24} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text numberOfLines={1} style={styles.lineName}>
                    {product.name}
                  </Text>
                  <Text style={base.subtle}>{variant.label}</Text>
                  <Text style={styles.lineTotal}>{formatRupees(variant.sellingPrice * line.quantity)}</Text>
                </View>
                <AddControl variant={variant} compact />
                <Pressable
                  onPress={() => shopActions().removeFromCart(line.variantId)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${product.name}`}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.inkSubtle} />
                </Pressable>
              </View>
            );
          })}
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Delivery address</Text>
          <View style={styles.row}>
            <Ionicons name="location" size={20} color={colors.brand} />
            <View style={{ flex: 1 }}>
              <Text style={styles.lineName}>Home · {user.name}</Text>
              <Text style={base.muted}>{user.address}</Text>
              <Text style={styles.eta}>Arriving in {DELIVERY_ETA_MINUTES} minutes</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Payment method</Text>
          {PAYMENT.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => setPayment(p.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: payment === p.id }}
              style={[styles.pay, payment === p.id && styles.payOn]}
            >
              <Ionicons name={p.icon} size={20} color={payment === p.id ? colors.brand : colors.inkMuted} />
              <View style={{ flex: 1 }}>
                <Text style={styles.lineName}>{p.label}</Text>
                <Text style={base.subtle}>{p.hint}</Text>
              </View>
              <Ionicons name={payment === p.id ? "radio-button-on" : "radio-button-off"} size={20} color={colors.brand} />
            </Pressable>
          ))}
          <Text style={base.subtle}>Simulated payment for this demo. No money is charged.</Text>
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Order summary</Text>
          <FreeDeliveryNote summary={summary} />
          <PriceBreakdown summary={summary} />
          {summary.totalSavings > 0 && (
            <View style={styles.savings}>
              <Text style={styles.savingsText}>You save {formatRupees(summary.totalSavings)} on this order</Text>
            </View>
          )}
          <Pressable
            onPress={placeOrder}
            disabled={processing}
            accessibilityRole="button"
            accessibilityLabel={`Place order, ${formatRupees(summary.total)}`}
            style={[styles.primary, processing && { opacity: 0.7 }]}
          >
            {processing ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Place order · {formatRupees(summary.total)}</Text>}
          </Pressable>
        </View>
      </ScrollView>
      <AskButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
  content: { padding: 16, paddingBottom: 140, gap: 14 },
  heading: { fontSize: 24, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  lineArt: { width: 56, height: 56, borderRadius: radii.md },
  lineName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  lineTotal: { fontSize: 14, fontWeight: "800", color: colors.ink },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  eta: { fontSize: 12, fontWeight: "700", color: colors.brand, marginTop: 4 },
  pay: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.line },
  payOn: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  savings: { backgroundColor: colors.brandSoft, borderRadius: radii.md, padding: 10 },
  savingsText: { color: colors.brandStrong, fontWeight: "700", fontSize: 13 },
  primary: { height: 50, borderRadius: radii.md, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  success: { backgroundColor: colors.brand, alignItems: "center", gap: 8, paddingVertical: 28 },
  successTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  successBody: { color: "rgba(255,255,255,0.9)", fontSize: 14 },
  mono: { fontFamily: "monospace", color: "#fff" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: colors.ink },
});
