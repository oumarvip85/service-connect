import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { SERVICE_CATEGORIES } from "@/constants/services-data";
import Colors from "@/constants/colors";

const ZONES = ["Tout Abidjan", "Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo", "Marcory", "Treichville", "Koumassi", "Port-Bouet"];

function AuthWall({ message }: { message: string }) {
  return (
    <View style={styles.wallContainer}>
      <View style={styles.wallCard}>
        <Ionicons name="lock-closed" size={40} color={Colors.primary} />
        <Text style={styles.wallTitle}>Connexion requise</Text>
        <Text style={styles.wallText}>{message}</Text>
        <TouchableOpacity style={styles.wallBtn} onPress={() => router.push("/login")}>
          <Text style={styles.wallBtnText}>Se connecter</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.wallBtnOutline} onPress={() => router.push("/register")}>
          <Text style={styles.wallBtnOutlineText}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export { AuthWall };

export default function ClientHome() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("Tout Abidjan");
  const [showZones, setShowZones] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = SERVICE_CATEGORIES.filter((c) =>
    c.label.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleCategoryPress = (catId: string) => {
    router.push({ pathname: "/(client)/services", params: { categoryId: catId } });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.navy, Colors.navyLight]}
        style={[styles.header, { paddingTop: topPad + 12 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>
              {user ? `Bonjour, ${user.firstName}` : "Bienvenue sur AlloService"}
            </Text>
            <Text style={styles.subtitle}>
              {user ? "Que recherchez-vous ?" : "Parcourez nos services"}
            </Text>
          </View>
          {user ? (
            <TouchableOpacity onPress={() => router.push("/(client)/notifications")}>
              <View style={styles.notifBtn}>
                <Ionicons name="notifications" size={22} color="#FFF" />
                <View style={styles.notifDot} />
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.loginBtn} onPress={() => router.push("/login")}>
              <Text style={styles.loginBtnText}>Connexion</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher une catégorie..."
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.zoneBtn} onPress={() => setShowZones(!showZones)}>
            <Ionicons name="location" size={14} color={Colors.primary} />
            <Text style={styles.zoneBtnText} numberOfLines={1}>{selectedZone}</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {showZones && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.zonesRow}>
            {ZONES.map((z) => (
              <TouchableOpacity
                key={z}
                style={[styles.zoneChip, selectedZone === z && styles.zoneChipActive]}
                onPress={() => { setSelectedZone(z); setShowZones(false); }}
              >
                <Text style={[styles.zoneChipText, selectedZone === z && styles.zoneChipTextActive]}>{z}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!user && (
          <View style={styles.guestBanner}>
            <Ionicons name="information-circle" size={18} color={Colors.primary} />
            <Text style={styles.guestBannerText}>
              Connectez-vous pour passer une commande
            </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.guestBannerLink}>Connexion</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nos catégories</Text>
          <Text style={styles.sectionCount}>{filtered.length} catégorie{filtered.length > 1 ? "s" : ""}</Text>
        </View>

        <View style={styles.categoriesGrid}>
          {filtered.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.catCard}
              onPress={() => handleCategoryPress(cat.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.catIcon, { backgroundColor: cat.color + "20" }]}>
                <Ionicons name={cat.icon as any} size={26} color={cat.color} />
              </View>
              <Text style={styles.catLabel}>{cat.label}</Text>
              <Text style={styles.catDesc}>{cat.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={36} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptyText}>Essayez avec un autre mot-clé</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  greeting: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  notifBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  notifDot: { position: "absolute", top: 6, right: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: "#EF4444", borderWidth: 1.5, borderColor: Colors.navy },
  loginBtn: { backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  loginBtnText: { color: "#FFF", fontWeight: "600", fontSize: 13 },
  searchRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  searchBox: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#1F2937" },
  zoneBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 10, gap: 4, maxWidth: 110 },
  zoneBtnText: { fontSize: 11, color: Colors.primary, fontWeight: "600", flex: 1 },
  zonesRow: { marginTop: 10 },
  zoneChip: { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  zoneChipActive: { backgroundColor: Colors.primary },
  zoneChipText: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontWeight: "500" },
  zoneChipTextActive: { color: "#FFF" },
  content: { flex: 1 },
  guestBanner: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary + "15", borderRadius: 12, marginHorizontal: 16, marginTop: 16, padding: 12, gap: 8 },
  guestBannerText: { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: "500" },
  guestBannerLink: { fontSize: 13, color: Colors.primary, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginHorizontal: 16, marginTop: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
  sectionCount: { fontSize: 12, color: Colors.primary, fontWeight: "600" },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, gap: 10 },
  catCard: { width: "30%", backgroundColor: "#FFF", borderRadius: 14, padding: 12, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  catIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  catLabel: { fontSize: 12, fontWeight: "700", color: "#1F2937", textAlign: "center" },
  catDesc: { fontSize: 10, color: "#6B7280", textAlign: "center", marginTop: 2 },
  emptyState: { alignItems: "center", marginTop: 48, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151" },
  emptyText: { fontSize: 13, color: "#9CA3AF" },
  wallContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  wallCard: { backgroundColor: "#FFF", borderRadius: 20, padding: 32, alignItems: "center", gap: 12, width: "100%", maxWidth: 340 },
  wallTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937" },
  wallText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  wallBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  wallBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
  wallBtnOutline: { borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  wallBtnOutlineText: { fontSize: 15, fontWeight: "600", color: Colors.primary },
});
