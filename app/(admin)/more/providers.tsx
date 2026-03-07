import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type ProviderStatus = "en_attente" | "valide" | "refuse" | "suspendu";

interface Provider {
  id: string;
  name: string;
  phone: string;
  service: string;
  zone: string;
  status: ProviderStatus;
  joined: string;
  rating: number;
  completedJobs: number;
  docs: string[];
}

const PROVIDERS: Provider[] = [
  { id: "p1", name: "Kouamé Assi", phone: "+225 07 11 22 33", service: "Plomberie", zone: "Cocody, Abidjan", status: "en_attente", joined: "06 Mar 2025", rating: 0, completedJobs: 0, docs: ["CNI", "Certificat professionnel"] },
  { id: "p2", name: "Ibrahim Sanogo", phone: "+225 01 44 55 66", service: "Électricité", zone: "Plateau, Abidjan", status: "valide", joined: "Oct 2024", rating: 4.8, completedJobs: 45, docs: ["CNI", "Permis", "Assurance"] },
  { id: "p3", name: "Moussa Bakayoko", phone: "+225 05 77 88 99", service: "Livraison", zone: "Yopougon, Abidjan", status: "valide", joined: "Nov 2024", rating: 4.5, completedJobs: 67, docs: ["CNI", "Permis"] },
  { id: "p4", name: "Dramane Coulibaly", phone: "+225 07 22 33 44", service: "Ménage", zone: "Adjamé, Abidjan", status: "en_attente", joined: "07 Mar 2025", rating: 0, completedJobs: 0, docs: ["CNI"] },
  { id: "p5", name: "Salimata Ouattara", phone: "+225 05 55 66 77", service: "Taxi", zone: "Marcory, Abidjan", status: "refuse", joined: "Fév 2025", rating: 0, completedJobs: 0, docs: ["CNI"] },
  { id: "p6", name: "Jean-Baptiste Kouassi", phone: "+225 01 23 45 67", service: "Réparation électronique", zone: "Treichville, Abidjan", status: "valide", joined: "Déc 2024", rating: 4.9, completedJobs: 34, docs: ["CNI", "Certificat professionnel", "Assurance"] },
  { id: "p7", name: "Rokia Traoré", phone: "+225 07 66 77 88", service: "Ménage", zone: "Port-Bouët, Abidjan", status: "suspendu", joined: "Jan 2025", rating: 3.2, completedJobs: 12, docs: ["CNI"] },
];

const STATUS_CONFIG: Record<ProviderStatus, { label: string; color: string; icon: string }> = {
  en_attente: { label: "En attente", color: Colors.accent, icon: "time-outline" },
  valide: { label: "Validé", color: Colors.success, icon: "shield-checkmark-outline" },
  refuse: { label: "Refusé", color: Colors.error, icon: "close-circle-outline" },
  suspendu: { label: "Suspendu", color: Colors.warning, icon: "pause-circle-outline" },
};

const FILTERS = ["Tous", "En attente", "Validés", "Refusés", "Suspendus"];

export default function ProvidersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [providers, setProviders] = useState<Provider[]>(PROVIDERS);
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<Provider | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = providers.filter((p) => {
    return filter === "Tous" ||
      (filter === "En attente" && p.status === "en_attente") ||
      (filter === "Validés" && p.status === "valide") ||
      (filter === "Refusés" && p.status === "refuse") ||
      (filter === "Suspendus" && p.status === "suspendu");
  });

  const updateStatus = (id: string, status: ProviderStatus) => {
    setProviders((prev) => prev.map((p) => p.id === id ? { ...p, status } : p));
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderProvider = ({ item }: { item: Provider }) => {
    const sc = STATUS_CONFIG[item.status];
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={styles.cardAvatar}>
          <Text style={styles.cardAvatarText}>
            {item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.cardInfo}>
          <View style={styles.cardNameRow}>
            <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.badge, { backgroundColor: sc.color + "18" }]}>
              <Text style={[styles.badgeText, { color: sc.color }]}>{sc.label}</Text>
            </View>
          </View>
          <Text style={styles.cardService}>{item.service}</Text>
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
        <Text style={styles.headerCount}>{providers.filter((p) => p.status === "en_attente").length} en attente</Text>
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

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (() => {
              const sc = STATUS_CONFIG[selected.status];
              return (
                <>
                  <View style={styles.sheetHandle} />
                  <View style={styles.sheetHeader}>
                    <View style={styles.sheetAvatar}>
                      <Text style={styles.sheetAvatarText}>
                        {selected.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.sheetInfo}>
                      <Text style={styles.sheetName}>{selected.name}</Text>
                      <Text style={styles.sheetService}>{selected.service}</Text>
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
                      <Text style={styles.detailLabel}>Statut</Text>
                      <Text style={[styles.detailValue, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Documents</Text>
                      <Text style={styles.detailValue}>{selected.docs.join(", ")}</Text>
                    </View>
                  </View>

                  <View style={styles.sheetActions}>
                    {selected.status === "en_attente" && (
                      <>
                        <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "valide")}>
                          <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                          <Text style={[styles.actionText, { color: Colors.success }]}>Valider</Text>
                        </Pressable>
                        <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "refuse")}>
                          <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                          <Text style={[styles.actionText, { color: Colors.error }]}>Refuser</Text>
                        </Pressable>
                      </>
                    )}
                    {selected.status === "valide" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.warning + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "suspendu")}>
                        <Ionicons name="pause-circle-outline" size={18} color={Colors.warning} />
                        <Text style={[styles.actionText, { color: Colors.warning }]}>Suspendre</Text>
                      </Pressable>
                    )}
                    {(selected.status === "suspendu" || selected.status === "refuse") && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "valide")}>
                        <Ionicons name="shield-checkmark-outline" size={18} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Réactiver</Text>
                      </Pressable>
                    )}
                  </View>
                </>
              );
            })()}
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
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, alignItems: "center", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardAvatar: { width: 50, height: 50, borderRadius: 16, backgroundColor: Colors.primary + "18", alignItems: "center", justifyContent: "center" },
  cardAvatarText: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.primary },
  cardInfo: { flex: 1, gap: 3 },
  cardNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardName: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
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
  sheetHeader: { flexDirection: "row", gap: 14, alignItems: "center" },
  sheetAvatar: { width: 56, height: 56, borderRadius: 18, backgroundColor: Colors.primary + "18", alignItems: "center", justifyContent: "center" },
  sheetAvatarText: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.primary },
  sheetInfo: { flex: 1, gap: 3 },
  sheetName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetService: { fontSize: 14, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  sheetPhone: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailGrid: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  detailLabel: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_600SemiBold", textAlign: "right", flex: 1, marginLeft: 16 },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
