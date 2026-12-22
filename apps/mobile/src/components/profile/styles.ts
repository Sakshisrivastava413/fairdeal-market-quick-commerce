import { StyleSheet } from "react-native";
import { colors, radii } from "../../lib/theme";

export const profileStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 16, paddingBottom: 140, gap: 14 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: 16, gap: 10 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
});
