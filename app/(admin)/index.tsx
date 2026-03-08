import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import { getAllOrders, ServiceOrder, formatRelativeTime } from "@/lib/orders";
import { getApiUrl } from "@/lib/query-client";

const QUICK_ACTIONS = [
  { label: "Prestataires", icon: "construct", route: "/providers", color: Colors.info },
  { label: "Services", icon: "grid", route: "/services", color: Colors.primary },
  { label: "Avis", icon: "star", route: "/reviews", color: Colors.accent },
  { label: "Support", icon: "headset", route: "/support", color: Colors.success },
  { label: "Notifs", icon: "notifications", route: "/notifications", color: "#8B5CF6" },
  { label: "Paramètres", icon: "settings", route: "/settings", color: "#EC4899" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: Colors.accent,
  accepted: Colors.info,
  en_route: Colors.warning,
  in_progress: Colors.primary,
  completed: Colors.success,
  cancelled: Colors.error,
};

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  en_route: "En route",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [providerCount, setProviderCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      const adminUsersUrl = new URL("/api/admin/users", getApiUrl()).toString();
      Promise.all([
        getAllOrders(),
        fetch(adminUsersUrl).then((r) => r.json()).catch(() => ({ users: [] })),
      ]).then(([allOrders, usersData]) => {
        setOrders(allOrders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        const users: any[] = usersData.users ?? [];
        setUserCount(users.filter((u) => u.role === "client").length);
        setProviderCount(users.filter((u) => u.role === "provider").length);
        setLoading(false);
      });
    }, [])
  );

  const todayOrders = orders.filter((o) => {
    const d = new Date(o.createdAt);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
  });

  const completedOrders = orders.filter((o) => o.status === "completed");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const recentOrders = orders.slice(0, 5);

  const stats = [
    { label: "Commandes aujourd'hui", value: String(todayOrders.length), icon: "receipt-outline", color: Colors.primary },
    { label: "Total terminées", value: String(completedOrders.length), icon: "checkmark-circle-outline", color: Colors.success },
    { label: "Prestataires inscrits", value: String(providerCount), icon: "construct-outline", color: Colors.info },
    { label: "Clients inscrits", value: String(userCount), icon: "people-outline", color: Colors.accent },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[Colors.navy, Colors.navyLight]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerGreeting}>Bienvenue,</Text>
            <Text style={styles.headerName}>Administrateur</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.headerBtn} onPress={async () => { await logout(); router.replace("/login"); }}>
              <Ionicons name="log-out-outline" size={22} color={Colors.primary} />
            </Pressable>
          </View>
        </View>
        <Text style={styles.headerDate}>
          {new Date().toLocaleDateString("fr-CI", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Aperçu général</Text>
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <View key={s.label} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
                  <Ionicons name={s.icon as any} size={22} color={s.color} />
                </View>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {!loading && pendingOrders.length > 0 && (
          <View style={styles.alertCard}>
            <Ionicons name="time" size={20} color={Colors.accent} />
            <Text style={styles.alertText}>{pendingOrders.length} commande(s) en attente d'un prestataire</Text>
            <Pressable onPress={() => router.push("/(admin)/orders" as any)}>
              <Ionicons name="chevron-forward" size={18} color={Colors.accent} />
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((a) => (
            <Pressable
              key={a.label}
              style={({ pressed }) => [styles.quickCard, { opacity: pressed ? 0.8 : 1 }]}
              onPress={() => router.push(`/(admin)/more${a.route}` as any)}
            >
              <View style={[styles.quickIcon, { backgroundColor: a.color + "18" }]}>
                <Ionicons name={a.icon as any} size={24} color={a.color} />
              </View>
              <Text style={styles.quickLabel}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Commandes récentes</Text>
          <Pressable onPress={() => router.push("/(admin)/orders" as any)}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </Pressable>
        </View>

        {loading ? null : recentOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={32} color="#D1D5DB" />
            <Text style={styles.emptyText}>Aucune commande pour l'instant</Text>
          </View>
        ) : (
          <View style={styles.ordersList}>
            {recentOrders.map((order, i) => {
              const statusColor = STATUS_COLORS[order.status] ?? "#9CA3AF";
              const statusLabel = STATUS_LABELS[order.status] ?? order.status;
              const shortId = order.id.slice(-8).toUpperCase();
              return (
                <View key={order.id} style={[styles.orderCard, i === recentOrders.length - 1 && { marginBottom: 0 }]}>
                  <View style={styles.orderLeft}>
                    <Text style={styles.orderId}>#{shortId}</Text>
                    <Text style={styles.orderClient}>{order.clientName}</Text>
                    <Text style={styles.orderService}>{order.categoryLabel} · {order.zone}</Text>
                  </View>
                  <View style={styles.orderRight}>
                    <Text style={styles.orderDate}>{formatRelativeTime(order.createdAt)}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + "18" }]}>
                      <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 28 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  headerGreeting: { fontSize: 14, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" },
  headerName: { fontSize: 22, color: "#fff", fontFamily: "Inter_700Bold", marginTop: 2 },
  headerActions: { flexDirection: "row", gap: 8 },
  headerBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center", justifyContent: "center",
  },
  headerDate: { color: "rgba(255,255,255,0.45)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 8 },
  content: { padding: 20, gap: 4 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text, marginBottom: 12, marginTop: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  seeAll: { fontSize: 14, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  loadingWrap: { alignItems: "center", justifyContent: "center", paddingVertical: 40 },
  alertCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: Colors.accent + "15", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.accent + "30", marginBottom: 4 },
  alertText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.accent },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statCard: {
    flex: 1, minWidth: "45%", backgroundColor: "#fff",
    borderRadius: 16, padding: 16, gap: 4,
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 3,
  },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickCard: {
    width: "30.5%", backgroundColor: "#fff",
    borderRadius: 14, padding: 14, alignItems: "center", gap: 8,
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 2,
  },
  quickIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.text, textAlign: "center" },
  emptyCard: { alignItems: "center", gap: 10, paddingVertical: 24, backgroundColor: "#fff", borderRadius: 14 },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  ordersList: { gap: 10, marginBottom: 4 },
  orderCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 2,
  },
  orderLeft: { flex: 1, gap: 2 },
  orderId: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  orderClient: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  orderService: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  orderRight: { alignItems: "flex-end", gap: 6 },
  orderDate: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
