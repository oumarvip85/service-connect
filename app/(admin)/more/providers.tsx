import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList, Pressable, Modal,
  Platform, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { getApiUrl } from "@/lib/query-client";

type ValidationStatus = "en_attente" | "valide" | "refuse" | "suspendu";

interface DisplayProvider {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  zone: string;
  validationStatus: ValidationStatus;
  joined: string;
  rating: number;
  completedJobs: number;
}

const STATUS_CONFIG: Record<ValidationStatus, { label: string; color: string; icon: string }> = {
  en_attente: { label: "En attente", color: Colors.accent, icon: "time-outline" },
  valide: { label: "Validé", color: Colors.success, icon: "shield-checkmark-outline" },
  refuse: { label: "Refusé", color: Colors.error, icon: "close-circle-outline" },
  suspendu: { label: "Suspendu", color: Colors.warning, icon: "pause-circle-outline" },
};

const FILTERS = ["Tous", "En attente", "Validés", "Refusés", "Suspendus"];

async function apiFetch(path: string, method = "GET", body?: unknown) {
  const url = new URL(path, getApiUrl()).toString();
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

export default function ProvidersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [providers, setProviders] = useState<DisplayProvider[]>([]);
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<DisplayProvider | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadProviders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch("/api/providers");
      const raw: any[] = data.providers ?? [];
      const mapped: DisplayProvider[] = raw.map((p) => {
        const profile = p.profile ?? {};
        const services: any[] = profile.services ?? [];
        const serviceLabel =
          services.length > 0
            ? services.map((s: any) => s.serviceName).join(", ")
            : profile.serviceType ?? "Service non défini";
        return {
          id: p.id,
          name: `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim() || p.username,
          phone: p.phone || "-",
          email: p.email || "-",
          service: serviceLabel,
          zone: profile.serviceLocation ?? p.city ?? "-",
          validationStatus: (profile.validationStatus ?? "en_attente") as ValidationStatus,
          joined: p.createdAt
            ? new Date(p.createdAt).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })
            : "-",
          rating: profile.rating ?? 0,
          completedJobs: profile.totalMissions ?? 0,
        };
      });
      setProviders(mapped);
    } catch {
      setProviders([]);
    }
    setIsLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadProviders(); }, [loadProviders]));

  const updateStatus = useCallback(async (id: string, status: ValidationStatus) => {
    try {
      await apiFetch(`/api/provider-profile/${id}`, "PATCH", { validationStatus: status });
      setProviders((prev) => prev.map((p) => p.id === id ? { ...p, validationStatus: status } : p));
      setSelected((prev) => prev?.id === id ? { ...prev, validationStatus: status } : prev);
      setModalVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  }, []);

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setConfirmDelete(true);
  };

  const executeDelete = async () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      await apiFetch(`/api/admin/users/${selected.id}`, "DELETE");
      setProviders((prev) => prev.filter((p) => p.id !== selected.id));
      setModalVisible(false);
      setSelected(null);
      setConfirmDelete(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  };

  const filtered = providers.filter((p) => {
    return (
      filter === "Tous" ||
      (filter === "En attente" && p.validationStatus === "en_attente") ||
      (filter === "Validés" && p.validationStatus === "valide") ||
      (filter === "Refusés" && p.validationStatus === "refuse") ||
      (filter === "Suspendus" && p.validationStatus === "suspendu")
    );
  });

  const pendingCount = providers.filter((p) => p.validationStatus === "en_attente").length;

  const renderProvider = ({ item }: { item: DisplayProvider }) => {
    const sc = STATUS_CONFIG[item.validationStatus];
    const initials = item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "??";
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => {
          setSelected(item);
          setModalVisible(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
      >
        <View style={styles.cardAvatar}>
          <Text style={styles.cardAvatarText}>{initials}</Text>
        </View>
        <View style={styles.cardInfo}>
          <View style={styles.cardNameRow}>
            <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.badge, { backgroundColor: sc.color + "18" }]}>
              <Text style={[styles.badgeText, { color: sc.color }]}>{sc.label}</Text>
            </View>
          </View>
          <Text style={styles.cardService} numberOfLines={2}>{item.service}</Text>
          <View style={styles.cardMeta}>
            <Ionicons name="location-outline" size={12} color={Colors.light.textTertiary} />
            <Text style={styles.cardZone}>{item.zone}</Text>
            {item.completedJobs > 0 && (
              <>
                <Text style={styles.dot}>·</Text>
                <Ionicons name="star" size={12} color={Colors.accent} />
                <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
                <Text style={styles.dot}>·</Text>
                <Text style={styles.jobs}>{item.completedJobs} missions</Text>
              </>
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Prestataires</Text>
        <Text style={styles.headerSub}>
          {providers.length} prestataire{providers.length !== 1 ? "s" : ""}
          {pendingCount > 0 ? ` · ${pendingCount} en attente` : ""}
        </Text>
      </View>

      <View style={styles.filterRow}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(i) => i}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.chip, filter === item && styles.chipActive]}
              onPress={() => setFilter(item)}
            >
              <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          )}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          renderItem={renderProvider}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="construct-outline" size={48} color={Colors.light.textTertiary} />
              <Text style={styles.emptyText}>Aucun prestataire</Text>
            </View>
          }
        />
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType={Platform.OS === "web" ? "none" : "slide"}
        onRequestClose={() => { setModalVisible(false); setConfirmDelete(false); }}
      >
        <Pressable style={styles.overlay} onPress={() => { setModalVisible(false); setConfirmDelete(false); }}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                {confirmDelete ? (
                  <>
                    <View style={styles.dangerHeader}>
                      <Ionicons name="warning-outline" size={32} color={Colors.error} />
                      <Text style={styles.dangerTitle}>Supprimer le prestataire ?</Text>
                      <Text style={styles.dangerMsg}>
                        Le compte de {selected.name} et son profil seront supprimés définitivement. Cette action est irréversible.
                      </Text>
                    </View>
                    <View style={styles.dangerActions}>
                      <Pressable
                        style={[styles.actionBtn, { backgroundColor: Colors.light.border, flex: 1 }]}
                        onPress={() => setConfirmDelete(false)}
                      >
                        <Text style={[styles.actionText, { color: Colors.light.textSecondary }]}>Annuler</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.actionBtn, { backgroundColor: Colors.error, flex: 1 }]}
                        onPress={executeDelete}
                      >
                        <Ionicons name="trash-outline" size={18} color="#fff" />
                        <Text style={[styles.actionText, { color: "#fff" }]}>Confirmer</Text>
                      </Pressable>
                    </View>
                  </>
                ) : (() => {
                  const sc = STATUS_CONFIG[selected.validationStatus];
                  return (
                    <>
                      <View style={styles.sheetHeader}>
                        <View style={styles.sheetAvatar}>
                          <Text style={styles.sheetAvatarText}>
                            {selected.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "??"}
                          </Text>
                        </View>
                        <View style={styles.sheetInfo}>
                          <Text style={styles.sheetName}>{selected.name}</Text>
                          <Text style={styles.sheetService} numberOfLines={2}>{selected.service}</Text>
                          <Text style={styles.sheetPhone}>{selected.phone}</Text>
                          <Text style={styles.sheetEmail}>{selected.email}</Text>
                        </View>
                      </View>

                      <View style={styles.detailGrid}>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Zone</Text>
                          <Text style={styles.detailValue}>{selected.zone}</Text>
                        </View>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Inscription</Text>
                          <Text style={styles.detailValue}>{selected.joined}</Text>
                        </View>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Statut validation</Text>
                          <Text style={[styles.detailValue, { color: sc.color }]}>{sc.label}</Text>
                        </View>
                        {selected.completedJobs > 0 && (
                          <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Missions terminées</Text>
                            <Text style={styles.detailValue}>
                              {selected.completedJobs} · Note {selected.rating.toFixed(1)}/5
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.sheetActions}>
                        {selected.validationStatus === "en_attente" && (
                          <>
                            <Pressable
                              style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]}
                              onPress={() => updateStatus(selected.id, "valide")}
                            >
                              <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                              <Text style={[styles.actionText, { color: Colors.success }]}>Valider</Text>
                            </Pressable>
                            <Pressable
                              style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]}
                              onPress={() => updateStatus(selected.id, "refuse")}
                            >
                              <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                              <Text style={[styles.actionText, { color: Colors.error }]}>Refuser</Text>
                            </Pressable>
                          </>
                        )}
                        {selected.validationStatus === "valide" && (
                          <Pressable
                            style={[styles.actionBtn, { backgroundColor: Colors.warning + "18", flex: 1 }]}
                            onPress={() => updateStatus(selected.id, "suspendu")}
                          >
                            <Ionicons name="pause-circle-outline" size={18} color={Colors.warning} />
                            <Text style={[styles.actionText, { color: Colors.warning }]}>Suspendre</Text>
                          </Pressable>
                        )}
                        {(selected.validationStatus === "suspendu" || selected.validationStatus === "refuse") && (
                          <Pressable
                            style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]}
                            onPress={() => updateStatus(selected.id, "valide")}
                          >
                            <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                            <Text style={[styles.actionText, { color: Colors.success }]}>Réactiver</Text>
                          </Pressable>
                        )}
                      </View>

                      <Pressable style={styles.deleteBtn} onPress={handleDelete}>
                        <Ionicons name="trash-outline" size={18} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer définitivement</Text>
                      </Pressable>
                    </>
                  );
                })()}
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  backBtn: { marginBottom: 10 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  filterRow: { paddingVertical: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  chipTextActive: { color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, alignItems: "center", borderWidth: 1, borderColor: Colors.light.border },
  cardAvatar: { width: 50, height: 50, borderRadius: 16, backgroundColor: Colors.primary + "18", alignItems: "center", justifyContent: "center" },
  cardAvatarText: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.primary },
  cardInfo: { flex: 1, gap: 3 },
  cardNameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  cardName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  cardService: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardZone: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  dot: { color: Colors.light.textTertiary, fontSize: 12 },
  rating: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.accent },
  jobs: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetHeader: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  sheetAvatar: { width: 56, height: 56, borderRadius: 18, backgroundColor: Colors.primary + "18", alignItems: "center", justifyContent: "center" },
  sheetAvatarText: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.primary },
  sheetInfo: { flex: 1, gap: 3 },
  sheetName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetService: { fontSize: 13, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  sheetPhone: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  sheetEmail: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  detailGrid: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  detailLabel: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_600SemiBold", textAlign: "right", flex: 1, marginLeft: 16 },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  deleteBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 14, borderRadius: 12, backgroundColor: Colors.error + "12", borderWidth: 1.5, borderColor: Colors.error + "30" },
  dangerHeader: { alignItems: "center", gap: 10, paddingVertical: 8 },
  dangerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text, textAlign: "center" },
  dangerMsg: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, textAlign: "center", lineHeight: 20 },
  dangerActions: { flexDirection: "row", gap: 10 },
});
