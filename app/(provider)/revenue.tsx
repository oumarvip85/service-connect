import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";

const PERIOD_OPTIONS = [
  { label: "Aujourd'hui", value: "day" },
  { label: "Semaine", value: "week" },
  { label: "Mois", value: "month" },
];

const REVENUE_DATA: Record<string, { total: string; commission: string; net: string; count: number }> = {
  day: { total: "42 000 FCFA", commission: "6 300 FCFA", net: "35 700 FCFA", count: 3 },
  week: { total: "185 000 FCFA", commission: "27 750 FCFA", net: "157 250 FCFA", count: 12 },
  month: { total: "720 000 FCFA", commission: "108 000 FCFA", net: "612 000 FCFA", count: 48 },
};

const TRANSACTIONS = [
  { id: "t1", client: "Kofi Asante", service: "Plomberie", amount: "25 000 FCFA", net: "21 250 FCFA", date: "Aujourd'hui 14:30", paid: true },
  { id: "t2", client: "Aminata Touré", service: "Plomberie", amount: "18 000 FCFA", net: "15 300 FCFA", date: "Aujourd'hui 10:00", paid: true },
  { id: "t3", client: "Mamadou Coulibaly", service: "Plomberie", amount: "35 000 FCFA", net: "29 750 FCFA", date: "Hier 15:00", paid: false },
  { id: "t4", client: "Patrice Gnaly", service: "Plomberie", amount: "30 000 FCFA", net: "25 500 FCFA", date: "Hier 09:30", paid: true },
  { id: "t5", client: "Rosine Akré", service: "Plomberie", amount: "22 000 FCFA", net: "18 700 FCFA", date: "05/03/2025", paid: true },
];

export default function RevenueScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  const data = REVENUE_DATA[period];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={styles.headerTitle}>Mes Revenus</Text>

        <View style={styles.periodRow}>
          {PERIOD_OPTIONS.map((p) => (
            <Pressable key={p.value} style={[styles.periodBtn, period === p.value && styles.periodBtnActive]} onPress={() => setPeriod(p.value as any)}>
              <Text style={[styles.periodText, period === p.value && styles.periodTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Revenus nets ({PERIOD_OPTIONS.find(p => p.value === period)?.label.toLowerCase()})</Text>
          <Text style={styles.totalAmount}>{data.net}</Text>
          <Text style={styles.totalMissions}>{data.count} missions réalisées</Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Brut</Text>
            <Text style={styles.statValue}>{data.total}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.error + "10", borderColor: Colors.error + "30" }]}>
            <Text style={[styles.statLabel, { color: Colors.error }]}>Commission (15%)</Text>
            <Text style={[styles.statValue, { color: Colors.error }]}>{data.commission}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.success + "10", borderColor: Colors.success + "30" }]}>
            <Text style={[styles.statLabel, { color: Colors.success }]}>Net perçu</Text>
            <Text style={[styles.statValue, { color: Colors.success }]}>{data.net}</Text>
          </View>
        </View>

        <Pressable style={styles.withdrawCard} onPress={() => router.push("/(provider)/more/withdrawal")}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.withdrawGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <View style={styles.withdrawLeft}>
              <Ionicons name="arrow-up-circle" size={24} color="#fff" />
              <View>
                <Text style={styles.withdrawTitle}>Demande de retrait</Text>
                <Text style={styles.withdrawSub}>Solde disponible : 157 250 FCFA</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dernières transactions</Text>
          {TRANSACTIONS.map((tx) => (
            <View key={tx.id} style={styles.txCard}>
              <View style={styles.txLeft}>
                <View style={styles.txAvatar}>
                  <Text style={styles.txAvatarText}>{tx.client[0]}</Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txClient}>{tx.client}</Text>
                  <Text style={styles.txService}>{tx.service}</Text>
                  <Text style={styles.txDate}>{tx.date}</Text>
                </View>
              </View>
              <View style={styles.txRight}>
                <Text style={styles.txAmount}>+{tx.net}</Text>
                <View style={[styles.txStatus, { backgroundColor: tx.paid ? Colors.success + "15" : Colors.warning + "15" }]}>
                  <Text style={[styles.txStatusText, { color: tx.paid ? Colors.success : Colors.warning }]}>
                    {tx.paid ? "Payé" : "En attente"}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.commissionInfo}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.info} />
          <Text style={styles.commissionText}>
            AlloService prélève une commission de 15% sur chaque mission réalisée. Le reste est versé sur votre compte.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  periodRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 4, gap: 4 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: "center" },
  periodBtnActive: { backgroundColor: "#fff" },
  periodText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.6)" },
  periodTextActive: { color: Colors.navy, fontFamily: "Inter_700Bold" },
  totalCard: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 16, gap: 4, alignItems: "center" },
  totalLabel: { fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" },
  totalAmount: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#fff" },
  totalMissions: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  content: { padding: 16, gap: 16 },
  statsRow: { gap: 8 },
  statCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: Colors.light.border },
  statLabel: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_500Medium" },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text, marginTop: 4 },
  withdrawCard: { borderRadius: 16, overflow: "hidden" },
  withdrawGrad: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  withdrawLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  withdrawTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  withdrawSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", marginTop: 2 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  txCard: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.light.border },
  txLeft: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  txAvatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  txAvatarText: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.primary },
  txInfo: { gap: 2 },
  txClient: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  txService: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  txDate: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  txRight: { alignItems: "flex-end", gap: 6 },
  txAmount: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.success },
  txStatus: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  txStatusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  commissionInfo: { flexDirection: "row", gap: 10, backgroundColor: Colors.info + "10", borderRadius: 12, padding: 14, alignItems: "flex-start" },
  commissionText: { flex: 1, fontSize: 12, color: Colors.info, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
