import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useAuth, ProviderStatus } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const STATUS_OPTIONS: { label: string; value: ProviderStatus; color: string; icon: string }[] = [
  { label: "Disponible", value: "available", color: Colors.success, icon: "checkmark-circle" },
  { label: "En mission", value: "on_mission", color: Colors.warning, icon: "time" },
  { label: "Hors ligne", value: "offline", color: Colors.light.textTertiary, icon: "moon" },
];

const STATS = [
  { label: "Missions", value: "24", icon: "briefcase-outline", color: Colors.primary },
  { label: "Note", value: "4.8★", icon: "star-outline", color: Colors.warning },
  { label: "Ce mois", value: "185 000 FCFA", icon: "wallet-outline", color: Colors.success },
  { label: "Annulations", value: "2", icon: "close-circle-outline", color: Colors.error },
];

const RECENT_REQUESTS = [
  { id: "1", client: "Aïcha Kouamé", service: "Plomberie", zone: "Cocody", price: "15 000 FCFA", time: "Il y a 5 min", urgent: true },
  { id: "2", client: "Jean-Paul N'Goran", service: "Plomberie", zone: "Plateau", price: "20 000 FCFA", time: "Il y a 12 min", urgent: false },
];

export default function ProviderDashboard() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile, setProviderStatus, logout } = useAuth();
  const [isOnline, setIsOnline] = useState(providerProfile?.status !== "offline");

  const toggleOnline = async () => {
    const next = !isOnline;
    setIsOnline(next);
    await setProviderStatus(next ? "available" : "offline");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.color + "15" }]}>
                <Ionicons name={s.icon as any} size={20} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Demandes en attente</Text>
            <View style={styles.badge}><Text style={styles.badgeText}>{RECENT_REQUESTS.length}</Text></View>
          </View>
          {RECENT_REQUESTS.map((req) => (
            <View key={req.id} style={styles.requestCard}>
              {req.urgent && (
                <View style={styles.urgentBadge}>
                  <Ionicons name="flash" size={11} color="#fff" />
                  <Text style={styles.urgentText}>Urgent</Text>
                </View>
              )}
              <View style={styles.requestHeader}>
                <View style={styles.clientAvatar}>
                  <Text style={styles.clientAvatarText}>{req.client[0]}</Text>
                </View>
                <View style={styles.requestInfo}>
                  <Text style={styles.clientName}>{req.client}</Text>
                  <Text style={styles.requestService}>{req.service} · {req.zone}</Text>
                  <Text style={styles.requestTime}>{req.time}</Text>
                </View>
                <Text style={styles.requestPrice}>{req.price}</Text>
              </View>
              <View style={styles.requestActions}>
                <Pressable style={styles.refuseBtn}>
                  <Ionicons name="close" size={16} color={Colors.error} />
                  <Text style={styles.refuseBtnText}>Refuser</Text>
                </Pressable>
                <Pressable style={styles.acceptBtn}>
                  <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.acceptBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.acceptBtnText}>Accepter</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mission en cours</Text>
          <View style={styles.activeMissionCard}>
            <LinearGradient colors={[Colors.primary + "15", Colors.primary + "05"]} style={styles.activeMissionGrad}>
              <View style={styles.activeMissionHeader}>
                <View style={[styles.missionStatusDot, { backgroundColor: Colors.warning }]} />
                <Text style={styles.activeMissionStatus}>En route</Text>
              </View>
              <Text style={styles.activeMissionTitle}>Réparation plomberie</Text>
              <Text style={styles.activeMissionClient}>Client : Mamadou Coulibaly</Text>
              <Text style={styles.activeMissionAddress}>Yopougon, Quartier Selmer, Bloc C</Text>
              <View style={styles.missionStatusRow}>
                {["Accepté", "En route", "Arrivé", "En cours", "Terminé"].map((s, i) => (
                  <View key={s} style={styles.missionStep}>
                    <View style={[styles.missionStepDot, i <= 1 && { backgroundColor: Colors.primary }]} />
                    <Text style={[styles.missionStepText, i <= 1 && { color: Colors.primary }]}>{s}</Text>
                  </View>
                ))}
              </View>
              <Pressable style={styles.mapsBtn}>
                <Ionicons name="navigate" size={16} color={Colors.primary} />
                <Text style={styles.mapsBtnText}>Ouvrir dans Google Maps</Text>
              </Pressable>
            </LinearGradient>
          </View>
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
  requestPrice: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.primary },
  requestActions: { flexDirection: "row", gap: 10 },
  refuseBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.error + "40", paddingVertical: 10 },
  refuseBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.error },
  acceptBtn: { flex: 1, borderRadius: 10, overflow: "hidden" },
  acceptBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 },
  acceptBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  activeMissionCard: { borderRadius: 16, overflow: "hidden" },
  activeMissionGrad: { padding: 16, gap: 8, borderWidth: 1.5, borderColor: Colors.primary + "30", borderRadius: 16 },
  activeMissionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  missionStatusDot: { width: 8, height: 8, borderRadius: 4 },
  activeMissionStatus: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.warning },
  activeMissionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  activeMissionClient: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  activeMissionAddress: { fontSize: 13, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  missionStatusRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  missionStep: { flex: 1, alignItems: "center", gap: 4 },
  missionStepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.light.border },
  missionStepText: { fontSize: 9, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textAlign: "center" },
  mapsBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4, backgroundColor: Colors.primary + "10", borderRadius: 10, padding: 10 },
  mapsBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.primary },
});
