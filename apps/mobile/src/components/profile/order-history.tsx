import { View, Text, StyleSheet } from "react-native";
import { formatRupees, type Order } from "@fairdeal/shared";
import { base, cardShadow, colors } from "../../lib/theme";
import { profileStyles as s } from "./styles";

export function OrderHistory({ orders }: { orders: Order[] }) {
  return (
    <View style={[s.card, cardShadow]}>
      <Text style={s.cardTitle}>Your orders</Text>
      {orders.length === 0 ? (
        <Text style={base.muted}>No orders yet. Your first order gets ₹100 off.</Text>
      ) : (
        orders.slice(0, 10).map((order) => <OrderRow key={order.id} order={order} />)
      )}
    </View>
  );
}

function OrderRow({ order }: { order: Order }) {
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <View style={styles.order}>
      <View style={{ flex: 1 }}>
        <Text style={styles.orderId}>{order.id}</Text>
        <Text style={base.subtle}>
          {new Date(order.placedAt).toDateString()} · {items} {items === 1 ? "item" : "items"}
        </Text>
      </View>
      <Text style={styles.orderTotal}>{formatRupees(order.summary.total)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  order: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line },
  orderId: { fontFamily: "monospace", fontSize: 13, color: colors.ink },
  orderTotal: { fontWeight: "800", color: colors.ink },
});
