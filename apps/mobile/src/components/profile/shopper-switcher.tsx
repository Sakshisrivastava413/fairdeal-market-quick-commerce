import { View, Text, Pressable, StyleSheet } from "react-native";
import type { User } from "@fairdeal/shared";
import { base, cardShadow, colors, radii } from "../../lib/theme";
import { profileStyles as s } from "./styles";

export function ShopperSwitcher({ users, currentUserId, onSwitch }: { users: User[]; currentUserId: string; onSwitch: (userId: string) => void }) {
  return (
    <View style={[s.card, cardShadow]}>
      <Text style={s.cardTitle}>Switch shopper</Text>
      <Text style={base.muted}>Each shopper has their own cart, orders and assistant chat.</Text>
      <View style={styles.users}>
        {users.map((u) => {
          const on = u.id === currentUserId;
          return (
            <Pressable
              key={u.id}
              onPress={() => onSwitch(u.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && { color: "#fff" }]}>{u.name.split(" ")[0]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  users: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: { paddingHorizontal: 14, height: 40, borderRadius: 999, borderWidth: 1.5, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { fontWeight: "700", color: colors.ink },
});
