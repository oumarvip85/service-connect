import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type TxType = "paiement" | "commission" | "retrait" | "remboursement";
type TxStatus = "complété" | "en_attente" | "échoué";

interface Transaction {
  id: string;
  type: TxType;
  user: string;
  amount: string;
  date: string;
  status: TxStatus;
  method: string;
}

const TRANSACTIONS: Transaction[] = [
  { id: "TX-9821", type: "paiement", user: "Konan Yao", amount: "+25 000 FCFA", date: "07 Mar 2025", status: "complété", method: "Wave CI" },
  { id: "TX-9820", type: "commission", user: "AlloService", amount: "+2 500 FCFA", date: "07 Mar 2025", status: "complété", method: "Automatique" },
  { id: "TX-9819", type: "retrait", user: "Ibrahim Sanogo", amount: "-22 500 FCFA", date: "07 Mar 2025", status: "en_attente", method: "MTN MoMo" },
  { id: "TX-9818", type: "paiement", user: "Aminata Diallo", amount: "+8 000 FCFA", date: "07 Mar 2025", status: "complété", method: "Orange Money" },
  { id: "TX-9817", type: "remboursement", user: "Fatou Traoré", amount: "-3 500 FCFA", date: "06 Mar 2025", status: "complété", method: "Wave CI" },
  { id: "TX-9816", type: "commission", user: "AlloService", amount: "+800 FCFA", date: "06 Mar 2025", status: "complété", method: "Automatique" },
  { id: "TX-9815", type: "retrait", user: "Moussa Bakayoko", amount: "-18 000 FCFA", date: "06 Mar 2025", status: "échoué", method: "MTN MoMo" },
  { id: "TX-9814", type: "paiement", user: "Jean Kouassi", amount: "+22 000 FCFA", date: "05 Mar 2025", status: "complété", method: "Carte Bancaire" },
  { id: "TX-9813", type: "retrait", user: "Jean-Baptiste Kouassi", amount: "-19 800 FCFA", date: "05 Mar 2025", status: "complété", method: "Wave CI" },
];

const TYPE_CONFIG: Record<TxType, { color: string; icon: string; label: string }> = {
  paiement: { color: Colors.success, icon: "arrow-down-circle", label: "Paiement" },
  commission: { color: Colors.primary, icon: "trending-up", label: "Commission" },
  retrait: { color: Colors.warning, icon: "arrow-up-circle", label: "Retrait" },
  remboursement: { color: Colors.error, icon: "refresh-circle", label: "Remboursement" },
};

const STATUS_CONFIG: Record<TxStatus, { color: string }> = {
  "complété": { color: Colors.success },
  "en_attente": { color: Colors.warning },
  "échoué": { color: Colors.error },
};

const SUMMARY = [
  { label: "Revenus ce mois", value: "2 845 000 FCFA", icon: "cash", color: Colors.success },
  { label: "Commissions", value: "284 500 FCFA", icon: "trending-up", color: Colors.primary },
  { label: "Retraits en attente", value: "156 300 FCFA", icon: "time", color: Colors.warning },
  { label: "Remboursements", value: "12 500 FCFA", icon: "refresh", color: Colors.error },
];

export default function PaymentsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const renderTx = ({ item }: { item: Transaction }) => {
    const tc = TYPE_CONFIG[item.type];
    const sc = STATUS_CONFIG[item.status];
    const isPositive = item.amount.startsWith("+");
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={[styles.txIcon, { backgroundColor: tc.color + "18" }]}>
          <Ionicons name={tc.icon as any} size={22} color={tc.color} />
        </View>
        <View style={styles.txInfo}>
          <View style={styles.txRow}>
            <Text style={styles.txId}>{item.id}</Text>
            <Text style={[styles.txAmount, { color: isPositive ? Colors.success : Colors.error }]}>{item.amount}</Text>
          </View>
          <View style={styles.txRow}>
            <Text style={styles.txUser}>{item.user}</Text>
            <View style={[styles.statusDot, { backgroundColor: sc.color }]} />
          </View>
          <View style={styles.txRow}>
            <Text style={styles.txMeta}>{tc.label} · {item.method}</Text>
            <Text style={styles.txDate}>{item.date}</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Text style={styles.headerTitle}>Paiements</Text>
        <Text style={styles.headerSub}>Transactions & commissions</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }}>
          <View style={{ flexDirection: "row", gap: 12, paddingRight: 4 }}>
            {SUMMARY.map((s) => (
              <View key={s.label} style={styles.summaryCard}>
                <View style={[styles.summaryIcon, { backgroundColor: s.color + "20" }]}>
                  <Ionicons name={s.icon as any} size={18} color={s.color} />
                </View>
                <Text style={styles.summaryValue}>{s.value}</Text>
                <Text style={styles.summaryLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </LinearGradient>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Toutes les transactions</Text>
        <Text style={styles.listCount}>{TRANSACTIONS.length}</Text>
      </View>

      <FlatList
        data={TRANSACTIONS} keyExtractor={(i) => i.id} renderItem={renderTx}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100, gap: 10 }}
      />

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (() => {
              const tc = TYPE_CONFIG[selected.type];
              const sc = STATUS_CONFIG[selected.status];
              const isPositive = selected.amount.startsWith("+");
              return (
                <>
                  <View style={styles.sheetHandle} />
                  <View style={styles.sheetCenter}>
                    <View style={[styles.sheetIcon, { backgroundColor: tc.color + "18" }]}>
                      <Ionicons name={tc.icon as any} size={32} color={tc.color} />
                    </View>
                    <Text style={[styles.sheetAmount, { color: isPositive ? Colors.success : Colors.error }]}>{selected.amount}</Text>
                    <Text style={styles.sheetId}>{selected.id}</Text>
                  </View>
                  <View style={styles.detailGrid}>
                    {[
                      ["Type", tc.label],
                      ["Utilisateur", selected.user],
                      ["Méthode", selected.method],
                      ["Date", selected.date],
                      ["Statut", selected.status],
                    ].map(([label, value]) => (
                      <View key={label} style={styles.detailRow}>
                        <Text style={styles.detailLabel}>{label}</Text>
                        <Text style={[styles.detailValue, label === "Statut" && { color: sc.color }]}>{value}</Text>
                      </View>
                    ))}
                  </View>
                  {selected.type === "retrait" && selected.status === "en_attente" && (
                    <View style={styles.sheetActions}>
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]}>
                        <Ionicons name="checkmark-circle-outline" size={18} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Valider</Text>
                      </Pressable>
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]}>
                        <Ionicons name="close-circle-outline" size={18} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Rejeter</Text>
                      </Pressable>
                    </View>
                  )}
                </>
              );
            })()}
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
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2 },
  summaryCard: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 14, padding: 14, gap: 4, width: 160 },
  summaryIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  summaryValue: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  summaryLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.5)" },
  listHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  listTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  listCount: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, alignItems: "center", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  txIcon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  txInfo: { flex: 1, gap: 4 },
  txRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  txId: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  txAmount: { fontSize: 15, fontFamily: "Inter_700Bold" },
  txUser: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  txMeta: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  txDate: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetCenter: { alignItems: "center", gap: 8 },
  sheetIcon: { width: 64, height: 64, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  sheetAmount: { fontSize: 28, fontFamily: "Inter_700Bold" },
  sheetId: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailGrid: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  detailLabel: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_600SemiBold" },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
