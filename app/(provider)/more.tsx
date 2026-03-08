import React from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Image, Platform, TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

interface MenuItem {
  icon: string;
  label: string;
  sublabel?: string;
  route?: string;
  color?: string;
  badge?: string;
  action?: () => void;
}

const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: "Mon compte",
    items: [
      { icon: "person-circle-outline", label: "Modifier mon profil", sublabel: "Photo, numéro, adresse", route: "/(provider)/more/profile-edit", color: Colors.primary },
      { icon: "document-text-outline", label: "Mes documents", sublabel: "Pièce d'identité, certificats", route: "/(provider)/more/profile-edit", color: Colors.info },
    ],
  },
  {
    title: "Planning",
    items: [
      { icon: "calendar-outline", label: "Mes disponibilités", sublabel: "Jours et horaires de travail", route: "/(provider)/more/availability", color: Colors.success },
    ],
  },
  {
    title: "Finances",
    items: [
      { icon: "arrow-up-circle-outline", label: "Demande de retrait", sublabel: "Retirer mes gains", route: "/(provider)/more/withdrawal", color: Colors.success },
      { icon: "wallet-outline", label: "Historique des paiements", sublabel: "Voir toutes les transactions", route: "/(provider)/revenue", color: Colors.warning },
    ],
  },
  {
    title: "Réputation",
    items: [
      { icon: "star-outline", label: "Mes avis clients", sublabel: "Note moyenne et commentaires", route: "/(provider)/more/reviews", color: Colors.warning, badge: "4.8★" },
    ],
  },
  {
    title: "Support",
    items: [
      { icon: "help-circle-outline", label: "Support technique", sublabel: "Signaler un problème", route: "/(provider)/more/support", color: Colors.info },
      { icon: "settings-outline", label: "Paramètres", sublabel: "Notifications, confidentialité", route: "/(provider)/more/settings", color: Colors.light.textSecondary },
    ],
  },
];

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/login");
  };

  const statusConfig = {
    available: { label: "Disponible", color: Colors.success },
    on_mission: { label: "En mission", color: Colors.warning },
    offline: { label: "Hors ligne", color: Colors.light.textTertiary },
  };

  const statusCfg = statusConfig[providerProfile?.status || "offline"];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            {user?.profilePhoto ? (
              <Image source={{ uri: user.profilePhoto }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>{(user?.firstName?.[0] || "") + (user?.lastName?.[0] || "")}</Text>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.profileUsername}>@{user?.username}</Text>
            <Text style={styles.profileCategory}>{providerProfile?.serviceCategory || "Prestataire"}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.color + "25" }]}>
            <View style={[styles.statusDot, { backgroundColor: statusCfg.color }]} />
            <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{providerProfile?.totalMissions || 24}</Text>
            <Text style={styles.statLabel}>Missions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{providerProfile?.rating?.toFixed(1) || "4.8"}★</Text>
            <Text style={styles.statLabel}>Note</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue} numberOfLines={1}>
              {providerProfile?.serviceZones && providerProfile.serviceZones.length > 1
                ? `${providerProfile.serviceZones.length} zones`
                : (providerProfile?.serviceLocation || "-")}
            </Text>
            <Text style={styles.statLabel}>Zone(s)</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.servicesSection}>
          <View style={styles.servicesSectionHeader}>
            <View>
              <Text style={styles.servicesSectionTitle}>Mes services</Text>
              <Text style={styles.servicesSectionSub}>
                {(providerProfile?.services?.length ?? 0) > 0
                  ? `${providerProfile!.services!.length} service${providerProfile!.services!.length > 1 ? "s" : ""} actif${providerProfile!.services!.length > 1 ? "s" : ""}`
                  : "Aucun service configuré"}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.addServiceFAB}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(provider)/more/profile-edit?addService=1"); }}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addServiceFABText}>Ajouter</Text>
            </TouchableOpacity>
          </View>
          {(providerProfile?.services ?? []).length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              {(providerProfile?.services ?? []).slice(0, 5).map((svc) => (
                <View key={svc.id} style={styles.svcMiniCard}>
                  <Text style={styles.svcMiniName} numberOfLines={2}>{svc.serviceName}</Text>
                  <Text style={styles.svcMiniCat}>{svc.categoryLabel}</Text>
                </View>
              ))}
              {(providerProfile?.services?.length ?? 0) > 5 && (
                <TouchableOpacity
                  style={[styles.svcMiniCard, styles.svcMiniMore]}
                  onPress={() => router.push("/(provider)/more/profile-edit")}
                >
                  <Ionicons name="ellipsis-horizontal" size={20} color={Colors.primary} />
                  <Text style={styles.svcMiniMoreText}>+{(providerProfile?.services?.length ?? 0) - 5} autres</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
          {(providerProfile?.serviceZones ?? []).length > 1 && (
            <View style={styles.zonesRow}>
              <Ionicons name="location" size={13} color={Colors.primary} />
              <Text style={styles.zonesText}>{(providerProfile?.serviceZones ?? []).join(" · ")}</Text>
            </View>
          )}
        </View>

        {MENU_GROUPS.map((group) => (
          <View key={group.title} style={styles.menuGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.menuCard}>
              {group.items.map((item, idx) => (
                <Pressable
                  key={item.label}
                  style={({ pressed }) => [styles.menuItem, idx < group.items.length - 1 && styles.menuItemBorder, { opacity: pressed ? 0.7 : 1 }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    if (item.action) item.action();
                    else if (item.route) router.push(item.route as any);
                  }}
                >
                  <View style={[styles.menuIcon, { backgroundColor: (item.color || Colors.primary) + "15" }]}>
                    <Ionicons name={item.icon as any} size={20} color={item.color || Colors.primary} />
                  </View>
                  <View style={styles.menuTextGroup}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.sublabel && <Text style={styles.menuSublabel}>{item.sublabel}</Text>}
                  </View>
                  <View style={styles.menuRight}>
                    {item.badge && (
                      <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <Ionicons name="chevron-forward" size={16} color={Colors.light.textTertiary} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable
          style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.8 : 1 }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </Pressable>

        <Text style={styles.version}>AlloService v1.0 · Abidjan, Côte d'Ivoire</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 60, height: 60, borderRadius: 20, backgroundColor: Colors.primary + "30", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImg: { width: 60, height: 60 },
  avatarText: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.primary },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  profileUsername: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  profileCategory: { fontSize: 12, color: Colors.primary, fontFamily: "Inter_500Medium", marginTop: 2 },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 14, padding: 14 },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  statLabel: { fontSize: 11, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  content: { padding: 16, gap: 6 },
  menuGroup: { gap: 8, marginBottom: 8 },
  groupTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textTertiary, textTransform: "uppercase", letterSpacing: 0.5, paddingHorizontal: 4 },
  menuCard: { backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: Colors.light.border },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  menuTextGroup: { flex: 1 },
  menuLabel: { fontSize: 15, fontFamily: "Inter_500Medium", color: Colors.light.text },
  menuSublabel: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 1 },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  menuBadge: { backgroundColor: Colors.warning + "20", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  menuBadgeText: { fontSize: 12, fontFamily: "Inter_700Bold", color: Colors.warning },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: Colors.error + "10", borderRadius: 14, paddingVertical: 14, borderWidth: 1.5, borderColor: Colors.error + "30", marginTop: 8 },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.error },
  version: { textAlign: "center", fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  servicesSection: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.light.border, gap: 4, marginBottom: 8 },
  servicesSectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  servicesSectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  servicesSectionSub: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 2 },
  addServiceFAB: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  addServiceFABText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },
  svcMiniCard: { backgroundColor: Colors.primary + "08", borderRadius: 12, padding: 10, marginRight: 8, width: 110, gap: 4, borderWidth: 1, borderColor: Colors.primary + "20" },
  svcMiniName: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.text, lineHeight: 16 },
  svcMiniCat: { fontSize: 10, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  svcMiniMore: { alignItems: "center", justifyContent: "center", backgroundColor: Colors.light.background },
  svcMiniMoreText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  zonesRow: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: Colors.primary + "08", borderRadius: 8, padding: 8, marginTop: 4 },
  zonesText: { flex: 1, fontSize: 11, fontFamily: "Inter_500Medium", color: Colors.primary, lineHeight: 16 },
});
