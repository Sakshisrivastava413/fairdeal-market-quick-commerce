import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import type { Category } from "@fairdeal/shared";
import { colors, radii } from "../../lib/theme";
import { SectionHeader } from "./section-header";

export function CategoryTiles({ title, categories }: { title: string; categories: Category[] }) {
  return (
    <View>
      <SectionHeader title={title} />
      <View style={styles.tiles}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: "/category/[id]", params: { id: c.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Shop ${c.name}`}
            style={({ pressed }) => [styles.tile, { backgroundColor: c.tint }, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.tileEmoji}>{c.emoji}</Text>
            <Text style={styles.tileName}>{c.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "31%", aspectRatio: 0.95, borderRadius: radii.lg, alignItems: "center", justifyContent: "center", padding: 8, gap: 6 },
  tileEmoji: { fontSize: 34 },
  tileName: { fontSize: 12, fontWeight: "700", color: colors.ink, textAlign: "center" },
});
