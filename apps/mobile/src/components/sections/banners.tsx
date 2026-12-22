import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { formatRupees, msUntilMidnight, WELCOME_COUPON } from "@fairdeal/shared";
import { colors } from "../../lib/theme";

export function WelcomeBanner() {
  return (
    <View style={[styles.banner, { backgroundColor: colors.brand }]}>
      <View style={styles.pill}>
        <Ionicons name="ticket" size={14} color="#fff" />
        <Text style={styles.pillText}>Welcome offer</Text>
      </View>
      <Text style={styles.bannerTitle}>{formatRupees(WELCOME_COUPON.amount)} off your first order</Text>
      <Text style={styles.bannerBody}>
        On orders above {formatRupees(WELCOME_COUPON.minItemTotal)}. Applied automatically at checkout, no code needed.
      </Text>
      <View style={styles.code}>
        <Text style={styles.codeLabel}>CODE</Text>
        <Text style={styles.codeValue}>{WELCOME_COUPON.code}</Text>
      </View>
      <CtaButton label="Shop now" onPress={() => router.push({ pathname: "/category/[id]", params: { id: "beverages" } })} light />
    </View>
  );
}

/** Seconds left until local midnight, ticking every second. */
function useSecondsLeft() {
  const [left, setLeft] = useState(() => Math.floor(msUntilMidnight() / 1000));
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.floor(msUntilMidnight() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

export function SaleBanner() {
  const left = useSecondsLeft();
  const [h, m, s] = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));
  return (
    <View style={[styles.banner, { backgroundColor: colors.deal }]}>
      <View style={styles.pill}>
        <Ionicons name="flame" size={14} color="#fff" />
        <Text style={styles.pillText}>Mega Savings Day</Text>
      </View>
      <Text style={styles.bannerTitle}>Up to 17% off</Text>
      <Text style={styles.bannerBody}>Value packs, pantry staples and party drinks at their lowest prices.</Text>
      <View style={styles.countdown} accessibilityLabel={`Ends in ${h} hours ${m} minutes`}>
        {[h, m, s].map((v, i) => (
          <View key={i} style={styles.countCell}>
            <Text style={styles.countValue}>{v}</Text>
            <Text style={styles.countLabel}>{["hrs", "min", "sec"][i]}</Text>
          </View>
        ))}
      </View>
      <View style={styles.ctaRow}>
        <CtaButton label="Shop party drinks" onPress={() => router.push({ pathname: "/category/[id]", params: { id: "beverages" } })} light />
        <CtaButton label="Shop pantry staples" onPress={() => router.push({ pathname: "/category/[id]", params: { id: "staples" } })} />
      </View>
    </View>
  );
}

function CtaButton({ label, onPress, light = false }: { label: string; onPress: () => void; light?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.cta, light ? styles.ctaLight : styles.ctaGhost, pressed && { opacity: 0.8 }]}
    >
      <Text style={[styles.ctaText, { color: light ? colors.ink : "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: 24, padding: 20, gap: 8, overflow: "hidden" },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.18)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  bannerTitle: { color: "#fff", fontSize: 28, fontWeight: "800", letterSpacing: -0.5, lineHeight: 32, marginTop: 4 },
  bannerBody: { color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 20 },
  code: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  codeLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, letterSpacing: 1.5 },
  codeValue: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: 1.5 },
  countdown: { flexDirection: "row", gap: 8, marginTop: 6 },
  countCell: { width: 64, alignItems: "center", paddingVertical: 8, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.18)" },
  countValue: { color: "#fff", fontSize: 22, fontWeight: "800", fontVariant: ["tabular-nums"] },
  countLabel: { color: "rgba(255,255,255,0.75)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  ctaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  cta: { alignSelf: "flex-start", paddingHorizontal: 16, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 8 },
  ctaLight: { backgroundColor: "#fff" },
  ctaGhost: { backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1, borderColor: "rgba(255,255,255,0.4)" },
  ctaText: { fontWeight: "800", fontSize: 14 },
});
