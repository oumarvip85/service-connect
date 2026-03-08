import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { getAllOrders, ServiceOrder, formatPaymentMode } from "@/lib/orders";

type TxType = "paiement" | "commission" | "retrait" | "remboursement";
type TxStatus = "complété" | "en_attente" | "échoué";

interface Transaction {
  id: string;
  type: TxType;
  user: string;
  amount: string;
  amountRaw: number;
  date: string;
  status: TxStatus;
  method: string;
  orderId: string;
}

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

function fmt(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

export default function PaymentsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const orders = await getAllOrders();
      const completed = orders.filter((o) => o.status === "completed");
      const txList: Transaction[] = [];

      for (const order of completed) {
        const dateStr = new Date(order.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
        const method = formatPaymentMode(order.paymentMode);
        const totalPrice = order.price ?? 0;
        const commission = Math.round(totalPrice * 0.15);
        const providerShare = totalPrice - commission;

        txList.push({
          id: `TX-${order.id.slice(-4).toUpperCase()}`,
          type: "paiement",
          user: order.clientName || "Client",
          amount: `+${fmt(order.price)}`,
          amountRaw: order.price,
          date: dateStr,
          status: "complété",
          method,
          orderId: order.id,
        });
        txList.push({
          id: `CM-${order.id.slice(-4).toUpperCase()}`,
          type: "commission",
          user: "AlloService",
          amount: `+${fmt(commission)}`,
          amountRaw: commission,
          date: dateStr,
          status: "complété",
          method: "Automatique",
          orderId: order.id,
        });
        txList.push({
          id: `VR-${order.id.slice(-4).toUpperCase()}`,
          type: "retrait",
          user: order.providerName || "Prestataire",
          amount: `-${fmt(providerShare)}`,
          amountRaw: providerShare,
          date: dateStr,
          status: "en_attente",
          method,
          orderId: order.id,
        });
      }

      txList.sort((a, b) => b.orderId.localeCompare(a.orderId));
      setTransactions(txList);
    } catch {
      setTransactions([]);
    }
    setIsLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadTransactions(); }, [loadTransactions]));

  const totalRevenue = transactions.filter((t) => t.type === "paiement").reduce((s, t) => s + t.amountRaw, 0);
  const totalCommissions = transactions.filter((t) => t.type === "commission").reduce((s, t) => s + t.amountRaw, 0);
  const pendingWithdrawals = transactions.filter((t) => t.type === "retrait" && t.status === "en_attente").reduce((s, t) => s + t.amountRaw, 0);

  const SUMMARY = [
    { label: "Revenus totaux", value: fmt(totalRevenue), icon: "cash", color: Colors.success },
    { label: "Commissions (15%)", value: fmt(totalCommissions), icon: "trending-up", color: Colors.primary },
    { label: "Retraits en attente", value: fmt(pendingWithdrawals), icon: "time", color: Colors.warning },
  ];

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
        <Text style={styles.listCount}>{transactions.length}</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={transactions} keyExtractor={(i) => i.id} renderItem={renderTx}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 100, gap: 10 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="receipt-outline" size={48} color={Colors.light.textTertiary} />
              <Text style={styles.emptyText}>Aucune transaction</Text>
              <Text style={styles.emptyHint}>Les transactions apparaîtront après les premières commandes complétées</Text>
            </View>
          }
        />
      )}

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
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_500Medium" },
  emptyHint: { fontSize: 13, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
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
