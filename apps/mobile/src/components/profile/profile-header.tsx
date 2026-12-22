import { View, Text, StyleSheet } from "react-native";
import { PERSONA_LABELS, type PersonaResult, type User } from "@fairdeal/shared";
import { base, cardShadow, colors, radii } from "../../lib/theme";

export function ProfileHeader({ user, persona }: { user: User; persona: PersonaResult }) {
  return (
    <View style={[styles.card, cardShadow]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</Text>
      </View>
      <Text style={styles.name}>{user.name}</Text>
      <Text style={styles.persona}>{PERSONA_LABELS[persona.persona]}</Text>
      <Text style={base.muted}>{user.address}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, gap: 10, alignItems: "center" },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  name: { fontSize: 18, fontWeight: "800", color: colors.ink },
  persona: { fontSize: 12, fontWeight: "700", color: colors.brandStrong, backgroundColor: colors.brandSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
});
