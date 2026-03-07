import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type PaymentMethod = "wave" | "orange_money" | "mtn_momo" | "bank";
type WithdrawalStatus = "pending" | "validated" | "paid";

interface Withdrawal {
  id: string;
  amount: string;
  method: string;
  date: string;
  status: WithdrawalStatus;
}

const HISTORY: Withdrawal[] = [
  { id: "w1", amount: "50 000 FCFA", method: "Wave CI", date: "01/03/2025", status: "paid" },
  { id: "w2", amount: "75 000 FCFA", method: "Orange Money", date: "20/02/2025", status: "paid" },
  { id: "w3", amount: "30 000 FCFA", method: "Wave CI", date: "10/02/2025", status: "validated" },
  { id: "w4", amount: "120 000 FCFA", method: "Virement bancaire", date: "01/02/2025", status: "pending" },
];

const STATUS_CONFIG: Record<WithdrawalStatus, { label: string; color: string }> = {
  pending: { label: "En attente", color: Colors.warning },
  validated: { label: "Validé", color: Colors.info },
  paid: { label: "Payé", color: Colors.success },
};

const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: string; color: string }[] = [
  { id: "wave", label: "Wave CI", icon: "water", color: "#1E90FF" },
  { id: "orange_money", label: "Orange Money", icon: "phone-portrait", color: Colors.primary },
  { id: "mtn_momo", label: "MTN MoMo", icon: "phone-portrait", color: Colors.warning },
  { id: "bank", label: "Virement bancaire", icon: "business", color: Colors.navy },
];

export default function WithdrawalScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("wave");
  const [phone, setPhone] = useState("");
  const [bankInfo, setBankInfo] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const available = 157250;

  const handleSubmit = () => {
    const amt = parseInt(amount.replace(/\s/g, ""));
    if (!amount || isNaN(amt)) { Alert.alert("Erreur", "Veuillez saisir un montant valide."); return; }
    if (amt < 5000) { Alert.alert("Erreur", "Le montant minimum de retrait est de 5 000 FCFA."); return; }
    if (amt > available) { Alert.alert("Erreur", "Montant supérieur à votre solde disponible."); return; }
    if (method !== "bank" && !phone) { Alert.alert("Erreur", "Veuillez entrer votre numéro de téléphone."); return; }
    if (method === "bank" && !bankInfo) { Alert.alert("Erreur", "Veuillez entrer vos informations bancaires."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.light.background, justifyContent: "center", alignItems: "center", padding: 32 }}>
        <LinearGradient colors={[Colors.success + "20", Colors.success + "05"]} style={styles.successCard}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={64} color={Colors.success} />
          </View>
          <Text style={styles.successTitle}>Demande envoyée !</Text>
          <Text style={styles.successText}>
            Votre demande de retrait de {amount} FCFA via {PAYMENT_METHODS.find(m => m.id === method)?.label} a été enregistrée.{"\n\n"}
            Un administrateur validera votre demande dans les 24-48h ouvrables.
          </Text>
          <Pressable style={styles.successBtn} onPress={() => { setSubmitted(false); setAmount(""); setPhone(""); }}>
            <Text style={styles.successBtnText}>Nouvelle demande</Text>
          </Pressable>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>Retour</Text>
          </Pressable>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Retrait d'argent</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Solde disponible</Text>
          <Text style={styles.balanceAmount}>{available.toLocaleString("fr-FR")} FCFA</Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Montant à retirer</Text>
          <View style={styles.amountRow}>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor={Colors.light.textTertiary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="number-pad"
            />
            <Text style={styles.currencyLabel}>FCFA</Text>
          </View>
          <View style={styles.quickAmounts}>
            {["10 000", "25 000", "50 000", "100 000"].map((a) => (
              <Pressable key={a} style={styles.quickBtn} onPress={() => setAmount(a.replace(" ", ""))}>
                <Text style={styles.quickBtnText}>{a}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.minNote}>Montant minimum : 5 000 FCFA</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Moyen de paiement</Text>
          {PAYMENT_METHODS.map((pm) => (
            <Pressable
              key={pm.id}
              style={[styles.methodItem, method === pm.id && styles.methodItemActive]}
              onPress={() => setMethod(pm.id)}
            >
              <View style={[styles.methodIcon, { backgroundColor: pm.color + "20" }]}>
                <Ionicons name={pm.icon as any} size={22} color={pm.color} />
              </View>
              <Text style={styles.methodLabel}>{pm.label}</Text>
              <View style={[styles.methodRadio, method === pm.id && styles.methodRadioActive]}>
                {method === pm.id && <View style={styles.methodRadioDot} />}
              </View>
            </Pressable>
          ))}
        </View>

        {method !== "bank" ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Numéro {PAYMENT_METHODS.find(m => m.id === method)?.label}</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.inputField}
                placeholder="+225 07 XX XX XX"
                placeholderTextColor={Colors.light.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Informations bancaires</Text>
            <View style={[styles.inputWrapper, { height: 80, alignItems: "flex-start", paddingVertical: 12 }]}>
              <TextInput
                style={[styles.inputField, { textAlignVertical: "top" }]}
                placeholder="IBAN, nom de la banque, titulaire..."
                placeholderTextColor={Colors.light.textTertiary}
                value={bankInfo}
                onChangeText={setBankInfo}
                multiline
              />
            </View>
          </View>
        )}

        <Pressable style={styles.submitBtn} onPress={handleSubmit}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.submitGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="send-outline" size={20} color="#fff" />
            <Text style={styles.submitText}>Envoyer la demande</Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Historique des retraits</Text>
          {HISTORY.map((h) => {
            const cfg = STATUS_CONFIG[h.status];
            return (
              <View key={h.id} style={styles.historyItem}>
                <View style={styles.historyLeft}>
                  <Ionicons name="arrow-up-circle-outline" size={24} color={cfg.color} />
                  <View>
                    <Text style={styles.historyAmount}>{h.amount}</Text>
                    <Text style={styles.historyMethod}>{h.method} · {h.date}</Text>
                  </View>
                </View>
                <View style={[styles.historyStatus, { backgroundColor: cfg.color + "15" }]}>
                  <Text style={[styles.historyStatusText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  balanceCard: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 14, padding: 14, gap: 4, alignItems: "center" },
  balanceLabel: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  balanceAmount: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#fff" },
  content: { padding: 16, gap: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: Colors.light.border },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  amountInput: { flex: 1, fontSize: 36, fontFamily: "Inter_700Bold", color: Colors.light.text },
  currencyLabel: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  quickAmounts: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickBtn: { backgroundColor: Colors.primary + "10", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: Colors.primary + "30" },
  quickBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  minNote: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  methodItem: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border },
  methodItemActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "05" },
  methodIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  methodLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: Colors.light.text },
  methodRadio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  methodRadioActive: { borderColor: Colors.primary },
  methodRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  submitBtn: { borderRadius: 14, overflow: "hidden" },
  submitGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  submitText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  historySection: { gap: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  historyItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.light.border },
  historyLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  historyAmount: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  historyMethod: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  historyStatus: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  historyStatusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  successCard: { borderRadius: 24, padding: 32, alignItems: "center", gap: 16, width: "100%" },
  successIcon: { width: 100, height: 100, borderRadius: 30, backgroundColor: Colors.success + "15", alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  successText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  successBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14 },
  successBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  backLink: { fontSize: 14, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
});
