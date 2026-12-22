import { StyleSheet } from "react-native";
import { colors, radii } from "../../lib/theme";

/** Styles shared by the checkout screen and its parts. */
export const checkoutStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 16, paddingBottom: 140, gap: 14 },
  heading: { fontSize: 24, fontWeight: "800", color: colors.ink, letterSpacing: -0.4 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  lineName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  eta: { fontSize: 12, fontWeight: "700", color: colors.brand, marginTop: 4 },
  primary: { height: 50, borderRadius: radii.md, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  primaryButtonWrap: { marginTop: 4 },
  mono: { fontFamily: "monospace", color: "#fff" },
  success: { backgroundColor: colors.brand, alignItems: "center", gap: 8, paddingVertical: 28 },
  successTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  successBody: { color: "rgba(255,255,255,0.9)", fontSize: 14 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: colors.ink },
});
