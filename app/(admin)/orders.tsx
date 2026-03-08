import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import {
  ServiceOrder,
  getAllOrders,
  updateOrder,
  formatPaymentMode,
  formatRelativeTime,
} from "@/lib/orders";

type FilterKey = "Toutes" | "En attente" | "Acceptées" | "En cours" | "Terminées" | "Annulées";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: "En attente", color: Colors.accent, icon: "time-outline" },
  accepted: { label: "Acceptée", color: Colors.info, icon: "checkmark-outline" },
  en_route: { label: "En route", color: Colors.warning, icon: "navigate-outline" },
  in_progress: { label: "En cours", color: Colors.primary, icon: "flash-outline" },
  completed: { label: "Terminée", color: Colors.success, icon: "checkmark-circle-outline" },
  cancelled: { label: "Annulée", color: Colors.error, icon: "close-circle-outline" },
};

const FILTERS: FilterKey[] = ["Toutes", "En attente", "Acceptées", "En cours", "Terminées", "Annulées"];

const FILTER_STATUS: Record<FilterKey, string[]> = {
  "Toutes": [],
  "En attente": ["pending"],
  "Acceptées": ["accepted", "en_route"],
  "En cours": ["in_progress"],
  "Terminées": ["completed"],
  "Annulées": ["cancelled"],
};

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("Toutes");
  const [selected, setSelected] = useState<ServiceOrder | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getAllOrders().then((all) => {
        setOrders(all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
        setLoading(false);
      });
    }, [])
  );

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.clientName.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.categoryLabel.toLowerCase().includes(search.toLowerCase()) ||
      (o.zone ?? "").toLowerCase().includes(search.toLowerCase());
    const statusFilter = FILTER_STATUS[filter];
    const matchFilter = statusFilter.length === 0 || statusFilter.includes(o.status);
    return matchSearch && matchFilter;
  });

  const changeStatus = async (orderId: string, newStatus: ServiceOrder["status"]) => {
    await updateOrder(orderId, { status: newStatus });
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
    if (selected?.id === orderId) setSelected((prev) => prev ? { ...prev, status: newStatus } : prev);
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderOrder = ({ item }: { item: ServiceOrder }) => {
    const sc = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
    const shortId = item.id.slice(-8).toUpperCase();
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={styles.cardTop}>
          <Text style={styles.cardId}>#{shortId}</Text>
          <View style={[styles.statusBadge, { backgroundColor: sc.color + "18" }]}>
            <Ionicons name={sc.icon as any} size={12} color={sc.color} />
            <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
          </View>
        </View>
        <View style={styles.cardMiddle}>
          <View style={styles.serviceIcon}>
            <Ionicons name="construct" size={18} color={Colors.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardService}>{item.categoryLabel}</Text>
            <Text style={styles.cardClient}>{item.clientName}</Text>
          </View>
          <View style={styles.cardRight}>
            <Text style={styles.cardPayment}>{formatPaymentMode(item.paymentMode)}</Text>
          </View>
        </View>
        <View style={styles.cardBottom}>
          <Ionicons name="location-outline" size={12} color={Colors.light.textTertiary} />
          <Text style={styles.cardLocation}>{item.zone}, Abidjan</Text>
          <Text style={styles.cardDot}>·</Text>
          <Text style={styles.cardDate}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={styles.headerTitle}>Commandes</Text>
        <Text style={styles.headerSub}>{loading ? "Chargement..." : `${orders.length} commandes au total`}</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.light.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="ID, client, service, zone..."
            placeholderTextColor={Colors.light.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </LinearGradient>

      <View style={styles.filterRow}>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={FILTERS} keyExtractor={(i) => i}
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

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered} keyExtractor={(i) => i.id} renderItem={renderOrder}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="receipt-outline" size={48} color={Colors.light.textTertiary} />
              <Text style={styles.emptyText}>Aucune commande trouvée</Text>
            </View>
          }
        />
      )}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (() => {
              const sc = STATUS_CONFIG[selected.status] ?? STATUS_CONFIG.pending;
              const shortId = selected.id.slice(-8).toUpperCase();
              return (
                <>
                  <View style={styles.sheetHandle} />
                  <View style={styles.sheetHeaderRow}>
                    <View>
                      <Text style={styles.sheetId}>#{shortId}</Text>
                      <Text style={styles.sheetService}>{selected.categoryLabel}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc.color + "18" }]}>
                      <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>
                  <View style={styles.detailGrid}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Client</Text>
                      <Text style={styles.detailValue}>{selected.clientName}</Text>
                    </View>
                    {selected.providerName && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Prestataire</Text>
                        <Text style={styles.detailValue}>{selected.providerName}</Text>
                      </View>
                    )}
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Zone</Text>
                      <Text style={styles.detailValue}>{selected.zone}, Abidjan</Text>
                    </View>
                    <View style={[styles.detailRow, { alignItems: "flex-start" }]}>
                      <Text style={styles.detailLabel}>Adresse</Text>
                      <View style={{ flex: 2 }}>
                        <Text style={styles.detailValue}>{selected.address}</Text>
                        {!!(selected as any).addressCommune && (
                          <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: "600", marginTop: 2 }}>{(selected as any).addressCommune}</Text>
                        )}
                        {(selected as any).addressDetails && (() => {
                          const d = (selected as any).addressDetails;
                          const parts = [d.landmark, d.building, d.floor && `Étage ${d.floor}`, d.gate && `Portail ${d.gate}`, d.apartment && `Appt ${d.apartment}`].filter(Boolean);
                          return parts.length > 0 ? (
                            <Text style={{ fontSize: 12, color: "#4B5563", marginTop: 2 }}>{parts.join(" · ")}</Text>
                          ) : null;
                        })()}
                        {(selected as any).addressDetails?.note ? (
                          <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 2, fontStyle: "italic" }}>Note : {(selected as any).addressDetails.note}</Text>
                        ) : null}
                      </View>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Paiement</Text>
                      <Text style={styles.detailValue}>{formatPaymentMode(selected.paymentMode)}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Date</Text>
                      <Text style={styles.detailValue}>{formatRelativeTime(selected.createdAt)}</Text>
                    </View>
                    {selected.description && (
                      <View style={[styles.detailRow, { alignItems: "flex-start" }]}>
                        <Text style={styles.detailLabel}>Description</Text>
                        <Text style={[styles.detailValue, { flex: 2 }]} numberOfLines={3}>{selected.description}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.sheetActions}>
                    {selected.status === "pending" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => changeStatus(selected.id, "cancelled")}>
                        <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Annuler la commande</Text>
                      </Pressable>
                    )}
                    {selected.status === "in_progress" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18" }]} onPress={() => changeStatus(selected.id, "completed")}>
                        <Ionicons name="checkmark-circle-outline" size={18} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Marquer terminée</Text>
                      </Pressable>
                    )}
                    {(selected.status !== "cancelled" && selected.status !== "completed") && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => changeStatus(selected.id, "cancelled")}>
                        <Ionicons name="ban-outline" size={18} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Annuler</Text>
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
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2, marginBottom: 16 },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 14, height: 46 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  filterRow: { paddingVertical: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  chipTextActive: { color: "#fff" },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 10, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardId: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  cardMiddle: { flexDirection: "row", alignItems: "center", gap: 12 },
  serviceIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1 },
  cardService: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  cardClient: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  cardRight: { alignItems: "flex-end" },
  cardPayment: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary, backgroundColor: Colors.light.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  cardBottom: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardLocation: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  cardDot: { color: Colors.light.textTertiary },
  cardDate: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sheetId: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  sheetService: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text, marginTop: 4 },
  detailGrid: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  detailLabel: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_600SemiBold", textAlign: "right", flex: 1, marginLeft: 16 },
  sheetActions: { gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
