import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList, Pressable, TextInput,
  Alert, Platform, Modal, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { AccountStatus, AuthUser } from "@/contexts/AuthContext";

type UserRole = "client" | "provider";

interface DisplayUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  joined: string;
  isReal: boolean;
}

const DEMO_USERS: DisplayUser[] = [
  { id: "demo_u1", name: "Konan Yao Pierre", phone: "+225 07 12 34 56", email: "konan@email.com", role: "client", accountStatus: "actif", joined: "Jan 2025", isReal: false },
  { id: "demo_u2", name: "Aminata Diallo", phone: "+225 05 98 76 54", email: "aminata@email.com", role: "client", accountStatus: "actif", joined: "Fév 2025", isReal: false },
  { id: "demo_u3", name: "Jean-Baptiste Kouassi", phone: "+225 01 23 45 67", email: "jean@email.com", role: "provider", accountStatus: "actif", joined: "Déc 2024", isReal: false },
  { id: "demo_u4", name: "Fatou Traoré", phone: "+225 07 55 43 21", email: "fatou@email.com", role: "client", accountStatus: "suspendu", joined: "Mar 2025", isReal: false },
  { id: "demo_u5", name: "Aya Coulibaly", phone: "+225 07 88 99 00", email: "aya@email.com", role: "client", accountStatus: "banni", joined: "Jan 2025", isReal: false },
];

const STATUS_CONFIG: Record<AccountStatus, { color: string; label: string; icon: string }> = {
  actif: { color: Colors.success, label: "Actif", icon: "checkmark-circle" },
  suspendu: { color: Colors.warning, label: "Suspendu", icon: "pause-circle" },
  banni: { color: Colors.error, label: "Banni", icon: "ban" },
};

const ROLE_CONFIG: Record<UserRole, { color: string; label: string }> = {
  client: { color: Colors.info, label: "Client" },
  provider: { color: Colors.primary, label: "Prestataire" },
};

const FILTER_OPTIONS = ["Tous", "Clients", "Prestataires", "Actifs", "Suspendus", "Bannis"];
const USERS_KEY = "@alloservice_users";
const PROVIDER_PROFILE_KEY = "@alloservice_provider_";

