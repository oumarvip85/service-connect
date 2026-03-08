import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Image,
} from "react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

interface MenuItem {
  icon: string;
  label: string;
  sub?: string;
  onPress: () => void;
  danger?: boolean;
  badge?: string;
}

export default function Profile() {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!user) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.hero, { paddingTop: topPad + 12 }]}>
          <View style={styles.guestAvatar}>
            <Ionicons name="person" size={40} color="rgba(255,255,255,0.5)" />
          </View>
          <Text style={styles.guestTitle}>Mon Profil</Text>
          <Text style={styles.guestSub}>Connectez-vous pour accéder à votre compte</Text>
          <TouchableOpacity style={styles.guestLoginBtn} onPress={() => router.push("/login")}>
            <Text style={styles.guestLoginText}>Se connecter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.guestRegBtn} onPress={() => router.push("/register")}>
            <Text style={styles.guestRegText}>Créer un compte</Text>
          </TouchableOpacity>
        </LinearGradient>
        <ScrollView style={styles.guestInfoArea}>
          <Text style={styles.guestInfoTitle}>Pourquoi créer un compte ?</Text>
          {[
            { icon: "calendar", text: "Suivre vos commandes en temps réel" },
            { icon: "chatbubble", text: "Communiquer avec vos prestataires" },
            { icon: "location", text: "Sauvegarder vos adresses" },
            { icon: "wallet", text: "Gérer vos paiements et factures" },
            { icon: "star", text: "Évaluer et être recontacté par les meilleurs" },
          ].map((item, i) => (
            <View key={i} style={styles.guestInfoRow}>
              <View style={styles.guestInfoIcon}>
                <Ionicons name={item.icon as any} size={20} color={Colors.primary} />
              </View>
              <Text style={styles.guestInfoText}>{item.text}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const menuSections: { title: string; items: MenuItem[] }[] = [
    {
      title: "Compte",
      items: [
        { icon: "person-outline", label: "Modifier le profil", sub: `${user.firstName} ${user.lastName}`, onPress: () => router.push("/(client)/profile-edit") },
        { icon: "location-outline", label: "Mes adresses", sub: "Maison, Bureau...", onPress: () => router.push("/(client)/addresses") },
        { icon: "call-outline", label: "Téléphone", sub: user.phone, onPress: () => router.push("/(client)/profile-edit") },
        { icon: "mail-outline", label: "Email", sub: user.email || "Non renseigné", onPress: () => router.push("/(client)/profile-edit") },
      ],
    },
    {
      title: "Services",
      items: [
        { icon: "receipt-outline", label: "Historique des commandes", onPress: () => router.push("/(client)/orders") },
        { icon: "wallet-outline", label: "Paiements", onPress: () => router.push("/(client)/payment-history") },
        { icon: "notifications-outline", label: "Notifications", badge: "3", onPress: () => router.push("/(client)/notifications") },
      ],
    },
    {
      title: "Support",
      items: [
        { icon: "help-circle-outline", label: "Aide & Support", onPress: () => router.push("/(client)/support") },
        { icon: "document-text-outline", label: "Conditions d'utilisation", onPress: () => {} },
        { icon: "shield-checkmark-outline", label: "Politique de confidentialité", onPress: () => {} },
      ],
    },
    {
      title: "",
      items: [
        { icon: "log-out-outline", label: "Se déconnecter", onPress: () => setConfirmLogout(true), danger: true },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.hero, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity style={styles.avatarWrap} onPress={() => router.push("/(client)/profile-edit")} activeOpacity={0.85}>
          {user.profilePhoto ? (
            <Image source={{ uri: user.profilePhoto }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.firstName.charAt(0)}{user.lastName.charAt(0)}</Text>
            </View>
          )}
          <View style={styles.avatarEdit}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>
        <Text style={styles.userName}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.userPhone}>{user.phone}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>12</Text>
            <Text style={styles.statLabel}>Commandes</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>8</Text>
            <Text style={styles.statLabel}>Terminées</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>4.8</Text>
            <Text style={styles.statLabel}>Ma note</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {menuSections.map((section, si) => (
          <View key={si} style={styles.section}>
            {section.title ? <Text style={styles.sectionTitle}>{section.title}</Text> : null}
            <View style={styles.sectionCard}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.menuItem, ii < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={item.onPress}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuIcon, item.danger && styles.menuIconDanger]}>
                    <Ionicons name={item.icon as any} size={20} color={item.danger ? "#EF4444" : Colors.primary} />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={[styles.menuLabel, item.danger && styles.menuLabelDanger]}>{item.label}</Text>
                    {item.sub && <Text style={styles.menuSub} numberOfLines={1}>{item.sub}</Text>}
                  </View>
                  <View style={styles.menuRight}>
                    {item.badge && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    )}
                    {!item.danger && <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <Text style={styles.version}>AlloService v1.0 • Abidjan, Côte d'Ivoire</Text>
        <View style={{ height: 16 }} />
      </ScrollView>

      {confirmLogout && (
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmSheet}>
            <View style={styles.confirmIcon}>
              <Ionicons name="log-out-outline" size={28} color="#EF4444" />
            </View>
            <Text style={styles.confirmTitle}>Se déconnecter</Text>
            <Text style={styles.confirmSub}>Voulez-vous vraiment vous déconnecter de votre compte ?</Text>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleLogout} activeOpacity={0.85}>
              <Text style={styles.confirmBtnText}>Confirmer la déconnexion</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmCancel} onPress={() => setConfirmLogout(false)} activeOpacity={0.7}>
              <Text style={styles.confirmCancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  hero: { alignItems: "center", paddingHorizontal: 24, paddingBottom: 24 },
  avatarWrap: { position: "relative", marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "rgba(255,255,255,0.4)" },
  avatarImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: "rgba(255,255,255,0.4)" },
  avatarText: { fontSize: 28, fontWeight: "700", color: "#FFF" },
  avatarEdit: { position: "absolute", bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#FFF" },
  userName: { fontSize: 20, fontWeight: "700", color: "#FFF" },
  userPhone: { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4, marginBottom: 16 },
  statsRow: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 16, paddingVertical: 12, paddingHorizontal: 24, gap: 20 },
  statItem: { alignItems: "center" },
  statNum: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  statLabel: { fontSize: 10, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  statDiv: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.2)" },
  body: { flex: 1 },
  section: { marginHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 12, fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  sectionCard: { backgroundColor: "#FFF", borderRadius: 16, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  menuItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  menuIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center", marginRight: 12 },
  menuIconDanger: { backgroundColor: "#FEE2E2" },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  menuLabelDanger: { color: "#EF4444" },
  menuSub: { fontSize: 12, color: "#9CA3AF", marginTop: 1 },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: "700", color: "#FFF" },
  version: { textAlign: "center", fontSize: 11, color: "#D1D5DB", marginTop: 24 },
  guestAvatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  guestTitle: { fontSize: 22, fontWeight: "700", color: "#FFF", marginBottom: 6 },
  guestSub: { fontSize: 13, color: "rgba(255,255,255,0.7)", marginBottom: 20, textAlign: "center" },
  guestLoginBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 40, marginBottom: 12, width: "80%" },
  guestLoginText: { textAlign: "center", fontWeight: "700", color: "#FFF", fontSize: 15 },
  guestRegBtn: { borderWidth: 1.5, borderColor: "rgba(255,255,255,0.4)", borderRadius: 14, paddingVertical: 12, paddingHorizontal: 40, width: "80%" },
  guestRegText: { textAlign: "center", fontWeight: "600", color: "#FFF", fontSize: 14 },
  guestInfoArea: { flex: 1, padding: 24 },
  guestInfoTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginBottom: 16 },
  guestInfoRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  guestInfoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  guestInfoText: { fontSize: 14, color: "#374151", flex: 1 },
  confirmOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", zIndex: 100 },
  confirmSheet: { backgroundColor: "#FFF", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, alignItems: "center", paddingBottom: 40 },
  confirmIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  confirmTitle: { fontSize: 20, fontWeight: "700", color: "#1F2937", marginBottom: 8 },
  confirmSub: { fontSize: 14, color: "#6B7280", textAlign: "center", lineHeight: 20, marginBottom: 24 },
  confirmBtn: { width: "100%", backgroundColor: "#EF4444", borderRadius: 14, paddingVertical: 15, alignItems: "center", marginBottom: 10 },
  confirmBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  confirmCancel: { width: "100%", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 14, paddingVertical: 13, alignItems: "center" },
  confirmCancelText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
});
