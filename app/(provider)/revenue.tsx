import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList, Pressable, Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { ServiceOrder, getMissionsForProvider, formatPaymentMode, formatRelativeTime } from "@/lib/orders";

const PERIOD_OPTIONS = [
  { label: "Aujourd'hui", value: "day" },
  { label: "Semaine", value: "week" },
  { label: "Mois", value: "month" },
];

function isSameDay(date: Date, now: Date) {
  return date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
}
function isSameWeek(date: Date, now: Date) {
  const diff = now.getTime() - date.getTime();
  return diff >= 0 && diff < 7 * 24 * 60 * 60 * 1000;
}
function isSameMonth(date: Date, now: Date) {
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

export default function RevenueScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user } = useAuth();
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  const [missions, setMissions] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user) { setLoading(false); return; }
      setLoading(true);
      getMissionsForProvider(user.id).then((all) => {
        setMissions(all.filter((m) => m.status === "completed"));
        setLoading(false);
      });
    }, [user?.id])
  );

  const now = new Date();
  const filtered = missions.filter((m) => {
    const d = new Date(m.createdAt);
    if (period === "day") return isSameDay(d, now);
    if (period === "week") return isSameWeek(d, now);
    return isSameMonth(d, now);
  });

  const totalCount = filtered.length;
  const allCount = missions.length;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </Pressable>
          <Text style={styles.headerTitle}>Mes Revenus</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.periodRow}>
          {PERIOD_OPTIONS.map((p) => (
            <Pressable key={p.value} style={[styles.periodBtn, period === p.value && styles.periodBtnActive]} onPress={() => setPeriod(p.value as any)}>
              <Text style={[styles.periodText, period === p.value && styles.periodTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Missions réalisées ({PERIOD_OPTIONS.find(p => p.value === period)?.label.toLowerCase()})</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.totalAmount}>{totalCount}</Text>
          )}
          <Text style={styles.totalMissions}>{allCount} mission(s) au total</Text>
        </View>
      </LinearGradient>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Terminées</Text>
          <Text style={[styles.statValue, { color: Colors.success }]}>{missions.filter(m => m.status === "completed").length}</Text>
        </View>
        <View style={[styles.statCard, { borderColor: Colors.primary + "30" }]}>
          <Text style={styles.statLabel}>Cette période</Text>
          <Text style={[styles.statValue, { color: Colors.primary }]}>{totalCount}</Text>
        </View>
        <View style={[styles.statCard, { borderColor: Colors.info + "30" }]}>
          <Text style={styles.statLabel}>Clients</Text>
          <Text style={[styles.statValue, { color: Colors.info }]}>
            {new Set(missions.map(m => m.clientId)).size}
          </Text>
        </View>
      </View>

      <Pressable style={styles.withdrawCard} onPress={() => router.push("/(provider)/more/withdrawal")}>
        <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.withdrawGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <View style={styles.withdrawLeft}>
            <Ionicons name="arrow-up-circle" size={24} color="#fff" />
            <View>
              <Text style={styles.withdrawTitle}>Demande de retrait</Text>
              <Text style={styles.withdrawSub}>Accéder à votre espace retrait</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </LinearGradient>
      </Pressable>

      <Text style={styles.listTitle}>Historique des missions</Text>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={missions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24, gap: 10 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="briefcase-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Aucune mission terminée pour l'instant</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.txCard}>
              <View style={styles.txLeft}>
                <View style={styles.txIcon}>
                  <Ionicons name="construct-outline" size={18} color={Colors.primary} />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>{item.categoryLabel}</Text>
                  <Text style={styles.txClient}>{item.clientName}</Text>
                  <Text style={styles.txDate}>{formatRelativeTime(item.createdAt)}</Text>
                </View>
              </View>
              <View style={styles.txRight}>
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
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  periodRow: { flexDirection: "row", gap: 8, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 4 },
  periodBtn: { flex: 1, alignItems: "center", paddingVertical: 7, borderRadius: 9 },
  periodBtnActive: { backgroundColor: "#fff" },
  periodText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.6)" },
  periodTextActive: { color: Colors.primary, fontFamily: "Inter_700Bold" },
  totalCard: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 16, alignItems: "center", gap: 4 },
  totalLabel: { fontSize: 12, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" },
  totalAmount: { fontSize: 40, fontFamily: "Inter_700Bold", color: "#fff" },
  totalMissions: { fontSize: 12, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  statCard: { flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 12, gap: 4, borderWidth: 1, borderColor: Colors.light.border },
  statLabel: { fontSize: 11, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  withdrawCard: { marginHorizontal: 16, marginTop: 12, borderRadius: 14, overflow: "hidden" },
  withdrawGrad: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  withdrawLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  withdrawTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  withdrawSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  listTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text, paddingHorizontal: 16, marginTop: 16, marginBottom: 8 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { paddingTop: 40, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 15, color: "#9CA3AF", fontFamily: "Inter_400Regular" },
  txCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  txLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  txIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  txInfo: { flex: 1, gap: 2 },
  txTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  txClient: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  txDate: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  txRight: { alignItems: "flex-end", gap: 6 },
  modeBadge: { backgroundColor: "#F3F4F6", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  modeText: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#6B7280" },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
});
