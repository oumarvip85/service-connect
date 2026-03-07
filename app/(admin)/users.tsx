import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Alert,
  Platform,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type UserStatus = "actif" | "suspendu" | "banni";
type UserRole = "client" | "prestataire" | "manager";

interface AppUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  orders: number;
}

const INITIAL_USERS: AppUser[] = [
  { id: "u1", name: "Konan Yao Pierre", phone: "+225 07 12 34 56", email: "konan@email.com", role: "client", status: "actif", joined: "Jan 2025", orders: 12 },
  { id: "u2", name: "Aminata Diallo", phone: "+225 05 98 76 54", email: "aminata@email.com", role: "client", status: "actif", joined: "Fév 2025", orders: 8 },
  { id: "u3", name: "Jean-Baptiste Kouassi", phone: "+225 01 23 45 67", email: "jean@email.com", role: "prestataire", status: "actif", joined: "Déc 2024", orders: 34 },
  { id: "u4", name: "Fatou Traoré", phone: "+225 07 55 43 21", email: "fatou@email.com", role: "client", status: "suspendu", joined: "Mar 2025", orders: 3 },
  { id: "u5", name: "Moussa Bakayoko", phone: "+225 05 11 22 33", email: "moussa@email.com", role: "prestataire", status: "actif", joined: "Nov 2024", orders: 67 },
  { id: "u6", name: "Aya Coulibaly", phone: "+225 07 88 99 00", email: "aya@email.com", role: "client", status: "banni", joined: "Jan 2025", orders: 1 },
  { id: "u7", name: "Ibrahim Sanogo", phone: "+225 01 44 55 66", email: "ibrahim@email.com", role: "prestataire", status: "actif", joined: "Oct 2024", orders: 45 },
  { id: "u8", name: "Marie-Thérèse Brou", phone: "+225 05 77 88 99", email: "marie@email.com", role: "client", status: "actif", joined: "Avr 2025", orders: 5 },
  { id: "u9", name: "Lassina Ouédraogo", phone: "+225 07 33 44 55", email: "lassina@email.com", role: "manager", status: "actif", joined: "Sep 2024", orders: 0 },
  { id: "u10", name: "Nathalie Adjoua", phone: "+225 01 66 77 88", email: "nathalie@email.com", role: "client", status: "actif", joined: "Mar 2025", orders: 19 },
];

const STATUS_CONFIG: Record<UserStatus, { color: string; label: string; icon: string }> = {
  actif: { color: Colors.success, label: "Actif", icon: "checkmark-circle" },
  suspendu: { color: Colors.warning, label: "Suspendu", icon: "pause-circle" },
  banni: { color: Colors.error, label: "Banni", icon: "ban" },
};

const ROLE_CONFIG: Record<UserRole, { color: string; label: string }> = {
  client: { color: Colors.info, label: "Client" },
  prestataire: { color: Colors.primary, label: "Prestataire" },
  manager: { color: "#8B5CF6", label: "Manager" },
};

const FILTER_OPTIONS = ["Tous", "Clients", "Prestataires", "Actifs", "Suspendus", "Bannis"];

