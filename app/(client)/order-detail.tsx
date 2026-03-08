import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import Colors from "@/constants/colors";
import NativeMap from "@/components/NativeMap";

const ZONE_COORDS: Record<string, { latitude: number; longitude: number }> = {
  Cocody: { latitude: 5.3500, longitude: -3.9833 },
  Plateau: { latitude: 5.3167, longitude: -4.0333 },
  Yopougon: { latitude: 5.3667, longitude: -4.1000 },
  Adjamé: { latitude: 5.3667, longitude: -4.0333 },
  Abobo: { latitude: 5.4333, longitude: -4.0167 },
  Marcory: { latitude: 5.2833, longitude: -4.0167 },
  Treichville: { latitude: 5.2833, longitude: -4.0000 },
  Koumassi: { latitude: 5.2833, longitude: -3.9667 },
  "Port-Bouet": { latitude: 5.2500, longitude: -3.9167 },
  Bingerville: { latitude: 5.3667, longitude: -3.8833 },
};

const STATUS_STEPS = [
  { key: "pending", label: "Demande envoyée", sub: "En attente d'un prestataire" },
  { key: "accepted", label: "Prestataire trouvé", sub: "Votre demande a été acceptée" },
  { key: "en_route", label: "Prestataire en route", sub: "Il arrive vers vous" },
  { key: "in_progress", label: "Prestation en cours", sub: "Le prestataire est chez vous" },
  { key: "completed", label: "Terminé", sub: "Service effectué avec succès" },
];

const MOCK_DETAIL = {
  id: "o1",
  categoryLabel: "Plomberie",
  description: "Fuite d'eau sous l'évier de la cuisine",
  address: "Riviera 3, Rue des Bougainvilliers",
  zone: "Cocody",
  scheduledTime: "08/03/2026 à 14:00",
  estimatedPrice: "15 000 FCFA",
  status: "in_progress" as const,
  createdAt: "08/03/2026 09:30",
  providerName: "Koné Abdoulaye",
  providerPhone: "+225 07 12 34 56",
  providerService: "Plombier certifié",
  providerRating: 4.9,
  providerReviews: 87,
};

