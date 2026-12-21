import { StyleSheet } from "react-native";
import { colors, radii } from "@fairdeal/shared";

export { colors, radii };

/** Shadow equivalent of the web "card" token, for React Native. */
export const cardShadow = {
  shadowColor: "#0E1B17",
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

export const raisedShadow = {
  shadowColor: "#0E1B17",
  shadowOpacity: 0.16,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 10 },
  elevation: 6,
} as const;

export const base = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, ...cardShadow },
  title: { fontSize: 18, fontWeight: "800", color: colors.ink, letterSpacing: -0.2 },
  muted: { fontSize: 13, color: colors.inkMuted },
  subtle: { fontSize: 12, color: colors.inkSubtle },
});
