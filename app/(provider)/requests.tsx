import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type RequestStatus = "pending" | "accepted" | "refused";

interface ServiceRequest {
  id: string;
  client: string;
  service: string;
  zone: string;
  address: string;
  price: string;
  description: string;
  time: string;
  phone: string;
  urgent: boolean;
  status: RequestStatus;
}

const INITIAL_REQUESTS: ServiceRequest[] = [
  { id: "1", client: "Aïcha Kouamé", service: "Plomberie", zone: "Cocody", address: "Cocody Riviera 3, Villa 45", price: "15 000 FCFA", description: "Fuite d'eau sous l'évier de la cuisine. Besoin urgent.", time: "Il y a 5 min", phone: "+225 07 12 34 56", urgent: true, status: "pending" },
  { id: "2", client: "Jean-Paul N'Goran", service: "Plomberie", zone: "Plateau", address: "Plateau, Tour Nuvole, Apt 4B", price: "20 000 FCFA", description: "Remplacement d'un robinet et débouchage d'un WC.", time: "Il y a 12 min", phone: "+225 05 98 76 54", urgent: false, status: "pending" },
  { id: "3", client: "Fatou Diallo", service: "Plomberie", zone: "Marcory", address: "Marcory Zone 4, Rue 18", price: "10 000 FCFA", description: "Chauffe-eau qui ne fonctionne plus depuis hier.", time: "Il y a 1h", phone: "+225 07 44 22 11", urgent: false, status: "pending" },
  { id: "4", client: "Kofi Asante", service: "Plomberie", zone: "Yopougon", address: "Yopougon Selmer, Bloc 3", price: "25 000 FCFA", description: "Installation complète d'une nouvelle salle de bain.", time: "Il y a 2h", phone: "+225 01 23 45 67", urgent: false, status: "accepted" },
  { id: "5", client: "Marie Bamba", service: "Plomberie", zone: "Abobo", address: "Abobo Sogefia, Apt 12", price: "8 000 FCFA", description: "Petite fuite au niveau du compteur d'eau.", time: "Il y a 3h", phone: "+225 07 77 88 99", urgent: false, status: "refused" },
];

export default function RequestsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [requests, setRequests] = useState<ServiceRequest[]>(INITIAL_REQUESTS);
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = requests.filter((r) => filter === "all" || r.status === filter);
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  const handleAccept = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: "accepted" } : r));
    setExpanded(null);
  };

  const handleRefuse = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: "refused" } : r));
    setExpanded(null);
  };

  const FILTERS: { label: string; value: "all" | RequestStatus }[] = [
    { label: "Toutes", value: "all" },
    { label: "En attente", value: "pending" },
    { label: "Acceptées", value: "accepted" },
    { label: "Refusées", value: "refused" },
  ];

  const STATUS_COLORS: Record<RequestStatus, string> = {
    pending: Colors.warning,
    accepted: Colors.success,
    refused: Colors.error,
  };

  const STATUS_LABELS: Record<RequestStatus, string> = {
    pending: "En attente",
    accepted: "Acceptée",
    refused: "Refusée",
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Demandes</Text>
            {pendingCount > 0 && <Text style={styles.headerSub}>{pendingCount} demande(s) en attente</Text>}
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{pendingCount}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable key={f.value} style={[styles.filterChip, filter === f.value && styles.filterChipActive]} onPress={() => setFilter(f.value)}>
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyTitle}>Aucune demande</Text>
            <Text style={styles.emptyText}>Aucune demande pour ce filtre</Text>
          </View>
        ) : filtered.map((req) => (
          <Pressable key={req.id} style={styles.requestCard} onPress={() => setExpanded(expanded === req.id ? null : req.id)}>
            {req.urgent && req.status === "pending" && (
              <View style={styles.urgentBadge}>
                <Ionicons name="flash" size={11} color="#fff" />
                <Text style={styles.urgentText}>URGENT</Text>
              </View>
            )}

            <View style={styles.cardHeader}>
              <View style={styles.clientAvatar}>
                <Text style={styles.clientAvatarText}>{req.client[0]}</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.clientName}>{req.client}</Text>
                <Text style={styles.cardService}>{req.service} · {req.zone}</Text>
                <Text style={styles.cardTime}>{req.time}</Text>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.cardPrice}>{req.price}</Text>
                <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[req.status] + "20" }]}>
                  <Text style={[styles.statusPillText, { color: STATUS_COLORS[req.status] }]}>{STATUS_LABELS[req.status]}</Text>
                </View>
              </View>
            </View>

            {expanded === req.id && (
              <View style={styles.expandedContent}>
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={16} color={Colors.primary} />
                  <Text style={styles.infoText}>{req.address}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={16} color={Colors.primary} />
                  <Text style={styles.infoText}>{req.phone}</Text>
                </View>
                <View style={styles.descBox}>
                  <Text style={styles.descLabel}>Description</Text>
                  <Text style={styles.descText}>{req.description}</Text>
                </View>

                {req.status === "pending" && (
                  <View style={styles.actionRow}>
                    <Pressable style={styles.refuseBtn} onPress={() => handleRefuse(req.id)}>
                      <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                      <Text style={styles.refuseBtnText}>Refuser</Text>
                    </Pressable>
                    <Pressable style={styles.acceptBtn} onPress={() => handleAccept(req.id)}>
                      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.acceptBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                        <Text style={styles.acceptBtnText}>Accepter</Text>
                      </LinearGradient>
                    </Pressable>
                  </View>
                )}
              </View>
            )}

            <View style={styles.expandIcon}>
              <Ionicons name={expanded === req.id ? "chevron-up" : "chevron-down"} size={16} color={Colors.light.textTertiary} />
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2 },
  headerBadge: { width: 36, height: 36, borderRadius: 12, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  headerBadgeText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  filterRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.light.border },
  filterChipActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  filterTextActive: { color: "#fff", fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, gap: 12 },
  emptyState: { paddingVertical: 60, alignItems: "center", gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  requestCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: Colors.light.border, gap: 12 },
  urgentBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.error, alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  urgentText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  clientAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  clientAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.primary },
  cardInfo: { flex: 1, gap: 3 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  cardService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardTime: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  cardRight: { alignItems: "flex-end", gap: 6 },
  cardPrice: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.primary },
  statusPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  expandedContent: { gap: 10, paddingTop: 4, borderTopWidth: 1, borderTopColor: Colors.light.border },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular" },
  descBox: { backgroundColor: Colors.light.background, borderRadius: 10, padding: 12, gap: 4 },
  descLabel: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase" },
  descText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", lineHeight: 20 },
  actionRow: { flexDirection: "row", gap: 10 },
  refuseBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.error + "40", paddingVertical: 10 },
  refuseBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.error },
  acceptBtn: { flex: 1, borderRadius: 10, overflow: "hidden" },
  acceptBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10 },
  acceptBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  expandIcon: { alignItems: "center" },
});
