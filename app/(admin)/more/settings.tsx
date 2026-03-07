import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface SettingRow {
  label: string;
  value: string;
  icon: string;
  color: string;
  editable?: boolean;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [commission, setCommission] = useState("10");
  const [minOrder, setMinOrder] = useState("1 500");
  const [maxRadius, setMaxRadius] = useState("25");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [autoValidate, setAutoValidate] = useState(false);
  const [allowNewProviders, setAllowNewProviders] = useState(true);
  const [currency] = useState("FCFA");
  const [country] = useState("Côte d'Ivoire");

  const PAYMENT_METHODS = [
    { label: "Wave CI", enabled: true },
    { label: "MTN MoMo", enabled: true },
    { label: "Orange Money", enabled: true },
    { label: "Carte Bancaire", enabled: false },
    { label: "Espèces", enabled: true },
  ];

  const SERVICE_ZONES = [
    "Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo",
    "Marcory", "Treichville", "Port-Bouët", "Attécoubé",
  ];

  const [paymentMethods, setPaymentMethods] = useState(PAYMENT_METHODS);
  const [zones] = useState(SERVICE_ZONES);

  const togglePayment = (idx: number) => {
    const updated = [...paymentMethods];
    updated[idx] = { ...updated[idx], enabled: !updated[idx].enabled };
    setPaymentMethods(updated);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const save = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Paramètres sauvegardés", "La configuration a été mise à jour.");
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Paramètres</Text>
        <Text style={styles.headerSub}>Configuration générale</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informations générales</Text>
          <View style={styles.infoRow}>
            <Ionicons name="earth-outline" size={18} color={Colors.info} />
            <Text style={styles.infoLabel}>Pays</Text>
            <Text style={styles.infoValue}>{country}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="cash-outline" size={18} color={Colors.success} />
            <Text style={styles.infoLabel}>Devise</Text>
            <Text style={styles.infoValue}>{currency}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Paramètres financiers</Text>
          {[
            { label: "Commission plateforme (%)", value: commission, setter: setCommission, suffix: "%" },
            { label: "Commande minimum (FCFA)", value: minOrder, setter: setMinOrder, suffix: "FCFA" },
          ].map((f) => (
            <View key={f.label} style={styles.inputRow}>
              <Text style={styles.inputLabel}>{f.label}</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  value={f.value}
                  onChangeText={f.setter}
                  keyboardType="numeric"
                  textAlign="right"
                />
                <Text style={styles.inputSuffix}>{f.suffix}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Paramètres de service</Text>
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Rayon de service (km)</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                value={maxRadius}
                onChangeText={setMaxRadius}
                keyboardType="numeric"
                textAlign="right"
              />
              <Text style={styles.inputSuffix}>km</Text>
            </View>
          </View>
          {[
            { label: "Mode maintenance", value: maintenanceMode, setter: setMaintenanceMode, color: Colors.error },
            { label: "Validation auto. prestataires", value: autoValidate, setter: setAutoValidate, color: Colors.warning },
            { label: "Accepter nouveaux prestataires", value: allowNewProviders, setter: setAllowNewProviders, color: Colors.success },
          ].map((s) => (
            <View key={s.label} style={styles.switchRow}>
              <Text style={styles.switchLabel}>{s.label}</Text>
              <Switch
                value={s.value}
                onValueChange={(v) => { (s.setter as any)(v); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                trackColor={{ false: Colors.light.border, true: s.color + "60" }}
                thumbColor={s.value ? s.color : "#f4f3f4"}
              />
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Moyens de paiement</Text>
          {paymentMethods.map((pm, idx) => (
            <View key={pm.label} style={styles.switchRow}>
              <View style={styles.pmRow}>
                <Ionicons name="card-outline" size={18} color={pm.enabled ? Colors.primary : Colors.light.textTertiary} />
                <Text style={[styles.switchLabel, { marginLeft: 8 }]}>{pm.label}</Text>
              </View>
              <Switch
                value={pm.enabled}
                onValueChange={() => togglePayment(idx)}
                trackColor={{ false: Colors.light.border, true: Colors.primary + "60" }}
                thumbColor={pm.enabled ? Colors.primary : "#f4f3f4"}
              />
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Zones de service</Text>
          <View style={styles.zonesGrid}>
            {zones.map((z) => (
              <View key={z} style={styles.zoneChip}>
                <Ionicons name="location-outline" size={12} color={Colors.primary} />
                <Text style={styles.zoneText}>{z}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable style={styles.saveBtn} onPress={save}>
          <Ionicons name="save-outline" size={18} color="#fff" />
          <Text style={styles.saveBtnText}>Sauvegarder les paramètres</Text>
        </Pressable>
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
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 14, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text, marginBottom: 2 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  infoLabel: { flex: 1, fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  inputRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 16 },
  inputLabel: { flex: 1, fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular" },
  inputWrapper: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.light.background, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 12, height: 40 },
  input: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text, minWidth: 60 },
  inputSuffix: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  switchLabel: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", flex: 1 },
  pmRow: { flexDirection: "row", alignItems: "center" },
  zonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  zoneChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.primary + "12", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  zoneText: { fontSize: 13, color: Colors.primary, fontFamily: "Inter_500Medium" },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
