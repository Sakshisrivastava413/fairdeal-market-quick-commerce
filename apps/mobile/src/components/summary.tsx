import { View, Text, StyleSheet } from "react-native";
import { FREE_DELIVERY_THRESHOLD, formatRupees, type PriceSummary } from "@fairdeal/shared";
import { colors } from "../lib/theme";

export function PriceBreakdown({ summary }: { summary: PriceSummary }) {
  return (
    <View style={{ gap: 10 }}>
      <Row label="Item total (MRP)" value={formatRupees(summary.mrpTotal)} />
      {summary.discount > 0 && <Row label="Discounts" value={`−${formatRupees(summary.discount)}`} positive />}
      {summary.coupon && <Row label={`Coupon ${summary.coupon.code}`} value={`−${formatRupees(summary.coupon.amount)}`} positive />}
      <Row label="Delivery fee" value={summary.deliveryFee === 0 ? "FREE" : formatRupees(summary.deliveryFee)} positive={summary.deliveryFee === 0} />
      <View style={styles.total}>
        <Text style={styles.totalLabel}>To pay</Text>
        <Text style={styles.totalValue}>{formatRupees(summary.total)}</Text>
      </View>
    </View>
  );
}

function Row({ label, value, positive = false }: { label: string; value: string; positive?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, positive && { color: colors.success }]}>{value}</Text>
    </View>
  );
}

/** "Add ₹X more for free delivery" until the threshold is reached. */
export function FreeDeliveryNote({ summary }: { summary: PriceSummary }) {
  if (summary.itemTotal === 0) return null;
  const remaining = FREE_DELIVERY_THRESHOLD - summary.itemTotal;
  return (
    <Text style={styles.note}>
      {remaining > 0 ? `Add ${formatRupees(remaining)} more for free delivery.` : "You've unlocked free delivery."}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 14, color: colors.inkMuted },
  value: { fontSize: 14, fontWeight: "700", color: colors.ink },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
    paddingTop: 12,
  },
  totalLabel: { fontSize: 16, fontWeight: "800", color: colors.ink },
  totalValue: { fontSize: 16, fontWeight: "800", color: colors.ink },
  note: { fontSize: 13, color: colors.brandStrong, fontWeight: "600" },
});
