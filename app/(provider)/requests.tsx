import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Platform, ActivityIndicator, Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";
import {
  ServiceOrder,
  getPendingOrdersForProvider,
  getAcceptedOrdersForProvider,
  getRefusedOrdersForProvider,
  updateOrder,
  formatRelativeTime,
  formatPaymentMode,
} from "@/lib/orders";

type FilterKey = "all" | "pending" | "accepted" | "refused";

const FILTERS: { label: string; value: FilterKey }[] = [
  { label: "Toutes", value: "all" },
  { label: "En attente", value: "pending" },
  { label: "Acceptées", value: "accepted" },
  { label: "Refusées", value: "refused" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: Colors.warning,
  accepted: Colors.success,
  refused: Colors.error,
  en_route: Colors.primary,
  in_progress: "#10B981",
  completed: "#6B7280",
  cancelled: Colors.error,
};

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  refused: "Refusée",
  en_route: "En route",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};

const MISSION_STEPS = ["accepted", "en_route", "in_progress", "completed"] as const;
const STEP_LABELS: Record<string, string> = {
  accepted: "Acceptée",
  en_route: "En route",
  in_progress: "En cours",
  completed: "Terminée",
};
const ACTIVE_MISSION_STATUSES = new Set(["accepted", "en_route", "in_progress", "completed"]);

