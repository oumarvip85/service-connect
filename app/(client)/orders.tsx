import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { AuthWall } from "./index";
import Colors from "@/constants/colors";
import { ServiceOrder, OrderStatus, getOrdersByClient, formatRelativeTime, formatPaymentMode } from "@/lib/orders";

export type { OrderStatus, ServiceOrder };

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: string; bg: string }> = {
  pending: { label: "En attente", color: "#F59E0B", icon: "time", bg: "#FEF3C7" },
  accepted: { label: "Accepté", color: "#3B82F6", icon: "checkmark-circle", bg: "#EFF6FF" },
  en_route: { label: "En route", color: "#8B5CF6", icon: "navigate", bg: "#F5F3FF" },
  in_progress: { label: "En cours", color: "#10B981", icon: "play-circle", bg: "#D1FAE5" },
  completed: { label: "Terminé", color: "#6B7280", icon: "checkmark-done-circle", bg: "#F3F4F6" },
  cancelled: { label: "Annulé", color: "#EF4444", icon: "close-circle", bg: "#FEE2E2" },
};

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "active", label: "En cours" },
  { key: "completed", label: "Terminées" },
  { key: "cancelled", label: "Annulées" },
];

export default function Orders() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState("all");
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoading(true);
      getOrdersByClient(user.id).then((data) => {
        setOrders(data);
        setLoading(false);
      });
    }, [user?.id])
  );

  if (!user) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Mes commandes</Text>
        </LinearGradient>
        <AuthWall message="Connectez-vous pour consulter vos commandes et suivre vos prestataires." />
      </View>
    );
  }

  const filtered = orders.filter((o) => {
    if (filter === "all") return true;
    if (filter === "active") return ["pending", "accepted", "en_route", "in_progress"].includes(o.status);
    if (filter === "completed") return o.status === "completed";
    if (filter === "cancelled") return o.status === "cancelled";
    return true;
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={styles.headerTitle}>Mes commandes</Text>
        <Text style={styles.headerSub}>{orders.length} commande(s)</Text>
      </LinearGradient>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Aucune commande</Text>
              <TouchableOpacity style={styles.newOrderBtn} onPress={() => router.push("/(client)/new-order")}>
                <Text style={styles.newOrderBtnText}>Passer une commande</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const cfg = STATUS_CONFIG[item.status];
            return (
              <TouchableOpacity
                style={styles.orderCard}
                activeOpacity={0.8}
                onPress={() => router.push({ pathname: "/(client)/order-detail", params: { orderId: item.id } })}
              >
                <View style={styles.orderHeader}>
                  <View style={styles.orderCategoryBadge}>
                    <Ionicons name="briefcase" size={14} color={Colors.primary} />
                    <Text style={styles.orderCategory}>{item.categoryLabel}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                    <Ionicons name={cfg.icon as any} size={12} color={cfg.color} />
                    <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>

                <Text style={styles.orderDesc} numberOfLines={2}>{item.description}</Text>

                <View style={styles.orderMeta}>
                  <View style={styles.orderMetaItem}>
                    <Ionicons name="location-outline" size={13} color="#6B7280" />
                    <Text style={styles.orderMetaText}>{item.zone}</Text>
                  </View>
                  <View style={styles.orderMetaItem}>
                    <Ionicons name="time-outline" size={13} color="#6B7280" />
                    <Text style={styles.orderMetaText}>{formatRelativeTime(item.createdAt)}</Text>
                  </View>
                  {(item.scheduledDate || item.scheduledTime) && (
                    <View style={styles.orderMetaItem}>
                      <Ionicons name="calendar-outline" size={13} color="#6B7280" />
                      <Text style={styles.orderMetaText}>{item.scheduledDate} {item.scheduledTime}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.orderFooter}>
                  <View style={styles.orderPaymentRow}>
                    <Ionicons name="card-outline" size={12} color="#6B7280" />
                    <Text style={styles.orderPayment}>{formatPaymentMode(item.paymentMode)}</Text>
                  </View>
                  {item.providerName ? (
                    <Text style={styles.orderProvider}>{item.providerName}</Text>
                  ) : item.selectedProviderName ? (
                    <Text style={styles.orderProvider}>Demandé : {item.selectedProviderName}</Text>
                  ) : null}
                  {item.status === "completed" && !item.rating && (
                    <TouchableOpacity
                      style={styles.rateBtn}
                      onPress={() => router.push({ pathname: "/(client)/review", params: { orderId: item.id } })}
                    >
                      <Ionicons name="star-outline" size={13} color={Colors.primary} />
                      <Text style={styles.rateBtnText}>Évaluer</Text>
                    </TouchableOpacity>
                  )}
                  {!!item.rating && (
                    <View style={styles.ratedBadge}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.ratedText}>{item.rating}/5</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#FFF" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 },
  filterRow: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: "#FFF", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: "#F3F4F6" },
  filterChipActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 13, fontWeight: "600", color: "#6B7280" },
  filterTextActive: { color: "#FFF" },
  list: { padding: 16, gap: 12 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  orderCard: { backgroundColor: "#FFF", borderRadius: 16, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  orderHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  orderCategoryBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.primary + "15", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  orderCategory: { fontSize: 12, fontWeight: "700", color: Colors.primary },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: "700" },
  orderDesc: { fontSize: 14, color: "#374151", marginBottom: 10, lineHeight: 20 },
  orderMeta: { flexDirection: "row", gap: 12, marginBottom: 10, flexWrap: "wrap" },
  orderMetaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  orderMetaText: { fontSize: 12, color: "#6B7280" },
  orderFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 10, flexWrap: "wrap", gap: 6 },
  orderPaymentRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  orderPayment: { fontSize: 12, color: "#6B7280" },
  orderProvider: { fontSize: 12, color: "#6B7280", fontStyle: "italic" },
  rateBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderColor: Colors.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  rateBtnText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  ratedBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratedText: { fontSize: 12, color: "#F59E0B", fontWeight: "600" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, color: "#9CA3AF" },
  newOrderBtn: { marginTop: 8, backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  newOrderBtnText: { color: "#FFF", fontWeight: "600", fontSize: 14 },
});
