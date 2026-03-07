import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";

type MissionStatus = "accepted" | "on_route" | "arrived" | "in_progress" | "completed" | "cancelled";

interface Mission {
  id: string;
  client: string;
  service: string;
  zone: string;
  address: string;
  price: string;
  date: string;
  status: MissionStatus;
  phone: string;
}

const MISSIONS: Mission[] = [
  { id: "m1", client: "Kofi Asante", service: "Plomberie", zone: "Yopougon", address: "Yopougon Selmer, Bloc 3", price: "25 000 FCFA", date: "Aujourd'hui 14:30", status: "on_route", phone: "+225 01 23 45 67" },
  { id: "m2", client: "Aminata Touré", service: "Plomberie", zone: "Cocody", address: "Cocody 2 Plateaux, Vallons", price: "18 000 FCFA", date: "Aujourd'hui 10:00", status: "completed", phone: "+225 05 55 66 77" },
  { id: "m3", client: "Patrice Gnaly", service: "Plomberie", zone: "Plateau", address: "Plateau, Immeuble Alpha", price: "30 000 FCFA", date: "Hier 16:00", status: "completed", phone: "+225 07 88 99 00" },
  { id: "m4", client: "Rosine Akré", service: "Plomberie", zone: "Adjamé", address: "Adjamé 220 Logements", price: "12 000 FCFA", date: "Hier 09:30", status: "cancelled", phone: "+225 01 44 55 66" },
  { id: "m5", client: "Alassane Bah", service: "Plomberie", zone: "Treichville", address: "Treichville, Rue 10", price: "22 000 FCFA", date: "06/03/2025", status: "completed", phone: "+225 07 22 33 44" },
];

const STATUS_CONFIG: Record<MissionStatus, { label: string; color: string; icon: string }> = {
  accepted: { label: "Acceptée", color: Colors.info, icon: "checkmark-circle" },
  on_route: { label: "En route", color: Colors.warning, icon: "car" },
  arrived: { label: "Arrivé", color: Colors.primary, icon: "location" },
  in_progress: { label: "En cours", color: Colors.primary, icon: "construct" },
  completed: { label: "Terminée", color: Colors.success, icon: "checkmark-done-circle" },
  cancelled: { label: "Annulée", color: Colors.error, icon: "close-circle" },
};

const MISSION_STEPS: MissionStatus[] = ["accepted", "on_route", "arrived", "in_progress", "completed"];

