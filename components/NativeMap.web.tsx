import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  latitude: number;
  longitude: number;
  title?: string;
  subtitle?: string;
  providerLatitude?: number;
  providerLongitude?: number;
  providerTitle?: string;
  height?: number;
};

export default function NativeMap({ title, subtitle, providerTitle, height = 160 }: Props) {
  return (
    <View style={[styles.placeholder, { height }]}>
      <Ionicons name="map-outline" size={36} color="#D1D5DB" />
      <Text style={styles.label}>Carte disponible sur l'application mobile</Text>
      {title && <Text style={styles.address}>{title}</Text>}
      {subtitle && <Text style={styles.sub}>{subtitle}</Text>}
      {providerTitle && (
        <View style={styles.providerBadge}>
          <View style={styles.dot} />
          <Text style={styles.providerText}>{providerTitle}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  label: { fontSize: 12, color: "#9CA3AF", textAlign: "center" },
  address: { fontSize: 13, fontWeight: "600", color: "#4B5563", textAlign: "center", paddingHorizontal: 16 },
  sub: { fontSize: 11, color: "#9CA3AF", textAlign: "center" },
  providerBadge: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#10B981" },
  providerText: { fontSize: 12, color: "#10B981", fontWeight: "600" },
});
