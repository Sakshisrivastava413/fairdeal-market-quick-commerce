import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PAYMENT_OPTIONS, type PaymentMethodId } from "@fairdeal/shared";
import { base, colors, radii } from "../../lib/theme";
import { checkoutStyles as shared } from "./styles";

const PAYMENT_ICONS: Record<PaymentMethodId, React.ComponentProps<typeof Ionicons>["name"]> = {
  upi: "phone-portrait",
  card: "card",
  cod: "cash",
};

export function PaymentMethods({ value, onChange }: { value: PaymentMethodId; onChange: (id: PaymentMethodId) => void }) {
  return (
    <>
      {PAYMENT_OPTIONS.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => onChange(p.id)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === p.id }}
          style={[styles.pay, value === p.id && styles.payOn]}
        >
          <Ionicons name={PAYMENT_ICONS[p.id]} size={20} color={value === p.id ? colors.brand : colors.inkMuted} />
          <View style={{ flex: 1 }}>
            <Text style={shared.lineName}>{p.label}</Text>
            <Text style={base.subtle}>{p.hint}</Text>
          </View>
          <Ionicons name={value === p.id ? "radio-button-on" : "radio-button-off"} size={20} color={colors.brand} />
        </Pressable>
      ))}
      <Text style={base.subtle}>Simulated payment for this demo. No money is charged.</Text>
    </>
  );
}

const styles = StyleSheet.create({
  pay: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.line },
  payOn: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
});
