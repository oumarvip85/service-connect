import { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { getCategoryById, getServicesByCategory, ServiceItem } from "@/constants/services-data";
import { getApprovedCustomServicesByCategory, ApprovedCustomService } from "@/lib/custom-services";
import Colors from "@/constants/colors";

export default function ServicesScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [customServices, setCustomServices] = useState<ApprovedCustomService[]>([]);

  const category = getCategoryById(categoryId ?? "");
  const staticServices = getServicesByCategory(categoryId ?? "");

  useEffect(() => {
    if (categoryId) {
      getApprovedCustomServicesByCategory(categoryId).then(setCustomServices);
    }
  }, [categoryId]);

  const allServices: Array<ServiceItem | (ApprovedCustomService & { basePrice: string })> = [
    ...staticServices,
    ...customServices,
  ];

  if (!category) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Catégorie introuvable</Text>
      </View>
    );
  }

  const handleServicePress = (serviceId: string, serviceName: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    router.push({
      pathname: "/(client)/new-order",
      params: {
        category: category.id,
        categoryLabel: category.label,
        serviceId,
        serviceLabel: serviceName,
      },
    });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[category.color, category.color + "CC"]}
        style={[styles.header, { paddingTop: topPad + 12 }]}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerIcon}>
              <Ionicons name={category.icon as any} size={28} color={category.color} />
            </View>
            <Text style={styles.headerTitle}>{category.label}</Text>
            <Text style={styles.headerSub}>
              {allServices.length} service{allServices.length > 1 ? "s" : ""} disponible{allServices.length > 1 ? "s" : ""}
            </Text>
          </View>
          <View style={{ width: 38 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!user && (
          <View style={styles.guestBanner}>
            <Ionicons name="information-circle" size={18} color={Colors.primary} />
            <Text style={styles.guestBannerText}>Connectez-vous pour réserver</Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.guestBannerLink}>Connexion</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionTitle}>Choisissez une prestation</Text>

        <View style={styles.servicesList}>
          {allServices.map((svc, idx) => {
            const isCustom = "approvedAt" in svc;
            return (
              <TouchableOpacity
                key={svc.id}
                style={[styles.serviceCard, idx < allServices.length - 1 && styles.serviceCardBorder]}
                onPress={() => handleServicePress(svc.id, svc.name)}
                activeOpacity={0.7}
              >
                <View style={[styles.serviceIcon, { backgroundColor: category.color + "20" }]}>
                  <Ionicons name={category.icon as any} size={20} color={category.color} />
                </View>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceNameRow}>
                    <Text style={styles.serviceName}>{svc.name}</Text>
                    {isCustom && (
                      <View style={styles.newBadge}>
                        <Text style={styles.newBadgeText}>Nouveau</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.servicePrice}>À partir de {svc.basePrice} FCFA</Text>
                </View>
                <View style={[styles.reserveBtn, { backgroundColor: category.color }]}>
                  <Text style={styles.reserveBtnText}>Réserver</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
          <Text style={styles.infoText}>Tous nos prestataires sont vérifiés et notés par nos clients</Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 24 },
  headerTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(0,0,0,0.2)", alignItems: "center", justifyContent: "center", marginTop: 4 },
  headerCenter: { flex: 1, alignItems: "center", paddingHorizontal: 12 },
  headerIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#FFF", marginBottom: 4 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.85)" },
  content: { flex: 1 },
  guestBanner: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary + "15", borderRadius: 12, marginHorizontal: 16, marginTop: 16, padding: 12, gap: 8 },
  guestBannerText: { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: "500" },
  guestBannerLink: { fontSize: 13, color: Colors.primary, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginHorizontal: 16, marginTop: 20, marginBottom: 12 },
  servicesList: { marginHorizontal: 16, backgroundColor: "#FFF", borderRadius: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2, overflow: "hidden" },
  serviceCard: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  serviceCardBorder: { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  serviceIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 12 },
  serviceInfo: { flex: 1 },
  serviceNameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  serviceName: { fontSize: 14, fontWeight: "600", color: "#1F2937", flex: 1 },
  newBadge: { backgroundColor: Colors.primary + "18", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  newBadgeText: { fontSize: 10, fontWeight: "700", color: Colors.primary },
  servicePrice: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  reserveBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  reserveBtnText: { fontSize: 12, fontWeight: "700", color: "#FFF" },
  infoCard: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary + "10", borderRadius: 12, marginHorizontal: 16, marginTop: 20, padding: 14, gap: 10 },
  infoText: { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: "500", lineHeight: 18 },
  errorText: { textAlign: "center", marginTop: 40, fontSize: 16, color: "#6B7280" },
});
