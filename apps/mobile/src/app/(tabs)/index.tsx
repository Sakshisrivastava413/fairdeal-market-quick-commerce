import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PERSONA_LABELS } from "@fairdeal/shared";
import { HomeSectionView } from "../../components/sections/section-view";
import { AskButton } from "../../components/ask-button";
import { useCurrentUser, useHomeLayout, useHydrated, usePersona } from "../../lib/hooks";
import { colors, base } from "../../lib/theme";

export default function HomeScreen() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const persona = usePersona();
  const layout = useHomeLayout();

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
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>
              fair<Text style={{ color: colors.brand }}>deal</Text>
            </Text>
            <Text style={styles.hello}>{layout.greeting}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user.name)}</Text>
          </View>
        </View>
        <View style={styles.personaRow}>
          <Text style={styles.persona}>{PERSONA_LABELS[persona.persona]}</Text>
          <Text style={base.subtle} numberOfLines={1}>
            {user.address}
          </Text>
        </View>
        <View style={{ gap: 28 }}>
          {layout.sections.map((section) => (
            <HomeSectionView key={section.id} section={section} cardStyle={layout.cardStyle} />
          ))}
        </View>
      </ScrollView>
      <AskButton />
    </SafeAreaView>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas },
  content: { padding: 16, paddingBottom: 140, gap: 20 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  brand: { fontSize: 22, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  hello: { fontSize: 14, color: colors.inkMuted, marginTop: 2 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800" },
  personaRow: { gap: 4 },
  persona: { alignSelf: "flex-start", fontSize: 12, fontWeight: "700", color: colors.brandStrong, backgroundColor: colors.brandSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
});
