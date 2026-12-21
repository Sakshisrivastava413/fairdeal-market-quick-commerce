import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { cartFingerprint, formatRupees, getCatalogItem, priceCart, type ChatPart, DELIVERY_ETA_MINUTES } from "@fairdeal/shared";
import { AddControl } from "../components/add-control";
import { PriceBreakdown, FreeDeliveryNote } from "../components/summary";
import { PriceTag } from "../components/price-tag";
import { ProductArt } from "../components/product-art";
import { useCart, useCartSummary, useOrderHistory, useShop } from "../lib/hooks";
import { base, cardShadow, colors, radii } from "../lib/theme";
import { useChat } from "./chat-provider";

/** Rich content attached to an assistant message. */
export function ChatPartView({ part, latest, onNavigate }: { part: ChatPart; latest: boolean; onNavigate: (href: string) => void }) {
  switch (part.type) {
    case "products":
      return <ProductResults variantIds={part.variantIds} />;
    case "cart":
      return latest ? <CartCard onNavigate={onNavigate} /> : null;
    case "order_summary":
      return <OrderSummaryCard fingerprint={part.cartFingerprint} />;
    case "order_placed":
      return <OrderPlacedCard orderId={part.orderId} onNavigate={onNavigate} />;
    default:
      return null;
  }
}

function ProductResults({ variantIds }: { variantIds: string[] }) {
  const items = variantIds.flatMap((id) => {
    const item = getCatalogItem(id);
    return item ? [item] : [];
  });
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
      {items.map(({ product, variant }) => (
        <View key={variant.id} style={[styles.result, cardShadow]}>
          <ProductArt product={product} outOfStock={variant.outOfStock} style={styles.resultArt} emojiSize={28} />
          <Text numberOfLines={1} style={styles.resultName}>
            {product.name}
          </Text>
          <Text style={base.subtle}>{variant.label}</Text>
          <PriceTag variant={variant} />
          <View style={{ marginTop: 6 }}>
            <AddControl variant={variant} compact />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/** Live Cart view, shown under the latest message that changed it. */
function CartCard({ onNavigate }: { onNavigate: (href: string) => void }) {
  const cart = useCart();
  const summary = useCartSummary();
  if (cart.length === 0) return null;
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.row}>
        <Text style={styles.cardTitle}>
          {count} {count === 1 ? "item" : "items"} in cart
        </Text>
        <Text style={styles.cardTitle}>{formatRupees(summary.itemTotal)}</Text>
      </View>
      {cart.slice(0, 4).map((line) => {
        const item = getCatalogItem(line.variantId);
        return item ? (
          <View key={line.variantId} style={styles.row}>
            <Text numberOfLines={1} style={[base.muted, { flex: 1 }]}>
              {item.product.name} {item.variant.label}
            </Text>
            <Text style={base.muted}>× {line.quantity}</Text>
          </View>
        ) : null;
      })}
      {cart.length > 4 && <Text style={base.subtle}>+ {cart.length - 4} more</Text>}
      <FreeDeliveryNote summary={summary} />
      <Pressable onPress={() => onNavigate("/cart")} accessibilityRole="button" style={styles.primary}>
        <Text style={styles.primaryText}>Go to checkout</Text>
        <Ionicons name="chevron-forward" size={16} color="#fff" />
      </Pressable>
    </View>
  );
}

function OrderSummaryCard({ fingerprint }: { fingerprint: string }) {
  const cart = useCart();
  const history = useOrderHistory();
  const { confirmFromCard } = useChat();
  const placed = useShop((s) => (s.placedOrders[s.currentUserId] ?? []).some((o) => cartFingerprint(o.lines) === fingerprint));
  const current = cartFingerprint(cart) === fingerprint;
  const summary = priceCart(cart, { isFirstOrder: history.length === 0 });

  return (
    <View style={[styles.card, styles.summary, cardShadow]}>
      <Text style={styles.cardTitle}>Order summary</Text>
      {current ? (
        <>
          <PriceBreakdown summary={summary} />
          <Pressable
            onPress={() => confirmFromCard(fingerprint)}
            accessibilityRole="button"
            accessibilityLabel={`Confirm order, ${formatRupees(summary.total)}`}
            style={styles.primary}
          >
            <Text style={styles.primaryText}>Confirm order · {formatRupees(summary.total)}</Text>
          </Pressable>
        </>
      ) : (
        <Text style={base.muted}>{placed ? "This order was placed." : "Your cart changed since this summary. Ask me for a new one."}</Text>
      )}
    </View>
  );
}

function OrderPlacedCard({ orderId, onNavigate }: { orderId: string; onNavigate: (href: string) => void }) {
  const order = useShop((s) => (s.placedOrders[s.currentUserId] ?? []).find((o) => o.id === orderId));
  if (!order) return null;
  return (
    <View style={[styles.card, styles.placed]}>
      <View style={styles.row}>
        <Ionicons name="checkmark-circle" size={22} color="#fff" />
        <Text style={[styles.cardTitle, { color: "#fff", flex: 1, marginLeft: 8 }]}>Order placed</Text>
      </View>
      <Text style={styles.placedBody}>
        <Text style={styles.mono}>{order.id}</Text> · {formatRupees(order.summary.total)}
        {order.summary.totalSavings > 0 && ` · saved ${formatRupees(order.summary.totalSavings)}`}
      </Text>
      <View style={styles.row}>
        <Text style={styles.placedBody}>Arriving in {DELIVERY_ETA_MINUTES} minutes</Text>
        <Pressable onPress={() => onNavigate("/profile")} accessibilityRole="button" style={styles.ghost}>
          <Text style={styles.ghostText}>View orders</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  result: { width: 150, backgroundColor: colors.surface, borderRadius: radii.lg, padding: 10, gap: 2 },
  resultArt: { width: "100%", aspectRatio: 4 / 3, borderRadius: radii.md, marginBottom: 6 },
  resultName: { fontSize: 13, fontWeight: "700", color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 14, gap: 8 },
  summary: { borderWidth: 1, borderColor: colors.brand + "33" },
  placed: { backgroundColor: colors.brand, gap: 8 },
  placedBody: { color: "rgba(255,255,255,0.9)", fontSize: 13 },
  mono: { fontFamily: "monospace", color: "#fff" },
  cardTitle: { fontSize: 15, fontWeight: "800", color: colors.ink },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  primary: {
    marginTop: 6,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  ghost: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.2)" },
  ghostText: { color: "#fff", fontWeight: "800", fontSize: 13 },
});
