import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { DELIVERY_ETA_MINUTES, formatRupees, type Order } from "@fairdeal/shared";
import { checkoutStyles as s } from "./styles";

export function OrderPlaced({ order, onBack }: { order: Order; onBack: () => void }) {
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={[s.card, s.success]}>
          <Ionicons name="checkmark-circle" size={44} color="#fff" />
          <Text style={s.successTitle}>Order placed</Text>
          <Text style={s.successBody}>
            <Text style={s.mono}>{order.id}</Text> · {formatRupees(order.summary.total)}
          </Text>
          <Text style={s.successBody}>Arriving in {DELIVERY_ETA_MINUTES} minutes</Text>
        </View>
        <Pressable onPress={onBack} accessibilityRole="button" style={s.primary}>
          <Text style={s.primaryText}>Back to shopping</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
