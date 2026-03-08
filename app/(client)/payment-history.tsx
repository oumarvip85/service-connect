import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";

interface Payment {
  id: string;
  service: string;
  provider: string;
  amount: string;
  fee: string;
  total: string;
  mode: string;
  status: "completed" | "pending" | "refunded";
  date: string;
}

const MOCK_PAYMENTS: Payment[] = [
  { id: "p1", service: "Plomberie", provider: "Koné Abdoulaye", amount: "13 000 FCFA", fee: "1 950 FCFA", total: "14 950 FCFA", mode: "Wave CI", status: "completed", date: "08/03/2026" },
  { id: "p2", service: "Ménage", provider: "Aminata Touré", amount: "10 000 FCFA", fee: "1 500 FCFA", total: "11 500 FCFA", mode: "Espèces", status: "completed", date: "06/03/2026" },
  { id: "p3", service: "Livraison", provider: "Ibrahim Coulibaly", amount: "3 000 FCFA", fee: "450 FCFA", total: "3 450 FCFA", mode: "Orange Money", status: "refunded", date: "04/03/2026" },
];

const STATUS_MAP = {
  completed: { label: "Payé", color: "#10B981", bg: "#D1FAE5" },
  pending: { label: "En attente", color: "#F59E0B", bg: "#FEF3C7" },
  refunded: { label: "Remboursé", color: "#3B82F6", bg: "#EFF6FF" },
};

const MODE_ICONS: Record<string, string> = {
  "Wave CI": "phone-portrait",
  "Orange Money": "phone-portrait",
  "MTN MoMo": "phone-portrait",
  "Espèces": "cash",
};

export default function PaymentHistory() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const totalPaid = "26 450 FCFA";

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes paiements</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total dépensé ce mois</Text>
          <Text style={styles.totalAmount}>{totalPaid}</Text>
          <Text style={styles.totalSub}>{MOCK_PAYMENTS.length} transaction(s)</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={MOCK_PAYMENTS}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="wallet-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Aucun paiement</Text>
          </View>
        }
        renderItem={({ item }) => {
          const status = STATUS_MAP[item.status];
          return (
            <View style={styles.payCard}>
              <View style={styles.payHeader}>
                <View style={styles.payIconWrap}>
                  <Ionicons name={(MODE_ICONS[item.mode] || "card") as any} size={22} color={Colors.primary} />
                </View>
                <View style={styles.payInfo}>
                  <Text style={styles.payService}>{item.service}</Text>
                  <Text style={styles.payProvider}>{item.provider}</Text>
                  <Text style={styles.payDate}>{item.date}</Text>
                </View>
                <View style={styles.payRight}>
                  <Text style={styles.payTotal}>{item.total}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.payDetails}>
                <View style={styles.payDetailRow}>
                  <Text style={styles.payDetailKey}>Montant service</Text>
                  <Text style={styles.payDetailVal}>{item.amount}</Text>
                </View>
                <View style={styles.payDetailRow}>
                  <Text style={styles.payDetailKey}>Commission (15%)</Text>
                  <Text style={styles.payDetailVal}>{item.fee}</Text>
                </View>
                <View style={styles.payDetailRow}>
                  <Text style={styles.payDetailKey}>Mode de paiement</Text>
                  <Text style={[styles.payDetailVal, { color: Colors.primary }]}>{item.mode}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 24 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  totalCard: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 16, padding: 16, alignItems: "center" },
  totalLabel: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 8 },
  totalAmount: { fontSize: 28, fontWeight: "700", color: "#FFF" },
  totalSub: { fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 4 },
  list: { padding: 16, gap: 12 },
  payCard: { backgroundColor: "#FFF", borderRadius: 16, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  payHeader: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  payIconWrap: { width: 46, height: 46, borderRadius: 14, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  payInfo: { flex: 1 },
  payService: { fontSize: 14, fontWeight: "700", color: "#1F2937" },
  payProvider: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  payDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  payRight: { alignItems: "flex-end", gap: 6 },
  payTotal: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: "700" },
  payDetails: { borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
  payDetailRow: { flexDirection: "row", justifyContent: "space-between" },
  payDetailKey: { fontSize: 12, color: "#9CA3AF" },
  payDetailVal: { fontSize: 12, fontWeight: "600", color: "#374151" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, color: "#9CA3AF" },
});
