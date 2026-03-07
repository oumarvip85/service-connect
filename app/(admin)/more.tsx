import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

const MENU_SECTIONS = [
  {
    title: "Gestion",
    items: [
      { label: "Prestataires", sub: "Valider les inscriptions", icon: "construct", color: Colors.info, route: "/(admin)/more/providers" },
      { label: "Services", sub: "Gérer les services disponibles", icon: "grid", color: Colors.primary, route: "/(admin)/more/services" },
      { label: "Tarifs", sub: "Prix de base, frais & promotions", icon: "pricetag", color: Colors.accent, route: "/(admin)/more/tariffs" },
    ],
  },
  {
    title: "Qualité & Support",
    items: [
      { label: "Avis & Évaluations", sub: "Modérer les avis clients", icon: "star", color: "#F59E0B", route: "/(admin)/more/reviews" },
      { label: "Support client", sub: "Tickets & litiges", icon: "headset", color: Colors.success, route: "/(admin)/more/support" },
    ],
  },
  {
    title: "Communication",
    items: [
      { label: "Notifications", sub: "Envoyer des messages", icon: "notifications", color: "#8B5CF6", route: "/(admin)/more/notifications" },
    ],
  },
  {
    title: "Configuration",
    items: [
      { label: "Paramètres", sub: "Devise, zones, paiements", icon: "settings", color: "#EC4899", route: "/(admin)/more/settings" },
    ],
  },
];

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { logout, user } = useAuth();

  const navigate = (route: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route as any);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 16 }]}>
        <View style={styles.profileRow}>
          <View style={styles.profileAvatar}>
            <Ionicons name="shield-checkmark" size={28} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.profileName}>Administrateur</Text>
            <Text style={styles.profileRole}>@{user?.username} · Super Admin</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100, gap: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {MENU_SECTIONS.map((section) => (
          <View key={section.title}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, idx) => (
                <Pressable
                  key={item.label}
                  style={({ pressed }) => [
                    styles.menuItem,
                    idx < section.items.length - 1 && styles.menuItemBorder,
                    { opacity: pressed ? 0.8 : 1 },
                  ]}
                  onPress={() => navigate(item.route)}
                >
                  <View style={[styles.menuIcon, { backgroundColor: item.color + "18" }]}>
                    <Ionicons name={item.icon as any} size={22} color={item.color} />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuSub}>{item.sub}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.light.textTertiary} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable
          style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.8 : 1 }]}
          onPress={async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await logout();
            router.replace("/login");
          }}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </Pressable>

        <Text style={styles.version}>AlloService v1.0.0 · Côte d'Ivoire</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  profileAvatar: {
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: "rgba(249,115,22,0.15)",
    borderWidth: 2, borderColor: "rgba(249,115,22,0.3)",
    alignItems: "center", justifyContent: "center",
  },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  profileRole: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textTertiary, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8, marginTop: 12, paddingHorizontal: 4 },
  sectionCard: { backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  menuIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  menuSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, marginTop: 2 },
  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    backgroundColor: Colors.error + "12", borderRadius: 14, padding: 16, marginTop: 8,
  },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.error },
  version: { textAlign: "center", fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 8 },
});
