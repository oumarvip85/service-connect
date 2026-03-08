import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList, Pressable, Modal,
  Platform, Alert, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { AuthUser, ProviderProfile } from "@/contexts/AuthContext";

type ValidationStatus = 'en_attente' | 'valide' | 'refuse' | 'suspendu';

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
  isReal: boolean;
}

const DEMO_PROVIDERS: DisplayProvider[] = [
  { id: "demo_p1", name: "Kouamé Assi", phone: "+225 07 11 22 33", email: "kouame@demo.ci", service: "Plomberie", zone: "Cocody, Abidjan", validationStatus: "en_attente", joined: "06 Mar 2025", rating: 0, completedJobs: 0, isReal: false },
  { id: "demo_p2", name: "Ibrahim Sanogo", phone: "+225 01 44 55 66", email: "ibrahim@demo.ci", service: "Électricité", zone: "Plateau, Abidjan", validationStatus: "valide", joined: "Oct 2024", rating: 4.8, completedJobs: 45, isReal: false },
  { id: "demo_p3", name: "Moussa Bakayoko", phone: "+225 05 77 88 99", email: "moussa@demo.ci", service: "Nettoyage", zone: "Yopougon, Abidjan", validationStatus: "valide", joined: "Nov 2024", rating: 4.5, completedJobs: 67, isReal: false },
  { id: "demo_p4", name: "Dramane Coulibaly", phone: "+225 07 22 33 44", email: "dramane@demo.ci", service: "Ménage", zone: "Adjamé, Abidjan", validationStatus: "en_attente", joined: "07 Mar 2025", rating: 0, completedJobs: 0, isReal: false },
  { id: "demo_p5", name: "Rokia Traoré", phone: "+225 07 66 77 88", email: "rokia@demo.ci", service: "Jardinage", zone: "Port-Bouët, Abidjan", validationStatus: "suspendu", joined: "Jan 2025", rating: 3.2, completedJobs: 12, isReal: false },
];

const STATUS_CONFIG: Record<ValidationStatus, { label: string; color: string; icon: string }> = {
  en_attente: { label: "En attente", color: Colors.accent, icon: "time-outline" },
  valide: { label: "Validé", color: Colors.success, icon: "shield-checkmark-outline" },
  refuse: { label: "Refusé", color: Colors.error, icon: "close-circle-outline" },
  suspendu: { label: "Suspendu", color: Colors.warning, icon: "pause-circle-outline" },
};

const FILTERS = ["Tous", "En attente", "Validés", "Refusés", "Suspendus"];

const USERS_KEY = "@alloservice_users";
const PROVIDER_PROFILE_KEY = "@alloservice_provider_";

