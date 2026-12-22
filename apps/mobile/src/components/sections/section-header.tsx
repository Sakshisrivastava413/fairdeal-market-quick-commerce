import { View, Text } from "react-native";
import { base } from "../../lib/theme";

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={base.title}>{title}</Text>
      {subtitle && <Text style={base.muted}>{subtitle}</Text>}
    </View>
  );
}