export default function MissionsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [missions, setMissions] = useState<Mission[]>(MISSIONS);
  const [filter, setFilter] = useState<"active" | "completed" | "cancelled">("active");
  const [selectedMission, setSelectedMission] = useState<string | null>("m1");

  const active = missions.filter((m) => !["completed", "cancelled"].includes(m.status));
  const completed = missions.filter((m) => m.status === "completed");
  const cancelled = missions.filter((m) => m.status === "cancelled");

  const display = filter === "active" ? active : filter === "completed" ? completed : cancelled;

  const advanceStatus = (missionId: string) => {
    setMissions((prev) => prev.map((m) => {
      if (m.id !== missionId) return m;
      const idx = MISSION_STEPS.indexOf(m.status as any);
      if (idx < 0 || idx >= MISSION_STEPS.length - 1) return m;
      return { ...m, status: MISSION_STEPS[idx + 1] };
    }));
  };

  const FILTERS = [
    { label: `En cours (${active.length})`, value: "active" as const },
    { label: `Terminées (${completed.length})`, value: "completed" as const },
    { label: `Annulées (${cancelled.length})`, value: "cancelled" as const },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={styles.headerTitle}>Mes Missions</Text>
        <Text style={styles.headerSub}>{missions.length} missions au total</Text>
      </LinearGradient>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable key={f.value} style={[styles.filterChip, filter === f.value && styles.filterChipActive]} onPress={() => setFilter(f.value)}>
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        {display.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyTitle}>Aucune mission</Text>
            <Text style={styles.emptyText}>Pas de missions pour ce filtre</Text>
          </View>
        ) : display.map((mission) => {
          const cfg = STATUS_CONFIG[mission.status];
          const isExpanded = selectedMission === mission.id;
          const stepIdx = MISSION_STEPS.indexOf(mission.status as any);
          const canAdvance = stepIdx >= 0 && stepIdx < MISSION_STEPS.length - 1;

          return (
            <Pressable key={mission.id} style={[styles.missionCard, isExpanded && styles.missionCardExpanded]} onPress={() => setSelectedMission(isExpanded ? null : mission.id)}>
              <View style={styles.cardTop}>
                <View style={[styles.statusIcon, { backgroundColor: cfg.color + "20" }]}>
                  <Ionicons name={cfg.icon as any} size={22} color={cfg.color} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.clientName}>{mission.client}</Text>
                  <Text style={styles.cardService}>{mission.service} · {mission.zone}</Text>
                  <Text style={styles.cardDate}>{mission.date}</Text>
                </View>
                <View style={styles.cardRight}>
                  <Text style={styles.cardPrice}>{mission.price}</Text>
                  <View style={[styles.statusPill, { backgroundColor: cfg.color + "20" }]}>
                    <Text style={[styles.statusPillText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>
              </View>

              {isExpanded && (
                <View style={styles.expandedSection}>
                  <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={16} color={Colors.primary} />
                    <Text style={styles.infoText}>{mission.address}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="call-outline" size={16} color={Colors.primary} />
                    <Text style={styles.infoText}>{mission.phone}</Text>
                  </View>

                  {filter === "active" && (
                    <>
                      <View style={styles.stepperRow}>
                        {MISSION_STEPS.map((step, i) => {
                          const done = i <= stepIdx;
                          return (
                            <React.Fragment key={step}>
                              <View style={styles.stepItem}>
                                <View style={[styles.stepDot, done && { backgroundColor: Colors.primary }]}>
                                  {done && <Ionicons name="checkmark" size={10} color="#fff" />}
                                </View>
                                <Text style={[styles.stepLabel, done && { color: Colors.primary }]}>{STATUS_CONFIG[step].label}</Text>
                              </View>
                              {i < MISSION_STEPS.length - 1 && (
                                <View style={[styles.stepLine, i < stepIdx && { backgroundColor: Colors.primary }]} />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </View>

                      <View style={styles.missionActions}>
                        <Pressable style={styles.callBtn}>
                          <Ionicons name="call-outline" size={18} color={Colors.primary} />
                          <Text style={styles.callBtnText}>Appeler</Text>
                        </Pressable>
                        <Pressable style={styles.mapsBtn}>
                          <Ionicons name="navigate-outline" size={18} color={Colors.info} />
                          <Text style={styles.mapsBtnText}>Navigation</Text>
                        </Pressable>
                        {canAdvance && (
                          <Pressable style={styles.advanceBtn} onPress={() => advanceStatus(mission.id)}>
                            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.advanceBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                              <Text style={styles.advanceBtnText}>{STATUS_CONFIG[MISSION_STEPS[stepIdx + 1]].label} →</Text>
                            </LinearGradient>
                          </Pressable>
                        )}
                      </View>
                    </>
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
  content: { paddingHorizontal: 16, gap: 12 },
  emptyState: { paddingVertical: 60, alignItems: "center", gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  emptyText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  missionCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: Colors.light.border, gap: 12 },
  missionCardExpanded: { borderColor: Colors.primary + "40" },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  statusIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1, gap: 3 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  cardService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardDate: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  cardRight: { alignItems: "flex-end", gap: 6 },
  cardPrice: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.primary },
  statusPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  expandedSection: { gap: 12, borderTopWidth: 1, borderTopColor: Colors.light.border, paddingTop: 12 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular" },
  stepperRow: { flexDirection: "row", alignItems: "center" },
  stepItem: { flex: 1, alignItems: "center", gap: 4 },
  stepDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  stepLabel: { fontSize: 9, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textAlign: "center" },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.light.border, marginBottom: 16 },
  missionActions: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  callBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.primary + "40", paddingVertical: 10 },
  callBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  mapsBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.info + "40", paddingVertical: 10 },
  mapsBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.info },
  advanceBtn: { width: "100%", borderRadius: 10, overflow: "hidden" },
  advanceBtnGrad: { paddingVertical: 12, alignItems: "center" },
  advanceBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  expandIcon: { alignItems: "center" },
});