export default function ProvidersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [providers, setProviders] = useState<DisplayProvider[]>(DEMO_PROVIDERS);
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<DisplayProvider | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadProviders = useCallback(async () => {
    setIsLoading(true);
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<AuthUser & { password?: string }> = raw ? JSON.parse(raw) : [];
      const providerUsers = users.filter((u) => u.role === "provider");

      const realProviders: DisplayProvider[] = await Promise.all(
        providerUsers.map(async (u) => {
          let profile: ProviderProfile | null = null;
          try {
            const pp = await AsyncStorage.getItem(PROVIDER_PROFILE_KEY + u.id);
            if (pp) profile = JSON.parse(pp);
          } catch {}

          const services = profile?.services ?? [];
          const serviceLabel = services.length > 0
            ? services.map((s) => s.serviceName).join(", ")
            : (profile?.serviceType ?? "Service non défini");

          return {
            id: u.id,
            name: `${u.firstName} ${u.lastName}`,
            phone: u.phone || "-",
            email: u.email,
            service: serviceLabel,
            zone: profile?.serviceLocation ?? (u.city || "-"),
            validationStatus: (profile?.validationStatus ?? "en_attente") as ValidationStatus,
            joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString("fr-FR", { month: "short", year: "numeric" }) : "-",
            rating: profile?.rating ?? 0,
            completedJobs: profile?.totalMissions ?? 0,
            isReal: true,
          };
        })
      );

      setProviders([...realProviders, ...DEMO_PROVIDERS]);
    } catch {
      setProviders(DEMO_PROVIDERS);
    }
    setIsLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadProviders(); }, [loadProviders]));

  const persistValidationStatus = async (providerId: string, status: ValidationStatus) => {
    try {
      const pp = await AsyncStorage.getItem(PROVIDER_PROFILE_KEY + providerId);
      if (pp) {
        const profile = JSON.parse(pp);
        await AsyncStorage.setItem(PROVIDER_PROFILE_KEY + providerId, JSON.stringify({ ...profile, validationStatus: status }));
      }
    } catch {}
  };

  const persistDelete = async (providerId: string) => {
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const users: Array<AuthUser & { password?: string }> = raw ? JSON.parse(raw) : [];
      const updated = users.filter((u) => u.id !== providerId);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updated));
      await AsyncStorage.removeItem(PROVIDER_PROFILE_KEY + providerId);
    } catch {}
  };

  const updateStatus = useCallback((id: string, status: ValidationStatus) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    if (provider.isReal) persistValidationStatus(id, status);
    setProviders((prev) => prev.map((p) => p.id === id ? { ...p, validationStatus: status } : p));
    setSelected((prev) => prev?.id === id ? { ...prev, validationStatus: status } : prev);
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [providers]);

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setConfirmDelete(true);
  };

  const executeDelete = async () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (selected.isReal) await persistDelete(selected.id);
    setProviders((prev) => prev.filter((p) => p.id !== selected.id));
    setModalVisible(false);
    setSelected(null);
    setConfirmDelete(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const filtered = providers.filter((p) => {
    return filter === "Tous" ||
      (filter === "En attente" && p.validationStatus === "en_attente") ||
      (filter === "Validés" && p.validationStatus === "valide") ||
      (filter === "Refusés" && p.validationStatus === "refuse") ||
      (filter === "Suspendus" && p.validationStatus === "suspendu");
  });

  const pendingCount = providers.filter((p) => p.validationStatus === "en_attente").length;

  const renderProvider = ({ item }: { item: DisplayProvider }) => {
    const sc = STATUS_CONFIG[item.validationStatus];
    const initials = item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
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
            {item.isReal && (
              <View style={styles.realBadge}>
                <Text style={styles.realBadgeText}>Réel</Text>
              </View>
            )}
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
        {pendingCount > 0 && (
          <Text style={styles.headerCount}>{pendingCount} en attente de validation</Text>
        )}
      </View>

      <View style={styles.filterRow}>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={FILTERS} keyExtractor={(i) => i}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable style={[styles.chip, filter === item && styles.chipActive]} onPress={() => setFilter(item)}>
              <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          )}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered} keyExtractor={(i) => i.id} renderItem={renderProvider}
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
        animationType="slide"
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
                        testID="cancel-delete-btn"
                      >
                        <Text style={[styles.actionText, { color: Colors.light.textSecondary }]}>Annuler</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.actionBtn, { backgroundColor: Colors.error, flex: 1 }]}
                        onPress={executeDelete}
                        testID="confirm-delete-btn"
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
                            {selected.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </Text>
                        </View>
                        <View style={styles.sheetInfo}>
                          <View style={styles.sheetNameRow}>
                            <Text style={styles.sheetName}>{selected.name}</Text>
                            {selected.isReal && (
                              <View style={styles.realBadge}>
                                <Text style={styles.realBadgeText}>Compte réel</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.sheetService} numberOfLines={2}>{selected.service}</Text>
                          <Text style={styles.sheetPhone}>{selected.phone}</Text>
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
                          <Text style={styles.detailLabel}>Statut admin</Text>
                          <Text style={[styles.detailValue, { color: sc.color }]}>{sc.label}</Text>
                        </View>
                        {selected.completedJobs > 0 && (
                          <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Missions</Text>
                            <Text style={styles.detailValue}>{selected.completedJobs} · Note {selected.rating.toFixed(1)}/5</Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.sheetActions}>
                        {selected.validationStatus === "en_attente" && (
                          <>
                            <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "valide")} testID="validate-btn">
                              <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                              <Text style={[styles.actionText, { color: Colors.success }]}>Valider</Text>
                            </Pressable>
                            <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "refuse")} testID="refuse-btn">
                              <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                              <Text style={[styles.actionText, { color: Colors.error }]}>Refuser</Text>
                            </Pressable>
                          </>
                        )}
                        {selected.validationStatus === "valide" && (
                          <Pressable style={[styles.actionBtn, { backgroundColor: Colors.warning + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "suspendu")} testID="suspend-btn">
                            <Ionicons name="pause-circle-outline" size={18} color={Colors.warning} />
                            <Text style={[styles.actionText, { color: Colors.warning }]}>Suspendre</Text>
                          </Pressable>
                        )}
                        {(selected.validationStatus === "suspendu" || selected.validationStatus === "refuse") && (
                          <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "valide")} testID="reactivate-btn">
                            <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                            <Text style={[styles.actionText, { color: Colors.success }]}>Réactiver</Text>
                          </Pressable>
                        )}
                      </View>

                      <Pressable style={styles.deleteBtn} onPress={handleDelete} testID="delete-btn">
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
  backBtn: { marginBottom: 12 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerCount: { fontSize: 13, color: Colors.warning, fontFamily: "Inter_500Medium", marginTop: 2 },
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
  realBadge: { backgroundColor: Colors.success + "20", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  realBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: Colors.success },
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
  sheetNameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  sheetName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetService: { fontSize: 13, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  sheetPhone: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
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
