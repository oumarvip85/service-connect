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
import { ServiceOrder, getMissionsForProvider, updateOrder, formatRelativeTime } from "@/lib/orders";

type MissionStatus = "accepted" | "en_route" | "in_progress" | "completed" | "cancelled";
type StepStatus = "accepted" | "en_route" | "in_progress" | "completed";

const STEPS: StepStatus[] = ["accepted", "en_route", "in_progress", "completed"];

const STATUS_CONFIG: Record<MissionStatus, { label: string; icon: string; color: string }> = {
  accepted: { label: "Acceptée", icon: "checkmark-circle", color: Colors.info },
  en_route: { label: "En route", icon: "car", color: Colors.warning },
  in_progress: { label: "En cours", icon: "construct", color: Colors.primary },
  completed: { label: "Terminée", icon: "checkmark-done-circle", color: Colors.success },
  cancelled: { label: "Annulée", icon: "close-circle", color: Colors.error },
};

const ADVANCE_BUTTON: Partial<Record<StepStatus, { label: string; icon: string }>> = {
  accepted: { label: "Je suis en route", icon: "car-outline" },
  en_route: { label: "Commencer la prestation", icon: "construct-outline" },
  in_progress: { label: "Terminer la prestation", icon: "checkmark-done-circle-outline" },
};

const ACTIVE_STATUSES = ["accepted", "en_route", "in_progress"];

