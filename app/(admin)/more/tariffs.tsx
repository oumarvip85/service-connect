import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface Tariff {
  id: string;
  service: string;
  icon: string;
  color: string;
  basePrice: string;
  perKm: string;
  perHour: string;
  serviceFee: string;
}

const INITIAL_TARIFFS: Tariff[] = [
  { id: "t1", service: "Plomberie", icon: "water", color: "#3B82F6", basePrice: "10 000", perKm: "500", perHour: "8 000", serviceFee: "2 000" },
  { id: "t2", service: "Électricité", icon: "flash", color: "#F59E0B", basePrice: "12 000", perKm: "500", perHour: "9 000", serviceFee: "2 500" },
  { id: "t3", service: "Ménage", icon: "sparkles", color: "#10B981", basePrice: "8 000", perKm: "300", perHour: "5 000", serviceFee: "1 500" },
  { id: "t4", service: "Livraison", icon: "bicycle", color: "#8B5CF6", basePrice: "2 000", perKm: "200", perHour: "0", serviceFee: "500" },
  { id: "t5", service: "Taxi", icon: "car", color: "#EC4899", basePrice: "1 500", perKm: "300", perHour: "0", serviceFee: "300" },
  { id: "t6", service: "Réparation TV", icon: "tv", color: "#06B6D4", basePrice: "15 000", perKm: "500", perHour: "10 000", serviceFee: "3 000" },
];

interface Promotion {
  id: string;
  code: string;
  discount: string;
  type: "%" | "FCFA";
  valid: string;
  uses: number;
  active: boolean;
}

const PROMOS: Promotion[] = [
  { id: "pr1", code: "BIENVENUE", discount: "20", type: "%", valid: "31 Mar 2025", uses: 145, active: true },
  { id: "pr2", code: "MENAGE30", discount: "30", type: "%", valid: "15 Mar 2025", uses: 67, active: true },
  { id: "pr3", code: "ABIDJAN1000", discount: "1 000", type: "FCFA", valid: "01 Mar 2025", uses: 234, active: false },
];

export default function TariffsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [tariffs, setTariffs] = useState<Tariff[]>(INITIAL_TARIFFS);
  const [selected, setSelected] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Tariff>>({});

  const startEdit = (t: Tariff) => {
    setSelected(t.id);
    setEditValues({ basePrice: t.basePrice, perKm: t.perKm, perHour: t.perHour, serviceFee: t.serviceFee });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const saveEdit = (id: string) => {
    setTariffs((prev) => prev.map((t) => t.id === id ? { ...t, ...editValues } : t));
    setSelected(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Sauvegardé", "Les tarifs ont été mis à jour.");
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Gestion des tarifs</Text>
        <Text style={styles.headerSub}>Prix de base, par km, par heure</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40, gap: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Tarifs par service</Text>
        {tariffs.map((t) => (
          <View key={t.id} style={styles.tariffCard}>
            <Pressable onPress={() => selected === t.id ? setSelected(null) : startEdit(t)}>
              <View style={styles.tariffHeader}>
                <View style={[styles.tariffIcon, { backgroundColor: t.color + "18" }]}>
                  <Ionicons name={t.icon as any} size={20} color={t.color} />
                </View>
                <Text style={styles.tariffName}>{t.service}</Text>
                <Ionicons
                  name={selected === t.id ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={Colors.light.textTertiary}
                />
              </View>
            </Pressable>

            {selected === t.id ? (
              <View style={styles.editGrid}>
                {[
                  { label: "Prix de base (FCFA)", key: "basePrice" as const },
                  { label: "Prix / km (FCFA)", key: "perKm" as const },
                  { label: "Prix / heure (FCFA)", key: "perHour" as const },
                  { label: "Frais de service (FCFA)", key: "serviceFee" as const },
                ].map((f) => (
                  <View key={f.key} style={styles.editRow}>
                    <Text style={styles.editLabel}>{f.label}</Text>
                    <View style={styles.editInputWrapper}>
                      <TextInput
                        style={styles.editInput}
                        value={editValues[f.key] ?? ""}
                        onChangeText={(v) => setEditValues((prev) => ({ ...prev, [f.key]: v }))}
                        keyboardType="numeric"
                        textAlign="right"
                      />
                      <Text style={styles.editSuffix}>FCFA</Text>
                    </View>
                  </View>
                ))}
                <Pressable style={styles.saveBtn} onPress={() => saveEdit(t.id)}>
                  <Ionicons name="save-outline" size={16} color="#fff" />
                  <Text style={styles.saveBtnText}>Sauvegarder</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.tariffGrid}>
                {[
                  { label: "Base", value: `${t.basePrice} FCFA` },
                  { label: "/km", value: `${t.perKm} FCFA` },
                  { label: "/heure", value: t.perHour !== "0" ? `${t.perHour} FCFA` : "N/A" },
                  { label: "Frais", value: `${t.serviceFee} FCFA` },
                ].map((s) => (
                  <View key={s.label} style={styles.tariffStat}>
                    <Text style={styles.tariffStatVal}>{s.value}</Text>
                    <Text style={styles.tariffStatLabel}>{s.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        <Text style={styles.sectionTitle}>Codes promo</Text>
        {PROMOS.map((p) => (
          <View key={p.id} style={[styles.promoCard, !p.active && styles.promoInactive]}>
            <View style={styles.promoLeft}>
              <View style={styles.promoCode}>
                <Text style={styles.promoCodeText}>{p.code}</Text>
              </View>
              <View style={styles.promoInfo}>
                <Text style={styles.promoDiscount}>-{p.discount}{p.type}</Text>
                <Text style={styles.promoMeta}>Valide jusqu'au {p.valid} · {p.uses} utilisations</Text>
              </View>
            </View>
            <View style={[styles.promoBadge, { backgroundColor: p.active ? Colors.success + "18" : Colors.light.border }]}>
              <Text style={[styles.promoBadgeText, { color: p.active ? Colors.success : Colors.light.textSecondary }]}>
                {p.active ? "Actif" : "Expiré"}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  backBtn: { marginBottom: 12 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text, marginTop: 8 },
  tariffCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, gap: 12, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  tariffHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  tariffIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  tariffName: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  tariffGrid: { flexDirection: "row" },
  tariffStat: { flex: 1, alignItems: "center", gap: 3 },
  tariffStatVal: { fontSize: 13, fontFamily: "Inter_700Bold", color: Colors.light.text },
  tariffStatLabel: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  editGrid: { gap: 12 },
  editRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  editLabel: { fontSize: 13, color: Colors.light.text, fontFamily: "Inter_400Regular", flex: 1 },
  editInputWrapper: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.light.background, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 10, height: 38 },
  editInput: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.light.text, minWidth: 60 },
  editSuffix: { fontSize: 12, color: Colors.light.textSecondary },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  promoCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  promoInactive: { opacity: 0.6 },
  promoLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  promoCode: { backgroundColor: Colors.navy, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  promoCodeText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 1 },
  promoInfo: { gap: 3 },
  promoDiscount: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.primary },
  promoMeta: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  promoBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  promoBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