export default function UsersScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [users, setUsers] = useState<DisplayUser[]>(DEMO_USERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<DisplayUser | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const stored: Array<AuthUser & { password?: string }> = raw ? JSON.parse(raw) : [];
      const realUsers: DisplayUser[] = stored
        .filter((u) => u.role !== "admin")
        .map((u) => ({
          id: u.id,
          name: `${u.firstName} ${u.lastName}`,
          phone: u.phone || "-",
          email: u.email,
          role: u.role as UserRole,
          accountStatus: (u.accountStatus ?? "actif") as AccountStatus,
          joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString("fr-FR", { month: "short", year: "numeric" }) : "-",
          isReal: true,
        }));
      setUsers([...realUsers, ...DEMO_USERS]);
    } catch {
      setUsers(DEMO_USERS);
    }
    setIsLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadUsers(); }, [loadUsers]));

  const persistStatusChange = async (userId: string, newStatus: AccountStatus) => {
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const stored: Array<AuthUser & { password?: string }> = raw ? JSON.parse(raw) : [];
      const updated = stored.map((u) => u.id === userId ? { ...u, accountStatus: newStatus } : u);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updated));
    } catch {}
  };

  const persistDelete = async (userId: string, role: UserRole) => {
    try {
      const raw = await AsyncStorage.getItem(USERS_KEY);
      const stored: Array<AuthUser & { password?: string }> = raw ? JSON.parse(raw) : [];
      const updated = stored.filter((u) => u.id !== userId);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updated));
      if (role === "provider") {
        await AsyncStorage.removeItem(PROVIDER_PROFILE_KEY + userId);
      }
    } catch {}
  };

  const handleAction = (user: DisplayUser, action: "suspend" | "ban" | "activate" | "delete") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (action === "delete") {
      setConfirmDelete(true);
      return;
    }

    const statusMap: Record<"suspend" | "ban" | "activate", AccountStatus> = {
      suspend: "suspendu",
      ban: "banni",
      activate: "actif",
    };
    const newStatus = statusMap[action];

    if (user.isReal) persistStatusChange(user.id, newStatus);
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, accountStatus: newStatus } : u));
    setSelected((prev) => prev ? { ...prev, accountStatus: newStatus } : prev);
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const executeDelete = async () => {
    if (!selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (selected.isReal) await persistDelete(selected.id, selected.role);
    setUsers((prev) => prev.filter((u) => u.id !== selected.id));
    setModalVisible(false);
    setSelected(null);
    setConfirmDelete(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "Tous" ||
      (filter === "Clients" && u.role === "client") ||
      (filter === "Prestataires" && u.role === "provider") ||
      (filter === "Actifs" && u.accountStatus === "actif") ||
      (filter === "Suspendus" && u.accountStatus === "suspendu") ||
      (filter === "Bannis" && u.accountStatus === "banni");
    return matchSearch && matchFilter;
  });

  const renderUser = ({ item }: { item: DisplayUser }) => {
    const sc = STATUS_CONFIG[item.accountStatus];
    const rc = ROLE_CONFIG[item.role];
    const initials = item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    return (
      <Pressable
        style={({ pressed }) => [styles.userCard, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={[styles.avatar, { backgroundColor: rc.color + "20" }]}>
          <Text style={[styles.avatarText, { color: rc.color }]}>{initials}</Text>
        </View>
        <View style={styles.userInfo}>
          <View style={styles.userNameRow}>
            <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.roleBadge, { backgroundColor: rc.color + "18" }]}>
              <Text style={[styles.roleText, { color: rc.color }]}>{rc.label}</Text>
            </View>
            {item.isReal && (
              <View style={styles.realBadge}>
                <Text style={styles.realBadgeText}>Réel</Text>
              </View>
            )}
          </View>
          <Text style={styles.userPhone}>{item.phone}</Text>
          <Text style={styles.userEmail} numberOfLines={1}>{item.email}</Text>
        </View>
        <View style={[styles.statusDot, { backgroundColor: sc.color }]} />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={styles.headerTitle}>Utilisateurs</Text>
        <Text style={styles.headerSub}>{users.filter(u => u.isReal).length} comptes réels · {users.filter(u => !u.isReal).length} démo</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.light.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par nom, téléphone, email..."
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

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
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
                      <Text style={styles.dangerTitle}>Supprimer le compte ?</Text>
                      <Text style={styles.dangerMsg}>
                        Le compte de {selected.name} sera supprimé définitivement. Cette action est irréversible.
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
                ) : (
                  <>
                    <View style={styles.sheetHeader}>
                      <View style={[styles.sheetAvatar, { backgroundColor: ROLE_CONFIG[selected.role].color + "20" }]}>
                        <Text style={[styles.sheetAvatarText, { color: ROLE_CONFIG[selected.role].color }]}>
                          {selected.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.sheetNameRow}>
                          <Text style={styles.sheetName}>{selected.name}</Text>
                          {selected.isReal && (
                            <View style={styles.realBadge}>
                              <Text style={styles.realBadgeText}>Compte réel</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.sheetPhone}>{selected.phone}</Text>
                        <Text style={styles.sheetEmail}>{selected.email}</Text>
                      </View>
                    </View>

                    <View style={styles.sheetStats}>
                      <View style={styles.sheetStat}>
                        <Text style={[styles.sheetStatVal, { color: ROLE_CONFIG[selected.role].color }]}>
                          {ROLE_CONFIG[selected.role].label}
                        </Text>
                        <Text style={styles.sheetStatLabel}>Rôle</Text>
                      </View>
                      <View style={styles.sheetStatDivider} />
                      <View style={styles.sheetStat}>
                        <Text style={[styles.sheetStatVal, { color: STATUS_CONFIG[selected.accountStatus].color }]}>
                          {STATUS_CONFIG[selected.accountStatus].label}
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
                      {selected.accountStatus !== "actif" && (
                        <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18" }]} onPress={() => handleAction(selected, "activate")} testID="activate-btn">
                          <Ionicons name="checkmark-circle-outline" size={20} color={Colors.success} />
                          <Text style={[styles.actionText, { color: Colors.success }]}>Activer le compte</Text>
                        </Pressable>
                      )}
                      {selected.accountStatus !== "suspendu" && (
                        <Pressable style={[styles.actionBtn, { backgroundColor: Colors.warning + "18" }]} onPress={() => handleAction(selected, "suspend")} testID="suspend-btn">
                          <Ionicons name="pause-circle-outline" size={20} color={Colors.warning} />
                          <Text style={[styles.actionText, { color: Colors.warning }]}>Suspendre le compte</Text>
                        </Pressable>
                      )}
                      {selected.accountStatus !== "banni" && (
                        <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18" }]} onPress={() => handleAction(selected, "ban")} testID="ban-btn">
                          <Ionicons name="ban-outline" size={20} color={Colors.error} />
                          <Text style={[styles.actionText, { color: Colors.error }]}>Bannir le compte</Text>
                        </Pressable>
                      )}
                      <Pressable style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleAction(selected, "delete")} testID="delete-btn">
                        <Ionicons name="trash-outline" size={20} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer définitivement</Text>
                      </Pressable>
                    </View>
                  </>
                )}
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
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 14, height: 46 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  filterRow: { paddingVertical: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.border },
  filterChipActive: { backgroundColor: Colors.primary },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  filterTextActive: { color: "#fff" },
  userCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: Colors.light.border },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 17, fontFamily: "Inter_700Bold" },
  userInfo: { flex: 1, gap: 2 },
  userNameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  userName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  roleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  realBadge: { backgroundColor: Colors.success + "20", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  realBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: Colors.success },
  userPhone: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  userEmail: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetHeader: { flexDirection: "row", gap: 14, alignItems: "center" },
  sheetAvatar: { width: 60, height: 60, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  sheetAvatarText: { fontSize: 22, fontFamily: "Inter_700Bold" },
  sheetNameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  sheetName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetPhone: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, marginTop: 2 },
  sheetEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary },
  sheetStats: { flexDirection: "row", backgroundColor: Colors.light.background, borderRadius: 14, padding: 16, alignItems: "center" },
  sheetStat: { flex: 1, alignItems: "center", gap: 4 },
  sheetStatVal: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetStatLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  sheetStatDivider: { width: 1, height: 32, backgroundColor: Colors.light.border },
  sheetActions: { gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 12 },
  deleteBtn: { backgroundColor: Colors.error + "12", borderWidth: 1.5, borderColor: Colors.error + "30" },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  dangerHeader: { alignItems: "center", gap: 10, paddingVertical: 8 },
  dangerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text, textAlign: "center" },
  dangerMsg: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, textAlign: "center", lineHeight: 20 },
  dangerActions: { flexDirection: "row", gap: 10 },
});
