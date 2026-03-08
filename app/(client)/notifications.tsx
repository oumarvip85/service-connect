import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";

export default function Notifications() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <View style={styles.emptyWrap}>
        <Ionicons name="notifications-off-outline" size={56} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Aucune notification</Text>
        <Text style={styles.emptyText}>Vous serez notifié lorsqu'un prestataire accepte votre demande ou met à jour l'état de votre service.</Text>
        <TouchableOpacity style={styles.ordersBtn} onPress={() => router.push("/(client)/orders")}>
          <Ionicons name="receipt-outline" size={16} color={Colors.primary} />
          <Text style={styles.ordersBtnText}>Voir mes commandes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#374151" },
  emptyText: { fontSize: 14, color: "#9CA3AF", textAlign: "center", lineHeight: 20 },
  ordersBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8, borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  ordersBtnText: { fontSize: 14, fontWeight: "600", color: Colors.primary },
});
