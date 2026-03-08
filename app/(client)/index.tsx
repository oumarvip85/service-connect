import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, FlatList, Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const SERVICE_CATEGORIES = [
  { id: "plomberie", label: "Plomberie", icon: "water", color: "#3B82F6", description: "Réparations, installations" },
  { id: "electricite", label: "Électricité", icon: "flash", color: "#F59E0B", description: "Pannes, câblages" },
  { id: "menage", label: "Ménage", icon: "sparkles", color: "#10B981", description: "Nettoyage, entretien" },
  { id: "livraison", label: "Livraison", icon: "bicycle", color: "#EF4444", description: "Colis, courses" },
  { id: "reparation", label: "Réparation", icon: "construct", color: "#8B5CF6", description: "Téléphones, appareils" },
  { id: "taxi", label: "Taxi / VTC", icon: "car", color: "#06B6D4", description: "Déplacements" },
  { id: "jardinage", label: "Jardinage", icon: "leaf", color: "#84CC16", description: "Tonte, entretien" },
  { id: "peinture", label: "Peinture", icon: "color-palette", color: "#F97316", description: "Intérieur, extérieur" },
  { id: "garde", label: "Garde enfant", icon: "happy", color: "#EC4899", description: "Baby-sitting" },
  { id: "coiffure", label: "Coiffure", icon: "cut", color: "#6366F1", description: "À domicile" },
  { id: "informatique", label: "Informatique", icon: "laptop", color: "#14B8A6", description: "Dépannage, config." },
  { id: "demenagement", label: "Déménagement", icon: "cube", color: "#A855F7", description: "Transport d'effets" },
];

const FEATURED_PROVIDERS = [
  { id: "p1", name: "Koné Abdoulaye", service: "Plombier", zone: "Cocody", rating: 4.9, reviews: 87, price: "5 000 FCFA/h" },
  { id: "p2", name: "Yao Kouamé", service: "Électricien", zone: "Plateau", rating: 4.8, reviews: 63, price: "6 000 FCFA/h" },
  { id: "p3", name: "Aminata Touré", service: "Ménagère", zone: "Marcory", rating: 5.0, reviews: 45, price: "3 500 FCFA/h" },
  { id: "p4", name: "Ibrahim Coulibaly", service: "Livreur", zone: "Adjamé", rating: 4.7, reviews: 112, price: "1 500 FCFA" },
];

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

  const filtered = SERVICE_CATEGORIES.filter((s) =>
    s.label.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleServicePress = (cat: typeof SERVICE_CATEGORIES[0]) => {
    if (!user) {
      router.push("/login");
      return;
    }
    router.push({ pathname: "/(client)/new-order", params: { category: cat.id, categoryLabel: cat.label } });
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
              placeholder="Rechercher un service..."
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

        <Text style={styles.sectionTitle}>Nos services</Text>
        <View style={styles.categoriesGrid}>
          {filtered.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.catCard}
              onPress={() => handleServicePress(cat)}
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

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Meilleurs prestataires</Text>
          <Text style={styles.sectionSubtitle}>Notés 4.7+</Text>
        </View>

        {FEATURED_PROVIDERS.map((p) => (
          <TouchableOpacity key={p.id} style={styles.providerCard} activeOpacity={0.8}>
            <View style={styles.providerAvatar}>
              <Text style={styles.providerAvatarText}>{p.name.charAt(0)}</Text>
            </View>
            <View style={styles.providerInfo}>
              <Text style={styles.providerName}>{p.name}</Text>
              <Text style={styles.providerService}>{p.service} • {p.zone}</Text>
              <View style={styles.providerMeta}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={styles.providerRating}>{p.rating} ({p.reviews} avis)</Text>
              </View>
            </View>
            <View style={styles.providerPriceWrap}>
              <Text style={styles.providerPrice}>{p.price}</Text>
              <TouchableOpacity
                style={styles.providerBtn}
                onPress={() => {
                  if (!user) { router.push("/login"); return; }
                  router.push({ pathname: "/(client)/new-order", params: { providerId: p.id } });
                }}
              >
                <Text style={styles.providerBtnText}>Réserver</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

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
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginHorizontal: 16, marginTop: 24, marginBottom: 12 },
  sectionSubtitle: { fontSize: 12, color: Colors.primary, fontWeight: "600" },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, gap: 10 },
  catCard: { width: "30%", backgroundColor: "#FFF", borderRadius: 14, padding: 12, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  catIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  catLabel: { fontSize: 12, fontWeight: "700", color: "#1F2937", textAlign: "center" },
  catDesc: { fontSize: 10, color: "#6B7280", textAlign: "center", marginTop: 2 },
  providerCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  providerAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center", marginRight: 12 },
  providerAvatarText: { fontSize: 18, fontWeight: "700", color: Colors.primary },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 14, fontWeight: "700", color: "#1F2937" },
  providerService: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  providerMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  providerRating: { fontSize: 11, color: "#6B7280" },
  providerPriceWrap: { alignItems: "flex-end", gap: 8 },
  providerPrice: { fontSize: 11, fontWeight: "600", color: Colors.primary },
  providerBtn: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  providerBtnText: { fontSize: 12, fontWeight: "600", color: "#FFF" },
  wallContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  wallCard: { backgroundColor: "#FFF", borderRadius: 20, padding: 32, alignItems: "center", gap: 12, width: "100%", maxWidth: 340 },
  wallTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937" },
  wallText: { fontSize: 14, color: "#6B7280", textAlign: "center" },
  wallBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  wallBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
  wallBtnOutline: { borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  wallBtnOutlineText: { fontSize: 15, fontWeight: "600", color: Colors.primary },
});
