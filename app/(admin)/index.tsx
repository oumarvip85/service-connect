import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const STATS = [
  { label: "Commandes aujourd'hui", value: "47", icon: "receipt-outline", color: Colors.primary, change: "+12%" },
  { label: "Revenus du mois", value: "2 845 000", suffix: " FCFA", icon: "cash-outline", color: Colors.success, change: "+8.3%" },
  { label: "Prestataires actifs", value: "128", icon: "construct-outline", color: Colors.info, change: "+3" },
  { label: "Clients inscrits", value: "1 243", icon: "people-outline", color: Colors.accent, change: "+24" },
];

const RECENT_ORDERS = [
  { id: "CMD-2847", client: "Konan Yao", service: "Plomberie", amount: "15 000 FCFA", status: "En cours", statusColor: Colors.info },
  { id: "CMD-2846", client: "Aminata Diallo", service: "Ménage", amount: "8 000 FCFA", status: "Terminé", statusColor: Colors.success },
  { id: "CMD-2845", client: "Jean Kouassi", service: "Électricité", amount: "22 000 FCFA", status: "En attente", statusColor: Colors.accent },
  { id: "CMD-2844", client: "Fatou Traoré", service: "Livraison", amount: "3 500 FCFA", status: "Annulé", statusColor: Colors.error },
  { id: "CMD-2843", client: "Moussa Bakayoko", service: "Taxi", amount: "4 200 FCFA", status: "Terminé", statusColor: Colors.success },
];

const QUICK_ACTIONS = [
  { label: "Prestataires", icon: "construct", route: "/providers", color: Colors.info },
  { label: "Services", icon: "grid", route: "/services", color: Colors.primary },
  { label: "Avis", icon: "star", route: "/reviews", color: Colors.accent },
  { label: "Support", icon: "headset", route: "/support", color: Colors.success },
  { label: "Notifs", icon: "notifications", route: "/notifications", color: "#8B5CF6" },
  { label: "Paramètres", icon: "settings", route: "/settings", color: "#EC4899" },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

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
            <Pressable style={styles.headerBtn}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              <View style={styles.badgeDot} />
            </Pressable>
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
        <View style={styles.statsGrid}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
                <Ionicons name={s.icon as any} size={22} color={s.color} />
              </View>
              <Text style={styles.statValue}>
                {s.value}
                {s.suffix ? <Text style={styles.statSuffix}>{s.suffix}</Text> : null}
              </Text>
              <Text style={styles.statLabel}>{s.label}</Text>
              <View style={styles.statChange}>
                <Ionicons name="trending-up" size={12} color={Colors.success} />
                <Text style={[styles.statChangeText, { color: Colors.success }]}>{s.change}</Text>
              </View>
            </View>
          ))}
        </View>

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
          <Pressable onPress={() => {}}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </Pressable>
        </View>

        <View style={styles.ordersList}>
          {RECENT_ORDERS.map((order, i) => (
            <View key={order.id} style={[styles.orderCard, i === RECENT_ORDERS.length - 1 && { marginBottom: 0 }]}>
              <View style={styles.orderLeft}>
                <Text style={styles.orderId}>{order.id}</Text>
                <Text style={styles.orderClient}>{order.client}</Text>
                <Text style={styles.orderService}>{order.service}</Text>
              </View>
              <View style={styles.orderRight}>
                <Text style={styles.orderAmount}>{order.amount}</Text>
                <View style={[styles.statusBadge, { backgroundColor: order.statusColor + "18" }]}>
                  <Text style={[styles.statusText, { color: order.statusColor }]}>{order.status}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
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
  badgeDot: {
    position: "absolute", top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.error,
    borderWidth: 1.5, borderColor: Colors.navy,
  },
  headerDate: { color: "rgba(255,255,255,0.45)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 8 },
  content: { padding: 20, gap: 4 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text, marginBottom: 12, marginTop: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  seeAll: { fontSize: 14, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statCard: {
    flex: 1, minWidth: "45%", backgroundColor: "#fff",
    borderRadius: 16, padding: 16, gap: 4,
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 3,
  },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statSuffix: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  statChange: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  statChangeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickCard: {
    width: "30.5%", backgroundColor: "#fff",
    borderRadius: 14, padding: 14, alignItems: "center", gap: 8,
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 2,
  },
  quickIcon: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.text, textAlign: "center" },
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
  orderAmount: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