export default function UsersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<AppUser | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "Tous" ||
      (filter === "Clients" && u.role === "client") ||
      (filter === "Prestataires" && u.role === "prestataire") ||
      (filter === "Actifs" && u.status === "actif") ||
      (filter === "Suspendus" && u.status === "suspendu") ||
      (filter === "Bannis" && u.status === "banni");
    return matchSearch && matchFilter;
  });

  const handleAction = (userId: string, action: "suspend" | "ban" | "activate" | "delete") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (action === "delete") {
      Alert.alert(
        "Supprimer le compte",
        "Cette action est irréversible. Confirmer ?",
        [
          { text: "Annuler", style: "cancel" },
          {
            text: "Supprimer",
            style: "destructive",
            onPress: () => {
              setUsers((prev) => prev.filter((u) => u.id !== userId));
              setModalVisible(false);
            },
          },
        ]
      );
      return;
    }
    const statusMap = { suspend: "suspendu" as UserStatus, ban: "banni" as UserStatus, activate: "actif" as UserStatus };
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: statusMap[action] } : u))
    );
    setModalVisible(false);
  };

  const openModal = (u: AppUser) => {
    setSelected(u);
    setModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const renderUser = ({ item }: { item: AppUser }) => {
    const sc = STATUS_CONFIG[item.status];
    const rc = ROLE_CONFIG[item.role];
    return (
      <Pressable
        style={({ pressed }) => [styles.userCard, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => openModal(item)}
      >
        <View style={[styles.avatar, { backgroundColor: rc.color + "20" }]}>
          <Text style={[styles.avatarText, { color: rc.color }]}>
            {item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.userInfo}>
          <View style={styles.userNameRow}>
            <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.roleBadge, { backgroundColor: rc.color + "18" }]}>
              <Text style={[styles.roleText, { color: rc.color }]}>{rc.label}</Text>
            </View>
          </View>
          <Text style={styles.userPhone}>{item.phone}</Text>
          <View style={styles.userMeta}>
            <Text style={styles.userJoined}>Depuis {item.joined}</Text>
            <Text style={styles.userDot}>·</Text>
            <Text style={styles.userOrders}>{item.orders} commandes</Text>
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: sc.color }]} />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.navy, Colors.navyLight]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <Text style={styles.headerTitle}>Utilisateurs</Text>
        <Text style={styles.headerSub}>{users.length} comptes au total</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.light.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher..."
            placeholderTextColor={Colors.light.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={Colors.light.textTertiary} />
            </Pressable>
          ) : null}
        </View>
      </LinearGradient>

      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={FILTER_OPTIONS}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.filterChip, filter === item && styles.filterChipActive]}
              onPress={() => setFilter(item)}
            >
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={renderUser}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                <View style={styles.sheetHeader}>
                  <View style={[styles.sheetAvatar, { backgroundColor: ROLE_CONFIG[selected.role].color + "20" }]}>
                    <Text style={[styles.sheetAvatarText, { color: ROLE_CONFIG[selected.role].color }]}>
                      {selected.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.sheetName}>{selected.name}</Text>
                    <Text style={styles.sheetPhone}>{selected.phone}</Text>
                    <Text style={styles.sheetEmail}>{selected.email}</Text>
                  </View>
                </View>
                <View style={styles.sheetStats}>
                  <View style={styles.sheetStat}>
                    <Text style={styles.sheetStatVal}>{selected.orders}</Text>
                    <Text style={styles.sheetStatLabel}>Commandes</Text>
                  </View>
                  <View style={styles.sheetStatDivider} />
                  <View style={styles.sheetStat}>
                    <Text style={[styles.sheetStatVal, { color: STATUS_CONFIG[selected.status].color }]}>
                      {STATUS_CONFIG[selected.status].label}
                    </Text>
                    <Text style={styles.sheetStatLabel}>Statut</Text>
                  </View>
                  <View style={styles.sheetStatDivider} />
                  <View style={styles.sheetStat}>
                    <Text style={styles.sheetStatVal}>{selected.joined}</Text>
                    <Text style={styles.sheetStatLabel}>Inscription</Text>
                  </View>
                </View>
                <View style={styles.sheetActions}>
                  {selected.status !== "actif" && (
                    <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18" }]} onPress={() => handleAction(selected.id, "activate")}>
                      <Ionicons name="checkmark-circle-outline" size={20} color={Colors.success} />
                      <Text style={[styles.actionText, { color: Colors.success }]}>Activer</Text>
                    </Pressable>
                  )}
                  {selected.status !== "suspendu" && (
                    <Pressable style={[styles.actionBtn, { backgroundColor: Colors.warning + "18" }]} onPress={() => handleAction(selected.id, "suspend")}>
                      <Ionicons name="pause-circle-outline" size={20} color={Colors.warning} />
                      <Text style={[styles.actionText, { color: Colors.warning }]}>Suspendre</Text>
                    </Pressable>
                  )}
                  {selected.status !== "banni" && (
                    <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => handleAction(selected.id, "ban")}>
                      <Ionicons name="ban-outline" size={20} color={Colors.error} />
                      <Text style={[styles.actionText, { color: Colors.error }]}>Bannir</Text>
                    </Pressable>
                  )}
                  <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => handleAction(selected.id, "delete")}>
                    <Ionicons name="trash-outline" size={20} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                  </Pressable>
                </View>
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
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2, marginBottom: 16 },
  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 14, height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  filterRow: { paddingVertical: 12 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: Colors.light.border,
  },
  filterChipActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  filterTextActive: { color: "#fff" },
  userCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 14,
    flexDirection: "row", alignItems: "center", gap: 12,
    shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 2,
  },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 17, fontFamily: "Inter_700Bold" },
  userInfo: { flex: 1, gap: 3 },
  userNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  userName: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  roleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  userPhone: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  userMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  userJoined: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  userDot: { color: Colors.light.textTertiary, fontSize: 12 },
  userOrders: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetHeader: { flexDirection: "row", gap: 14, alignItems: "center" },
  sheetAvatar: { width: 60, height: 60, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  sheetAvatarText: { fontSize: 22, fontFamily: "Inter_700Bold" },
  sheetName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetPhone: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, marginTop: 2 },
  sheetEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary },
  sheetStats: {
    flexDirection: "row", backgroundColor: Colors.light.background,
    borderRadius: 14, padding: 16, alignItems: "center",
  },
  sheetStat: { flex: 1, alignItems: "center", gap: 4 },
  sheetStatVal: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetStatLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  sheetStatDivider: { width: 1, height: 32, backgroundColor: Colors.light.border },
  sheetActions: { gap: 10 },
  actionBtn: {
    flexDirection: "row", alignItems: "center", gap: 12,
    padding: 14, borderRadius: 12,
  },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