export default function MissionsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user } = useAuth();

  const [missions, setMissions] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"active" | "completed" | "cancelled">("active");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState<string | null>(null);

  const loadMissions = useCallback(() => {
    if (!user) return;
    setLoading(true);
    getMissionsForProvider(user.id).then((data) => {
      setMissions(data);
      setLoading(false);
    });
  }, [user?.id]);

  useFocusEffect(loadMissions);

  const active = missions.filter((m) => ACTIVE_STATUSES.includes(m.status));
  const completed = missions.filter((m) => m.status === "completed");
  const cancelled = missions.filter((m) => m.status === "cancelled");
  const display = filter === "active" ? active : filter === "completed" ? completed : cancelled;

  const FILTERS = [
    { label: `En cours (${active.length})`, value: "active" as const },
    { label: `Terminées (${completed.length})`, value: "completed" as const },
    { label: `Annulées (${cancelled.length})`, value: "cancelled" as const },
  ];

  const advanceStatus = (mission: ServiceOrder) => {
    const idx = STEPS.indexOf(mission.status as StepStatus);
    if (idx < 0 || idx >= STEPS.length - 1) return;
    const nextStatus = STEPS[idx + 1];
    setAdvancing(mission.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateOrder(mission.id, { status: nextStatus }).then(() => {
      loadMissions();
      setAdvancing(null);
      if (nextStatus === "completed") {
        setFilter("completed");
        setSelectedId(null);
      }
    });
  };

  const callClient = (phone?: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.replace(/\s/g, "")}`);
  };

  const openMapsNavigation = async (address: string, city: string) => {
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
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={styles.headerTitle}>Mes Missions</Text>
        <Text style={styles.headerSub}>{active.length} mission(s) active(s) · {missions.length} au total</Text>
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
          {display.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={48} color={Colors.light.textTertiary} />
              <Text style={styles.emptyTitle}>Aucune mission</Text>
              <Text style={styles.emptyText}>
                {filter === "active" ? "Acceptez des demandes pour voir vos missions ici" : "Pas de missions dans ce filtre"}
              </Text>
            </View>
          ) : display.map((mission) => {
            const status = mission.status as MissionStatus;
            const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.accepted;
            const isExpanded = selectedId === mission.id;
            const stepIdx = STEPS.indexOf(status);
            const advBtn = ADVANCE_BUTTON[status as StepStatus];
            const isAdvancing = advancing === mission.id;

            return (
              <Pressable
                key={mission.id}
                style={[styles.missionCard, isExpanded && styles.missionCardExpanded]}
                onPress={() => setSelectedId(isExpanded ? null : mission.id)}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.statusIcon, { backgroundColor: cfg.color + "20" }]}>
                    <Ionicons name={cfg.icon as any} size={22} color={cfg.color} />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.clientName}>{mission.clientName}</Text>
                    <Text style={styles.cardService}>{mission.categoryLabel} · {mission.zone}</Text>
                    <Text style={styles.cardDate}>{formatRelativeTime(mission.createdAt)}</Text>
                  </View>
                  <View style={styles.cardRight}>
                    <View style={[styles.statusPill, { backgroundColor: cfg.color + "20" }]}>
                      <Text style={[styles.statusPillText, { color: cfg.color }]}>{cfg.label}</Text>
                    </View>
                  </View>
                </View>

                {isExpanded && (
                  <View style={styles.expandedSection}>
                    <Pressable
                      style={({ pressed }) => [styles.infoRow, styles.addressRow, pressed && { opacity: 0.6 }]}
                      onPress={() => openMapsNavigation(mission.address, mission.zone)}
                    >
                      <Ionicons name="location-outline" size={16} color={Colors.primary} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.infoText, styles.addressText]}>{mission.address}</Text>
                        {!!(mission as any).addressCommune && (
                          <Text style={styles.addressCommune}>{(mission as any).addressCommune}</Text>
                        )}
                        {(mission as any).addressDetails && (() => {
                          const d = (mission as any).addressDetails;
                          const parts = [d.landmark, d.building, d.floor && `Étage ${d.floor}`, d.gate && `Portail ${d.gate}`, d.apartment && `Appt ${d.apartment}`].filter(Boolean);
                          return parts.length > 0 ? (
                            <Text style={styles.addressDetailsText} numberOfLines={2}>{parts.join(" · ")}</Text>
                          ) : null;
                        })()}
                        {(mission as any).addressDetails?.note ? (
                          <Text style={styles.addressNoteText} numberOfLines={2}>Note : {(mission as any).addressDetails.note}</Text>
                        ) : null}
                      </View>
                      <Ionicons name="navigate-outline" size={14} color={Colors.primary} />
                    </Pressable>
                    {mission.clientPhone && (
                      <View style={styles.infoRow}>
                        <Ionicons name="call-outline" size={16} color={Colors.primary} />
                        <Text style={styles.infoText}>{mission.clientPhone}</Text>
                      </View>
                    )}
                    {(mission.scheduledDate || mission.scheduledTime) && (
                      <View style={styles.infoRow}>
                        <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
                        <Text style={styles.infoText}>{mission.scheduledDate} {mission.scheduledTime}</Text>
                      </View>
                    )}
                    {mission.description ? (
                      <View style={styles.descBox}>
                        <Text style={styles.descLabel}>Description</Text>
                        <Text style={styles.descText}>{mission.description}</Text>
                      </View>
                    ) : null}

                    {filter === "active" && (
                      <>
                        <View style={styles.stepperWrap}>
                          {STEPS.map((step, i) => {
                            const done = i < stepIdx;
                            const current = i === stepIdx;
                            const future = i > stepIdx;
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
                                    future && styles.stepLabelFuture,
                                  ]}>{STATUS_CONFIG[step].label}</Text>
                                </View>
                                {i < STEPS.length - 1 && (
                                  <View style={[styles.stepLine, done && styles.stepLineDone]} />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </View>

                        <View style={styles.actionRow}>
                          {mission.clientPhone ? (
                            <Pressable style={styles.callBtn} onPress={() => callClient(mission.clientPhone)}>
                              <Ionicons name="call-outline" size={18} color={Colors.primary} />
                              <Text style={styles.callBtnText}>Appeler</Text>
                            </Pressable>
                          ) : null}
                          {advBtn ? (
                            <Pressable
                              style={[styles.advanceBtn, isAdvancing && styles.advanceBtnLoading]}
                              onPress={() => advanceStatus(mission)}
                              disabled={isAdvancing}
                            >
                              <LinearGradient
                                colors={status === "in_progress" ? [Colors.success, "#059669"] : [Colors.primary, Colors.primaryDark]}
                                style={styles.advanceBtnGrad}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                              >
                                {isAdvancing
                                  ? <ActivityIndicator size="small" color="#fff" />
                                  : <Ionicons name={advBtn.icon as any} size={18} color="#fff" />
                                }
                                <Text style={styles.advanceBtnText}>{advBtn.label}</Text>
                              </LinearGradient>
                            </Pressable>
                          ) : null}
                        </View>
                      </>
                    )}

                    {status === "completed" && (
                      <View style={styles.completedBanner}>
                        <Ionicons name="checkmark-done-circle" size={20} color={Colors.success} />
                        <Text style={styles.completedText}>Prestation terminée avec succès</Text>
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.expandIcon}>
                  <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={16} color={Colors.light.textTertiary} />
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  filterRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filterChip: { flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.light.border },
  filterChipActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  filterTextActive: { color: "#fff", fontFamily: "Inter_700Bold" },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 16, gap: 12 },
  emptyState: { paddingVertical: 60, alignItems: "center", gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center" },
  missionCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: Colors.light.border, gap: 12 },
  missionCardExpanded: { borderColor: Colors.primary + "40" },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  statusIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1, gap: 3 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  cardService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardDate: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  cardRight: { alignItems: "flex-end", gap: 6 },
  statusPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  expandedSection: { gap: 12, borderTopWidth: 1, borderTopColor: Colors.light.border, paddingTop: 12 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", flex: 1 },
  addressRow: { paddingVertical: 2, alignItems: "flex-start" },
  addressText: { color: Colors.primary, textDecorationLine: "underline", fontFamily: "Inter_500Medium" },
  addressCommune: { fontSize: 12, color: Colors.primary, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  addressDetailsText: { fontSize: 12, color: "#4B5563", fontFamily: "Inter_400Regular", marginTop: 2 },
  addressNoteText: { fontSize: 12, color: "#6B7280", fontFamily: "Inter_400Regular", marginTop: 2, fontStyle: "italic" },
  descBox: { backgroundColor: Colors.light.background, borderRadius: 10, padding: 12, gap: 4 },
  descLabel: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_600SemiBold", textTransform: "uppercase" },
  descText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", lineHeight: 20 },
  stepperWrap: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 8, paddingHorizontal: 4 },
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
  stepLineDone: { backgroundColor: Colors.primary },
  actionRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  callBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.primary + "40", paddingVertical: 10, paddingHorizontal: 16 },
  callBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  advanceBtn: { flex: 1, borderRadius: 10, overflow: "hidden", minWidth: 160 },
  advanceBtnLoading: { opacity: 0.7 },
  advanceBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, paddingHorizontal: 12 },
  advanceBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  completedBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.success + "15", borderRadius: 10, padding: 12 },
  completedText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.success },
  expandIcon: { alignItems: "center" },
});
