import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type OrderStatus = "en_attente" | "accepte" | "en_cours" | "termine" | "annule";

interface Order {
  id: string;
  client: string;
  provider: string;
  service: string;
  amount: string;
  status: OrderStatus;
  date: string;
  location: string;
  commission: string;
}

const ORDERS: Order[] = [
  { id: "CMD-2847", client: "Konan Yao Pierre", provider: "Ibrahim Sanogo", service: "Plomberie", amount: "25 000 FCFA", commission: "2 500 FCFA", status: "en_cours", date: "07 Mar 2025 · 10:30", location: "Cocody, Abidjan" },
  { id: "CMD-2846", client: "Aminata Diallo", provider: "Marie-Thérèse Brou", service: "Ménage", amount: "8 000 FCFA", commission: "800 FCFA", status: "termine", date: "07 Mar 2025 · 09:15", location: "Plateau, Abidjan" },
  { id: "CMD-2845", client: "Jean Kouassi", provider: "—", service: "Électricité", amount: "22 000 FCFA", commission: "2 200 FCFA", status: "en_attente", date: "07 Mar 2025 · 08:45", location: "Yopougon, Abidjan" },
  { id: "CMD-2844", client: "Fatou Traoré", provider: "Moussa Bakayoko", service: "Livraison", amount: "3 500 FCFA", commission: "350 FCFA", status: "annule", date: "06 Mar 2025 · 17:20", location: "Abobo, Abidjan" },
  { id: "CMD-2843", client: "Seydou Koné", provider: "Jean-Baptiste Kouassi", service: "Taxi", amount: "4 200 FCFA", commission: "420 FCFA", status: "termine", date: "06 Mar 2025 · 15:00", location: "Marcory, Abidjan" },
  { id: "CMD-2842", client: "Nathalie Adjoua", provider: "—", service: "Réparation TV", amount: "18 000 FCFA", commission: "1 800 FCFA", status: "accepte", date: "06 Mar 2025 · 13:30", location: "Treichville, Abidjan" },
  { id: "CMD-2841", client: "Issa Coulibaly", provider: "Ibrahim Sanogo", service: "Plomberie", amount: "12 000 FCFA", commission: "1 200 FCFA", status: "en_cours", date: "06 Mar 2025 · 11:00", location: "Adjamé, Abidjan" },
  { id: "CMD-2840", client: "Grace Ahouré", provider: "Moussa Bakayoko", service: "Livraison", amount: "2 800 FCFA", commission: "280 FCFA", status: "termine", date: "05 Mar 2025 · 16:45", location: "Port-Bouët, Abidjan" },
];

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  en_attente: { label: "En attente", color: Colors.accent, icon: "time-outline" },
  accepte: { label: "Accepté", color: Colors.info, icon: "checkmark-outline" },
  en_cours: { label: "En cours", color: Colors.primary, icon: "flash-outline" },
  termine: { label: "Terminé", color: Colors.success, icon: "checkmark-circle-outline" },
  annule: { label: "Annulé", color: Colors.error, icon: "close-circle-outline" },
};

const FILTERS = ["Toutes", "En attente", "En cours", "Terminées", "Annulées"];

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Toutes");
  const [selected, setSelected] = useState<Order | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.client.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.service.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "Toutes" ||
      (filter === "En attente" && o.status === "en_attente") ||
      (filter === "En cours" && o.status === "en_cours") ||
      (filter === "Terminées" && o.status === "termine") ||
      (filter === "Annulées" && o.status === "annule");
    return matchSearch && matchFilter;
  });

  const changeStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const cancelOrder = (orderId: string) => {
    Alert.alert("Annuler la commande", "Êtes-vous sûr ?", [
      { text: "Non", style: "cancel" },
      { text: "Oui, annuler", style: "destructive", onPress: () => changeStatus(orderId, "annule") },
    ]);
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const sc = STATUS_CONFIG[item.status];
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={styles.cardTop}>
          <Text style={styles.cardId}>{item.id}</Text>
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
            <Text style={styles.cardService}>{item.service}</Text>
            <Text style={styles.cardClient}>{item.client}</Text>
          </View>
          <Text style={styles.cardAmount}>{item.amount}</Text>
        </View>
        <View style={styles.cardBottom}>
          <Ionicons name="location-outline" size={12} color={Colors.light.textTertiary} />
          <Text style={styles.cardLocation}>{item.location}</Text>
          <Text style={styles.cardDot}>·</Text>
          <Text style={styles.cardDate}>{item.date}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={styles.headerTitle}>Commandes</Text>
        <Text style={styles.headerSub}>{orders.length} commandes au total</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.light.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="ID, client, service..."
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

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (() => {
              const sc = STATUS_CONFIG[selected.status];
              return (
                <>
                  <View style={styles.sheetHandle} />
                  <View style={styles.sheetHeaderRow}>
                    <View>
                      <Text style={styles.sheetId}>{selected.id}</Text>
                      <Text style={styles.sheetService}>{selected.service}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: sc.color + "18" }]}>
                      <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>
                  <View style={styles.detailGrid}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Client</Text>
                      <Text style={styles.detailValue}>{selected.client}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Prestataire</Text>
                      <Text style={styles.detailValue}>{selected.provider}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Localisation</Text>
                      <Text style={styles.detailValue}>{selected.location}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Date</Text>
                      <Text style={styles.detailValue}>{selected.date}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Montant</Text>
                      <Text style={[styles.detailValue, { color: Colors.primary, fontFamily: "Inter_700Bold" }]}>{selected.amount}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Commission (10%)</Text>
                      <Text style={[styles.detailValue, { color: Colors.success }]}>{selected.commission}</Text>
                    </View>
                  </View>
                  <View style={styles.sheetActions}>
                    {selected.status === "en_attente" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.info + "18" }]} onPress={() => changeStatus(selected.id, "accepte")}>
                        <Ionicons name="checkmark-outline" size={18} color={Colors.info} />
                        <Text style={[styles.actionText, { color: Colors.info }]}>Accepter</Text>
                      </Pressable>
                    )}
                    {(selected.status === "accepte" || selected.status === "en_attente") && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.primary + "18" }]} onPress={() => changeStatus(selected.id, "en_cours")}>
                        <Ionicons name="flash-outline" size={18} color={Colors.primary} />
                        <Text style={[styles.actionText, { color: Colors.primary }]}>Démarrer</Text>
                      </Pressable>
                    )}
                    {selected.status === "en_cours" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18" }]} onPress={() => changeStatus(selected.id, "termine")}>
                        <Ionicons name="checkmark-circle-outline" size={18} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Marquer terminé</Text>
                      </Pressable>
                    )}
                    {selected.status !== "annule" && selected.status !== "termine" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => cancelOrder(selected.id)}>
                        <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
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
  cardAmount: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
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
