import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Colors from "@/constants/colors";

interface Props {
  latitude: number;
  longitude: number;
  onRegionChangeComplete: (region: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }) => void;
  children?: React.ReactNode;
}

export default function AddressPickerNativeMap({ latitude, longitude }: Props) {
  return (
    <View style={styles.webMapPlaceholder}>
      <Text style={styles.webMapText}>Carte disponible sur mobile</Text>
      <Text style={styles.webMapCoords}>{latitude.toFixed(5)}, {longitude.toFixed(5)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  webMapPlaceholder: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  webMapText: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "600",
  },
  webMapCoords: {
    fontSize: 13,
    color: "#9CA3AF",
  },
});