export default function OrderDetail() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const order = MOCK_DETAIL;
  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const zoneCoord = ZONE_COORDS[order.zone] ?? ZONE_COORDS["Cocody"];

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Commande #{order.id}</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Suivi en temps réel</Text>
          {STATUS_STEPS.map((step, i) => {
            const isDone = i < currentStepIdx;
            const isCurrent = i === currentStepIdx;
            const isUpcoming = i > currentStepIdx;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View style={[
                    styles.stepCircle,
                    isDone && styles.stepCircleDone,
                    isCurrent && styles.stepCircleCurrent,
                    isUpcoming && styles.stepCircleUpcoming,
                  ]}>
                    {isDone ? (
                      <Ionicons name="checkmark" size={14} color="#FFF" />
                    ) : (
                      <View style={[styles.stepDot, isCurrent && styles.stepDotCurrent]} />
                    )}
                  </View>
                  {i < STATUS_STEPS.length - 1 && (
                    <View style={[styles.stepLine, isDone && styles.stepLineDone]} />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepLabel, isUpcoming && styles.stepLabelUpcoming]}>{step.label}</Text>
                  <Text style={[styles.stepSub, isUpcoming && styles.stepSubUpcoming]}>{step.sub}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.mapCard}>
          <View style={styles.mapCardHeader}>
            <Ionicons name="location" size={16} color={Colors.primary} />
            <Text style={styles.mapCardTitle}>Localisation</Text>
            <Text style={styles.mapCardZone}>{order.zone}</Text>
          </View>
          <NativeMap
            latitude={zoneCoord.latitude}
            longitude={zoneCoord.longitude}
            title={order.address}
            subtitle={order.zone}
            providerLatitude={order.providerName ? zoneCoord.latitude + 0.005 : undefined}
            providerLongitude={order.providerName ? zoneCoord.longitude + 0.004 : undefined}
            providerTitle={order.providerName ?? undefined}
            height={180}
          />
          <View style={styles.mapLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
              <Text style={styles.legendText}>Votre adresse</Text>
            </View>
            {order.providerName && (
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: "#10B981" }]} />
                <Text style={styles.legendText}>Prestataire</Text>
              </View>
            )}
          </View>
        </View>

        {order.providerName && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Votre prestataire</Text>
            <View style={styles.providerRow}>
              <View style={styles.providerAvatar}>
                <Text style={styles.providerAvatarText}>{order.providerName.charAt(0)}</Text>
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>{order.providerName}</Text>
                <Text style={styles.providerService}>{order.providerService}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color="#F59E0B" />
                  <Text style={styles.ratingText}>{order.providerRating} ({order.providerReviews} avis)</Text>
                </View>
              </View>
              <View style={styles.contactBtns}>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => Linking.openURL(`tel:${order.providerPhone}`)}
                >
                  <Ionicons name="call" size={20} color={Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => router.push("/(client)/messages")}
                >
                  <Ionicons name="chatbubble" size={20} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Détails de la commande</Text>
          <View style={styles.detailRow}>
            <Ionicons name="briefcase-outline" size={16} color="#9CA3AF" />
            <Text style={styles.detailKey}>Service</Text>
            <Text style={styles.detailVal}>{order.categoryLabel}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color="#9CA3AF" />
            <Text style={styles.detailKey}>Adresse</Text>
            <Text style={styles.detailVal} numberOfLines={2}>{order.address}, {order.zone}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color="#9CA3AF" />
            <Text style={styles.detailKey}>Horaire</Text>
            <Text style={styles.detailVal}>{order.scheduledTime}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="document-text-outline" size={16} color="#9CA3AF" />
            <Text style={styles.detailKey}>Description</Text>
            <Text style={styles.detailVal} numberOfLines={3}>{order.description}</Text>
          </View>
          <View style={[styles.detailRow, styles.detailRowTotal]}>
            <Ionicons name="wallet-outline" size={16} color={Colors.primary} />
            <Text style={[styles.detailKey, { color: Colors.primary }]}>Prix estimé</Text>
            <Text style={[styles.detailVal, styles.detailValTotal]}>{order.estimatedPrice}</Text>
          </View>
        </View>

        {order.status === "completed" && (
          <TouchableOpacity
            style={styles.reviewBtn}
            onPress={() => router.push({ pathname: "/(client)/review", params: { orderId: order.id } })}
          >
            <Ionicons name="star" size={20} color={Colors.primary} />
            <Text style={styles.reviewBtnText}>Évaluer le prestataire</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
          </TouchableOpacity>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  body: { flex: 1 },
  card: { backgroundColor: "#FFF", borderRadius: 16, margin: 16, marginBottom: 0, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginBottom: 16 },
  mapCard: { backgroundColor: "#FFF", borderRadius: 16, margin: 16, marginBottom: 0, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  mapCardHeader: { flexDirection: "row", alignItems: "center", gap: 6, padding: 14, paddingBottom: 10 },
  mapCardTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937", flex: 1 },
  mapCardZone: { fontSize: 12, fontWeight: "600", color: Colors.primary, backgroundColor: Colors.primary + "15", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  map: { width: "100%", height: 180 },
  mapLegend: { flexDirection: "row", gap: 16, paddingHorizontal: 14, paddingVertical: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: "#6B7280", fontWeight: "500" },
  stepRow: { flexDirection: "row", marginBottom: 4 },
  stepLeft: { alignItems: "center", marginRight: 14, width: 28 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#E5E7EB", alignItems: "center", justifyContent: "center" },
  stepCircleDone: { backgroundColor: "#10B981" },
  stepCircleCurrent: { backgroundColor: Colors.primary, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 4 },
  stepCircleUpcoming: { backgroundColor: "#F3F4F6", borderWidth: 2, borderColor: "#E5E7EB" },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#D1D5DB" },
  stepDotCurrent: { backgroundColor: "#FFF" },
  stepLine: { width: 2, flex: 1, backgroundColor: "#E5E7EB", marginVertical: 2 },
  stepLineDone: { backgroundColor: "#10B981" },
  stepContent: { flex: 1, paddingBottom: 16 },
  stepLabel: { fontSize: 14, fontWeight: "700", color: "#1F2937" },
  stepLabelUpcoming: { color: "#9CA3AF" },
  stepSub: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  stepSubUpcoming: { color: "#D1D5DB" },
  providerRow: { flexDirection: "row", alignItems: "center" },
  providerAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center", marginRight: 12 },
  providerAvatarText: { fontSize: 20, fontWeight: "700", color: Colors.primary },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  providerService: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  ratingText: { fontSize: 12, color: "#6B7280" },
  contactBtns: { flexDirection: "column", gap: 8 },
  contactBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  detailRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  detailRowTotal: { borderBottomWidth: 0, marginTop: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#F3F4F6" },
  detailKey: { fontSize: 13, color: "#6B7280", width: 80 },
  detailVal: { flex: 1, fontSize: 13, fontWeight: "600", color: "#1F2937", textAlign: "right" },
  detailValTotal: { fontSize: 16, fontWeight: "700", color: Colors.primary },
  reviewBtn: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFF", borderRadius: 16, margin: 16, marginBottom: 0, padding: 16, borderWidth: 1.5, borderColor: Colors.primary },
  reviewBtnText: { flex: 1, fontSize: 15, fontWeight: "700", color: Colors.primary },
});
