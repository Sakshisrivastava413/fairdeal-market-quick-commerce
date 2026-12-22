import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { DELIVERY_ETA_MINUTES, type Order, type PaymentMethodId } from "@fairdeal/shared";
import { AskButton } from "../../components/ask-button";
import { CartItems } from "../../components/checkout/cart-items";
import { CheckoutSummary } from "../../components/checkout/checkout-summary";
import { OrderPlaced } from "../../components/checkout/order-placed";
import { PaymentMethods } from "../../components/checkout/payment-methods";
import { checkoutStyles as s } from "../../components/checkout/styles";
import { shopActions, useCart, useCartCount, useCartSummary, useCurrentUser, useHydrated } from "../../lib/hooks";
import { shopStore } from "../../lib/store";
import { base, colors } from "../../lib/theme";

export default function CartScreen() {
  const hydrated = useHydrated();
  const [placed, setPlaced] = useState<Order | null>(null);
  const [payment, setPayment] = useState<PaymentMethodId>("upi");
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

  if (placed) return <OrderPlaced order={placed} onBack={() => setPlaced(null)} />;

  if (cart.length === 0) {
    return (
      <SafeAreaView style={s.screen} edges={["top"]}>
        <View style={s.empty}>
          <Ionicons name="bag-handle-outline" size={52} color={colors.inkSubtle} />
          <Text style={s.emptyTitle}>Your cart is empty</Text>
          <Text style={base.muted}>Add something from Home, or ask the assistant.</Text>
          <Pressable onPress={() => router.navigate("/")} accessibilityRole="button" style={s.primary}>
            <Text style={s.primaryText}>Start shopping</Text>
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
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={s.heading}>Checkout</Text>

        <View style={s.card}>
          <Text style={s.cardTitle}>
            Your cart · {count} {count === 1 ? "item" : "items"}
          </Text>
          <CartItems lines={cart} onRemove={(variantId) => shopActions().removeFromCart(variantId)} />
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Delivery address</Text>
          <View style={s.row}>
            <Ionicons name="location" size={20} color={colors.brand} />
            <View style={{ flex: 1 }}>
              <Text style={s.lineName}>Home · {user.name}</Text>
              <Text style={base.muted}>{user.address}</Text>
              <Text style={s.eta}>Arriving in {DELIVERY_ETA_MINUTES} minutes</Text>
            </View>
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Payment method</Text>
          <PaymentMethods value={payment} onChange={setPayment} />
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Order summary</Text>
          <CheckoutSummary summary={summary} processing={processing} onPlaceOrder={placeOrder} />
        </View>
      </ScrollView>
      <AskButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
});
