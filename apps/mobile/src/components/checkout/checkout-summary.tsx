import { Pressable, StyleSheet, Text, ActivityIndicator, View } from "react-native";
import { formatRupees, type PriceSummary } from "@fairdeal/shared";
import { FreeDeliveryNote, PriceBreakdown } from "../summary";
import { colors, radii } from "../../lib/theme";
import { checkoutStyles as shared } from "./styles";

export function CheckoutSummary({ summary, processing, onPlaceOrder }: { summary: PriceSummary; processing: boolean; onPlaceOrder: () => void }) {
  return (
    <>
      <FreeDeliveryNote summary={summary} />
      <PriceBreakdown summary={summary} />
      {summary.totalSavings > 0 && (
        <View style={styles.savings}>
          <Text style={styles.savingsText}>You save {formatRupees(summary.totalSavings)} on this order</Text>
        </View>
      )}
      <Pressable
        onPress={onPlaceOrder}
        disabled={processing}
        accessibilityRole="button"
        accessibilityLabel={`Place order, ${formatRupees(summary.total)}`}
        style={[shared.primary, processing && { opacity: 0.7 }]}
      >
        {processing ? <ActivityIndicator color="#fff" /> : <Text style={shared.primaryText}>Place order · {formatRupees(summary.total)}</Text>}
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  savings: { backgroundColor: colors.brandSoft, borderRadius: radii.md, padding: 10 },
  savingsText: { color: colors.brandStrong, fontWeight: "700", fontSize: 13 },
});
