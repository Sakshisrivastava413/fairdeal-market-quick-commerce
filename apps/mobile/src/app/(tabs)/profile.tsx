import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { formatRupees, getUsers, PERSONA_LABELS, type Order } from "@fairdeal/shared";
import { AskButton } from "../../components/ask-button";
import { shopActions, useCurrentUser, useHydrated, useOrderHistory, usePersona } from "../../lib/hooks";
import { base, cardShadow, colors, radii } from "../../lib/theme";

export default function ProfileScreen() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const persona = usePersona();
  const history = useOrderHistory();

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.center} edges={["top"]}>
        <ActivityIndicator color={colors.brand} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, cardShadow, styles.profile]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.persona}>{PERSONA_LABELS[persona.persona]}</Text>
          <Text style={base.muted}>{user.address}</Text>
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Switch shopper</Text>
          <Text style={base.muted}>Each shopper has their own cart, orders and assistant chat.</Text>
          <View style={styles.users}>
            {getUsers().map((u) => {
              const on = u.id === user.id;
              return (
                <Pressable
                  key={u.id}
                  onPress={() => shopActions().switchUser(u.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[styles.userChip, on && styles.userChipOn]}
                >
                  <Text style={[styles.userChipText, on && { color: "#fff" }]}>{u.name.split(" ")[0]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, cardShadow]}>
          <Text style={styles.cardTitle}>Your orders</Text>
          {history.length === 0 ? (
            <Text style={base.muted}>No orders yet. Your first order gets ₹100 off.</Text>
          ) : (
            history.slice(0, 10).map((order) => <OrderRow key={order.id} order={order} />)
          )}
        </View>

        <Pressable
          onPress={() => shopActions().resetDemo()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.reset, pressed && { opacity: 0.7 }]}
        >
          <Ionicons name="refresh" size={16} color={colors.inkMuted} />
          <Text style={styles.resetText}>Reset demo data</Text>
        </Pressable>
      </ScrollView>
      <AskButton />
    </SafeAreaView>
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
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
  content: { padding: 16, paddingBottom: 140, gap: 14 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, gap: 10 },
  profile: { alignItems: "center" },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  name: { fontSize: 18, fontWeight: "800", color: colors.ink },
  persona: { fontSize: 12, fontWeight: "700", color: colors.brandStrong, backgroundColor: colors.brandSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  users: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  userChip: { paddingHorizontal: 14, height: 40, borderRadius: 999, borderWidth: 1.5, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  userChipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  userChipText: { fontWeight: "700", color: colors.ink },
  order: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line },
  orderId: { fontFamily: "monospace", fontSize: 13, color: colors.ink },
  orderTotal: { fontWeight: "800", color: colors.ink },
  reset: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12 },
  resetText: { color: colors.inkMuted, fontWeight: "600" },
});