async function openMapsNavigation(address: string, city: string) {
  const fullAddress = `${address}, ${city}, Côte d'Ivoire`;
  const encoded = encodeURIComponent(fullAddress);
  if (Platform.OS === "android") {
    const nativeUrl = `google.navigation:q=${encoded}&mode=d`;
    const canOpen = await Linking.canOpenURL(nativeUrl).catch(() => false);
    if (canOpen) { Linking.openURL(nativeUrl); return; }
  } else if (Platform.OS === "ios") {
    const nativeUrl = `comgooglemaps://?daddr=${encoded}&directionsmode=driving`;
    const canOpen = await Linking.canOpenURL(nativeUrl).catch(() => false);
    if (canOpen) { Linking.openURL(nativeUrl); return; }
  }
  Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encoded}`);
}

function getProviderCategoryIds(providerProfile: any): string[] {
  const ids = new Set<string>();
  if (providerProfile?.services) {
    providerProfile.services.forEach((s: any) => ids.add(s.categoryId));
  }
  if (providerProfile?.serviceCategory) ids.add(providerProfile.serviceCategory);
  return Array.from(ids);
}

export default function RequestsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile } = useAuth();

  const [pending, setPending] = useState<ServiceOrder[]>([]);
  const [accepted, setAccepted] = useState<ServiceOrder[]>([]);
  const [refused, setRefused] = useState<ServiceOrder[]>([]);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(() => {
    if (!user) return;
    setLoading(true);
    const categoryIds = getProviderCategoryIds(providerProfile);
    Promise.all([
      getPendingOrdersForProvider(user.id, categoryIds),
      getAcceptedOrdersForProvider(user.id),
      getRefusedOrdersForProvider(user.id),
    ]).then(([pend, acc, ref]) => {
      setPending(pend);
      setAccepted(acc);
      setRefused(ref);
      setLoading(false);
    });
  }, [user?.id, providerProfile]);

  useFocusEffect(loadData);

  const handleAccept = (order: ServiceOrder) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateOrder(order.id, {
      status: "accepted",
      providerId: user!.id,
      providerName: `${user!.firstName} ${user!.lastName}`,
    }).then(() => {
      loadData();
      setExpanded(null);
    });
  };

  const handleRefuse = (order: ServiceOrder) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    const refusedBy = [...(order.refusedBy ?? []), user!.id];
    updateOrder(order.id, { refusedBy }).then(() => {
      loadData();
      setExpanded(null);
    });
  };

  const getDisplayStatus = (order: ServiceOrder): string => {
    if (order.refusedBy?.includes(user?.id ?? "")) return "refused";
    return order.status;
  };

  const allOrders: ServiceOrder[] = (() => {
    const seen = new Set<string>();
    const result: ServiceOrder[] = [];
    [...pending, ...accepted, ...refused].forEach((o) => {
      if (!seen.has(o.id)) { seen.add(o.id); result.push(o); }
    });
    return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  })();

  const filtered: ServiceOrder[] =
    filter === "all" ? allOrders
    : filter === "pending" ? pending
    : filter === "accepted" ? accepted
    : refused;

  const pendingCount = pending.length;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Demandes</Text>
            {pendingCount > 0 && <Text style={styles.headerSub}>{pendingCount} demande(s) en attente</Text>}
          </View>
          {pendingCount > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{pendingCount}</Text>
            </View>
          )}
        </View>
      </LinearGradient>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable key={f.value} style={[styles.filterChip, filter === f.value && styles.filterChipActive]} onPress={() => setFilter(f.value)}>
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="notifications-off-outline" size={48} color={Colors.light.textTertiary} />
              <Text style={styles.emptyTitle}>Aucune demande</Text>
              <Text style={styles.emptyText}>
                {filter === "pending"
                  ? "Aucune nouvelle demande pour l'instant"
                  : filter === "accepted"
                  ? "Vous n'avez accepté aucune demande"
                  : filter === "refused"
                  ? "Vous n'avez refusé aucune demande"
                  : "Aucune demande pour l'instant"}
              </Text>
            </View>
          ) : (
            filtered.map((order) => {
              const displayStatus = getDisplayStatus(order);
              const statusColor = STATUS_COLORS[displayStatus] ?? Colors.primary;
              const statusLabel = STATUS_LABELS[displayStatus] ?? displayStatus;
              const clientInitial = order.clientName ? order.clientName[0].toUpperCase() : "?";
              const isPending = order.status === "pending" && !order.refusedBy?.includes(user?.id ?? "");

              return (
                <Pressable key={order.id} style={styles.requestCard} onPress={() => setExpanded(expanded === order.id ? null : order.id)}>
                  {isPending && (
                    <View style={styles.newBadge}>
                      <Ionicons name="flash" size={11} color="#fff" />
                      <Text style={styles.newBadgeText}>NOUVEAU</Text>
                    </View>
                  )}

                  <View style={styles.cardHeader}>
                    <View style={styles.clientAvatar}>
                      <Text style={styles.clientAvatarText}>{clientInitial}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.clientName}>{order.clientName}</Text>
                      <Text style={styles.cardService}>{order.categoryLabel} · {order.zone}</Text>
                      <Text style={styles.cardTime}>{formatRelativeTime(order.createdAt)}</Text>
                    </View>
                    <View style={styles.cardRight}>
                      <View style={[styles.statusPill, { backgroundColor: statusColor + "20" }]}>
                        <Text style={[styles.statusPillText, { color: statusColor }]}>{statusLabel}</Text>
                      </View>
                      {order.selectedProviderName && order.selectedProviderName === `${user?.firstName} ${user?.lastName}` && (
                        <View style={styles.chosenBadge}>
                          <Text style={styles.chosenBadgeText}>Choisi</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {expanded === order.id && (
                    <View style={styles.expandedContent}>
                      {/* Execution steps for active missions */}
                      {ACTIVE_MISSION_STATUSES.has(order.status) && (
                        <View style={styles.stepperWrap}>
                          {MISSION_STEPS.map((step, i) => {
                            const currentIdx = MISSION_STEPS.indexOf(order.status as typeof MISSION_STEPS[number]);
                            const done = i < currentIdx;
                            const current = i === currentIdx;
                            return (
                              <React.Fragment key={step}>
                                <View style={styles.stepItem}>
                                  <View style={[
                                    styles.stepDot,
                                    done && styles.stepDotDone,
                                    current && styles.stepDotCurrent,
                                  ]}>
                                    {done
                                      ? <Ionicons name="checkmark" size={11} color="#fff" />
                                      : <Text style={[styles.stepNum, current && { color: "#fff" }]}>{i + 1}</Text>
                                    }
                                  </View>
                                  <Text style={[
                                    styles.stepLabel,
                                    done && styles.stepLabelDone,
                                    current && styles.stepLabelCurrent,
                                    !done && !current && styles.stepLabelFuture,
                                  ]}>{STEP_LABELS[step]}</Text>
                                </View>
                                {i < MISSION_STEPS.length - 1 && (
                                  <View style={[styles.stepLine, done && styles.stepLineDone]} />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </View>
                      )}

                      {/* Clickable address → opens Maps navigation */}
                      <Pressable
                        style={({ pressed }) => [styles.infoRow, { alignItems: "flex-start" }, pressed && { opacity: 0.6 }]}
                        onPress={() => openMapsNavigation(order.address, order.zone)}
                      >
                        <Ionicons name="location-outline" size={16} color={Colors.primary} style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.infoText, styles.addressText]}>{order.address}</Text>
                          {!!(order as any).addressCommune && (
                            <Text style={{ fontSize: 12, color: Colors.primary, fontFamily: "Inter_600SemiBold", marginTop: 2 }}>{(order as any).addressCommune}</Text>
                          )}
                          {(order as any).addressDetails && (() => {
                            const d = (order as any).addressDetails;
                            const parts = [d.landmark, d.building, d.floor && `Étage ${d.floor}`, d.gate && `Portail ${d.gate}`].filter(Boolean);
                            return parts.length > 0 ? (
                              <Text style={{ fontSize: 12, color: "#4B5563", fontFamily: "Inter_400Regular", marginTop: 2 }} numberOfLines={2}>{parts.join(" · ")}</Text>
                            ) : null;
                          })()}
                        </View>
                        <Ionicons name="navigate-outline" size={14} color={Colors.primary} style={{ marginTop: 2 }} />
                      </Pressable>
                      {order.clientPhone && (
                        <View style={styles.infoRow}>
                          <Ionicons name="call-outline" size={16} color={Colors.primary} />
                          <Text style={styles.infoText}>{order.clientPhone}</Text>
                        </View>
                      )}
                      {(order.scheduledDate || order.scheduledTime) && (
                        <View style={styles.infoRow}>
                          <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
                          <Text style={styles.infoText}>{order.scheduledDate} {order.scheduledTime}</Text>
                        </View>
                      )}
                      <View style={styles.infoRow}>
                        <Ionicons name="card-outline" size={16} color={Colors.primary} />
                        <Text style={styles.infoText}>{formatPaymentMode(order.paymentMode)}</Text>
                      </View>
                      {!!order.description && (
                        <View style={styles.descBox}>
                          <Text style={styles.descLabel}>Description</Text>
                          <Text style={styles.descText}>{order.description}</Text>
                        </View>
                      )}

                      {isPending && (
                        <View style={styles.actionRow}>
                          <Pressable style={styles.refuseBtn} onPress={() => handleRefuse(order)}>
                            <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                            <Text style={styles.refuseBtnText}>Refuser</Text>
                          </Pressable>
                          <Pressable style={styles.acceptBtn} onPress={() => handleAccept(order)}>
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
                    <Ionicons name={expanded === order.id ? "chevron-up" : "chevron-down"} size={16} color={Colors.light.textTertiary} />
                  </View>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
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
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 16, gap: 12 },
  emptyState: { paddingVertical: 60, alignItems: "center", gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center" },
  requestCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: Colors.light.border, gap: 12 },
  newBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.primary, alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  newBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },
  chosenBadge: { backgroundColor: Colors.success + "20", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  chosenBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: Colors.success },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  clientAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  clientAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.primary },
  cardInfo: { flex: 1, gap: 3 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  cardService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardTime: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  cardRight: { alignItems: "flex-end", gap: 6 },
  statusPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  expandedContent: { gap: 10, paddingTop: 4, borderTopWidth: 1, borderTopColor: Colors.light.border },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", flex: 1 },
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
  addressText: { color: Colors.primary, textDecorationLine: "underline", fontFamily: "Inter_500Medium" },
  stepperWrap: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 8, paddingHorizontal: 4, backgroundColor: Colors.light.background, borderRadius: 10, padding: 12 },
  stepItem: { flex: 1, alignItems: "center", gap: 6 },
  stepDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  stepDotDone: { backgroundColor: Colors.success },
  stepDotCurrent: { backgroundColor: Colors.primary },
  stepNum: { fontSize: 10, fontFamily: "Inter_700Bold", color: Colors.light.textSecondary },
  stepLabel: { fontSize: 9, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textAlign: "center" },
  stepLabelDone: { color: Colors.success, fontFamily: "Inter_600SemiBold" },
  stepLabelCurrent: { color: Colors.primary, fontFamily: "Inter_700Bold" },
  stepLabelFuture: { color: Colors.light.textTertiary },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.light.border, marginBottom: 20 },
  stepLineDone: { backgroundColor: Colors.success },
});
