import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import { useAuth, ProviderStatus } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import {
  ServiceOrder,
  getPendingOrdersForProvider,
  getMissionsForProvider,
  updateOrder,
  formatRelativeTime,
} from "@/lib/orders";

const STATUS_OPTIONS: { label: string; value: ProviderStatus; color: string; icon: string }[] = [
  { label: "Disponible", value: "available", color: Colors.success, icon: "checkmark-circle" },
  { label: "En mission", value: "on_mission", color: Colors.warning, icon: "time" },
  { label: "Hors ligne", value: "offline", color: Colors.light.textTertiary, icon: "moon" },
];

export default function ProviderDashboard() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile, setProviderStatus, logout } = useAuth();
  const [isOnline, setIsOnline] = useState(providerProfile?.status !== "offline");
  const [pendingRequests, setPendingRequests] = useState<ServiceOrder[]>([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user || !providerProfile) { setLoading(false); return; }
      setLoading(true);
      const categoryIds = (providerProfile.services ?? []).map((s: any) => s.categoryId).filter(Boolean);
      if (providerProfile.serviceCategory && !categoryIds.includes(providerProfile.serviceCategory)) {
        categoryIds.push(providerProfile.serviceCategory);
      }
      Promise.all([
        getPendingOrdersForProvider(user.id, categoryIds),
        getMissionsForProvider(user.id),
      ]).then(([pending, missions]) => {
        setPendingRequests(pending);
        setCompletedCount(missions.filter((m) => m.status === "completed").length);
        setLoading(false);
      });
    }, [user?.id, providerProfile])
  );

  const toggleOnline = async () => {
    const next = !isOnline;
    setIsOnline(next);
    await setProviderStatus(next ? "available" : "offline");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleAccept = async (order: ServiceOrder) => {
    if (!user) return;
    await updateOrder(order.id, {
      status: "accepted",
      providerId: user.id,
      providerName: `${user.firstName} ${user.lastName}`,
    });
    await setProviderStatus("on_mission");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPendingRequests((prev) => prev.filter((r) => r.id !== order.id));
    router.push("/(provider)/missions");
  };

  const handleRefuse = async (order: ServiceOrder) => {
    if (!user) return;
    const newRefused = [...(order.refusedBy ?? []), user.id];
    await updateOrder(order.id, { refusedBy: newRefused });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPendingRequests((prev) => prev.filter((r) => r.id !== order.id));
  };

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === (providerProfile?.status || "offline"));

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Bonjour,</Text>
            <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.serviceBadge}>{providerProfile?.serviceCategory || "Prestataire"}</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable onPress={async () => { await logout(); router.replace("/login"); }} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.6)" />
            </Pressable>
          </View>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusLeft}>
            <View style={[styles.statusDot, { backgroundColor: currentStatus?.color }]} />
            <View>
              <Text style={styles.statusLabel}>Statut actuel</Text>
              <Text style={styles.statusValue}>{currentStatus?.label}</Text>
            </View>
          </View>
          <View style={styles.statusRight}>
            <Text style={styles.switchLabel}>{isOnline ? "En ligne" : "Hors ligne"}</Text>
            <Switch
              value={isOnline}
              onValueChange={toggleOnline}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: Colors.success }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.primary + "15" }]}>
              <Ionicons name="briefcase-outline" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.statValue}>{loading ? "—" : completedCount}</Text>
            <Text style={styles.statLabel}>Missions</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.warning + "15" }]}>
              <Ionicons name="star-outline" size={20} color={Colors.warning} />
            </View>
            <Text style={styles.statValue}>{providerProfile?.rating ? `${providerProfile.rating}★` : "—"}</Text>
            <Text style={styles.statLabel}>Note</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.info + "15" }]}>
              <Ionicons name="people-outline" size={20} color={Colors.info} />
            </View>
            <Text style={styles.statValue}>{loading ? "—" : pendingRequests.length}</Text>
            <Text style={styles.statLabel}>En attente</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.success + "15" }]}>
              <Ionicons name="checkmark-circle-outline" size={20} color={Colors.success} />
            </View>
            <Text style={styles.statValue}>{providerProfile?.completionRate ? `${providerProfile.completionRate}%` : "100%"}</Text>
            <Text style={styles.statLabel}>Taux</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Demandes en attente</Text>
            {!loading && pendingRequests.length > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{pendingRequests.length}</Text></View>
            )}
          </View>

          {loading ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.loadingText}>Chargement...</Text>
            </View>
          ) : pendingRequests.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="hourglass-outline" size={32} color="#D1D5DB" />
              <Text style={styles.emptyText}>Aucune nouvelle demande</Text>
              <Text style={styles.emptySubText}>Les nouvelles demandes dans votre zone apparaîtront ici</Text>
            </View>
          ) : (
            pendingRequests.slice(0, 5).map((req) => (
              <View key={req.id} style={styles.requestCard}>
                {req.urgent && (
                  <View style={styles.urgentBadge}>
                    <Ionicons name="flash" size={11} color="#fff" />
                    <Text style={styles.urgentText}>Urgent</Text>
                  </View>
                )}
                <View style={styles.requestHeader}>
                  <View style={styles.clientAvatar}>
                    <Text style={styles.clientAvatarText}>{req.clientName?.[0] ?? "?"}</Text>
                  </View>
                  <View style={styles.requestInfo}>
                    <Text style={styles.clientName}>{req.clientName}</Text>
                    <Text style={styles.requestService}>{req.categoryLabel} · {req.zone}</Text>
                    <Text style={styles.requestTime}>{formatRelativeTime(req.createdAt)}</Text>
                  </View>
                </View>
                {req.description ? (
                  <Text style={styles.requestDesc} numberOfLines={2}>{req.description}</Text>
                ) : null}
                <View style={styles.requestActions}>
                  <Pressable style={styles.refuseBtn} onPress={() => handleRefuse(req)}>
                    <Ionicons name="close" size={16} color={Colors.error} />
                    <Text style={styles.refuseBtnText}>Refuser</Text>
                  </Pressable>
                  <Pressable style={styles.acceptBtn} onPress={() => handleAccept(req)}>
                    <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.acceptBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={styles.acceptBtnText}>Accepter</Text>
                    </LinearGradient>
                  </Pressable>
                </View>
              </View>
            ))
          )}

          {!loading && pendingRequests.length > 5 && (
            <Pressable style={styles.viewAllBtn} onPress={() => router.push("/(provider)/requests")}>
              <Text style={styles.viewAllText}>Voir toutes les demandes ({pendingRequests.length})</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  greeting: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  serviceBadge: { fontSize: 12, color: Colors.primary, fontFamily: "Inter_500Medium", backgroundColor: Colors.primary + "25", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, alignSelf: "flex-start", marginTop: 4 },
  headerRight: { flexDirection: "row", gap: 8 },
  logoutBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12 },
  statusCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 14 },
  statusLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  statusLabel: { fontSize: 11, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  statusValue: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  statusRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  switchLabel: { fontSize: 13, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular" },
  content: { padding: 16, gap: 20 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { flex: 1, minWidth: "45%", backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 6, borderWidth: 1, borderColor: Colors.light.border },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statLabel: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  badge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff" },
  loadingCard: { backgroundColor: "#fff", borderRadius: 14, padding: 24, alignItems: "center", gap: 10, flexDirection: "row", justifyContent: "center" },
  loadingText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  emptyCard: { backgroundColor: "#fff", borderRadius: 14, padding: 24, alignItems: "center", gap: 8 },
  emptyText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  emptySubText: { fontSize: 13, color: "#D1D5DB", textAlign: "center" },
  requestCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, gap: 14, borderWidth: 1.5, borderColor: Colors.light.border },
  urgentBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.error, alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  urgentText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  requestHeader: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  clientAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  clientAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.primary },
  requestInfo: { flex: 1, gap: 2 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  requestService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  requestTime: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  requestDesc: { fontSize: 13, color: "#6B7280", fontFamily: "Inter_400Regular", backgroundColor: "#F9FAFB", borderRadius: 8, padding: 10 },
  requestActions: { flexDirection: "row", gap: 10 },
  refuseBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.error + "40", paddingVertical: 10 },
  refuseBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.error },
  acceptBtn: { flex: 1, borderRadius: 10, overflow: "hidden" },
  acceptBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 },
  acceptBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  viewAllBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: Colors.primary + "10", borderRadius: 12, padding: 12 },
  viewAllText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.primary },
});
