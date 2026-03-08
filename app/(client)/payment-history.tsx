import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { ServiceOrder, getOrdersByClient, formatPaymentMode, formatRelativeTime } from "@/lib/orders";

const MODE_ICONS: Record<string, string> = {
  wave: "phone-portrait",
  orange: "phone-portrait",
  mtn: "phone-portrait",
  cash: "cash",
};

export default function PaymentHistory() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user } = useAuth();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user) { setLoading(false); return; }
      setLoading(true);
      getOrdersByClient(user.id).then((all) => {
        setOrders(all.filter((o) => o.status === "completed"));
        setLoading(false);
      });
    }, [user?.id])
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes paiements</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Services réalisés</Text>
          <Text style={styles.totalAmount}>{loading ? "—" : orders.length}</Text>
          <Text style={styles.totalSub}>prestation(s) terminée(s)</Text>
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="wallet-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Aucun paiement pour l'instant</Text>
              <Text style={styles.emptySubText}>Les prestations terminées apparaîtront ici</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.paymentCard}>
              <View style={styles.cardLeft}>
                <View style={styles.modeIcon}>
                  <Ionicons name={(MODE_ICONS[item.paymentMode] ?? "card") as any} size={20} color={Colors.primary} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardService}>{item.categoryLabel}</Text>
                  <Text style={styles.cardProvider}>{item.providerName ?? "Prestataire"}</Text>
                  <Text style={styles.cardDate}>{formatRelativeTime(item.createdAt)}</Text>
                </View>
              </View>
              <View style={styles.cardRight}>
                <View style={styles.modeBadge}>
                  <Text style={styles.modeText}>{formatPaymentMode(item.paymentMode)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: "#D1FAE5" }]}>
                  <Text style={[styles.statusText, { color: "#10B981" }]}>Terminé</Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  totalCard: { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 16, padding: 16, alignItems: "center", gap: 4 },
  totalLabel: { fontSize: 13, color: "rgba(255,255,255,0.7)" },
  totalAmount: { fontSize: 36, fontWeight: "700", color: "#FFF" },
  totalSub: { fontSize: 12, color: "rgba(255,255,255,0.6)" },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12 },
  paymentCard: { backgroundColor: "#FFF", borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  modeIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1, gap: 2 },
  cardService: { fontSize: 14, fontWeight: "700", color: "#1F2937" },
  cardProvider: { fontSize: 12, color: "#6B7280" },
  cardDate: { fontSize: 11, color: "#9CA3AF" },
  cardRight: { alignItems: "flex-end", gap: 6 },
  modeBadge: { backgroundColor: "#F3F4F6", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  modeText: { fontSize: 11, fontWeight: "600", color: "#6B7280" },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: "700" },
  emptyWrap: { paddingTop: 60, alignItems: "center", gap: 10 },
  emptyText: { fontSize: 15, color: "#9CA3AF", fontWeight: "600" },
  emptySubText: { fontSize: 13, color: "#D1D5DB" },
});
