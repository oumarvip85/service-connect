import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [notifNewRequest, setNotifNewRequest] = useState(true);
  const [notifPayment, setNotifPayment] = useState(true);
  const [notifReview, setNotifReview] = useState(true);
  const [notifAnnounce, setNotifAnnounce] = useState(false);
  const [shareLocation, setShareLocation] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  const toggle = (setter: (v: boolean) => void, value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter(!value);
  };

  const SettingItem = ({
    icon, label, sublabel, value, onToggle, color = Colors.primary
  }: {
    icon: string; label: string; sublabel?: string;
    value: boolean; onToggle: () => void; color?: string;
  }) => (
    <View style={styles.settingItem}>
      <View style={[styles.settingIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <View style={styles.settingText}>
        <Text style={styles.settingLabel}>{label}</Text>
        {sublabel && <Text style={styles.settingSublabel}>{sublabel}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.light.border, true: color }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Paramètres</Text>
        <Text style={styles.headerSub}>Gérez vos préférences</Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>
          <SettingItem icon="notifications-outline" label="Nouvelles demandes" sublabel="Recevoir une alerte pour chaque nouvelle demande" value={notifNewRequest} onToggle={() => toggle(setNotifNewRequest, notifNewRequest)} color={Colors.primary} />
          <View style={styles.divider} />
          <SettingItem icon="card-outline" label="Paiements reçus" sublabel="Notification lors d'un paiement" value={notifPayment} onToggle={() => toggle(setNotifPayment, notifPayment)} color={Colors.success} />
          <View style={styles.divider} />
          <SettingItem icon="star-outline" label="Nouveaux avis" sublabel="Être notifié des commentaires clients" value={notifReview} onToggle={() => toggle(setNotifReview, notifReview)} color={Colors.warning} />
          <View style={styles.divider} />
          <SettingItem icon="megaphone-outline" label="Annonces plateforme" sublabel="Promotions et mises à jour AlloService" value={notifAnnounce} onToggle={() => toggle(setNotifAnnounce, notifAnnounce)} color={Colors.info} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Son et vibration</Text>
          <SettingItem icon="volume-high-outline" label="Sons activés" sublabel="Sons de notification" value={soundEnabled} onToggle={() => toggle(setSoundEnabled, soundEnabled)} color={Colors.primary} />
          <View style={styles.divider} />
          <SettingItem icon="phone-portrait-outline" label="Vibration activée" sublabel="Vibration lors des notifications" value={vibrationEnabled} onToggle={() => toggle(setVibrationEnabled, vibrationEnabled)} color={Colors.navy} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Service et confidentialité</Text>
          <SettingItem icon="location-outline" label="Partage de position" sublabel="Partager ma position avec les clients" value={shareLocation} onToggle={() => toggle(setShareLocation, shareLocation)} color={Colors.info} />
          <View style={styles.divider} />
          <SettingItem icon="flash-outline" label="Acceptation automatique" sublabel="Accepter automatiquement les demandes (déconseillé)" value={autoAccept} onToggle={() => toggle(setAutoAccept, autoAccept)} color={Colors.warning} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Compte</Text>
          <Pressable style={[styles.actionItem, { borderBottomWidth: 1, borderBottomColor: Colors.light.border }]}>
            <Ionicons name="lock-closed-outline" size={20} color={Colors.primary} />
            <Text style={styles.actionLabel}>Changer le mot de passe</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.light.textTertiary} />
          </Pressable>
          <Pressable style={[styles.actionItem, { borderBottomWidth: 1, borderBottomColor: Colors.light.border }]}>
            <Ionicons name="shield-outline" size={20} color={Colors.info} />
            <Text style={styles.actionLabel}>Politique de confidentialité</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.light.textTertiary} />
          </Pressable>
          <Pressable style={styles.actionItem} onPress={() => Alert.alert("Conditions d'utilisation", "AlloService - Conditions générales d'utilisation v1.0\nAbidjan, Côte d'Ivoire © 2025")}>
            <Ionicons name="document-text-outline" size={20} color={Colors.light.textSecondary} />
            <Text style={styles.actionLabel}>Conditions d'utilisation</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.light.textTertiary} />
          </Pressable>
        </View>

        <Pressable
          style={styles.deleteBtn}
          onPress={() => Alert.alert(
            "Supprimer le compte",
            "Êtes-vous sûr ? Cette action est irréversible et supprimera toutes vos données.",
            [
              { text: "Annuler", style: "cancel" },
              { text: "Supprimer", style: "destructive" },
            ]
          )}
        >
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
          <Text style={styles.deleteBtnText}>Supprimer mon compte</Text>
        </Pressable>

        <Text style={styles.version}>AlloService v1.0.0 · Abidjan, Côte d'Ivoire</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  content: { padding: 16, gap: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: Colors.light.border },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text, marginBottom: 4 },
  settingItem: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  settingText: { flex: 1 },
  settingLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  settingSublabel: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 1 },
  divider: { height: 1, backgroundColor: Colors.light.border },
  actionItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  actionLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  deleteBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: Colors.error + "10", borderRadius: 14, paddingVertical: 14, borderWidth: 1.5, borderColor: Colors.error + "30" },
  deleteBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.error },
  version: { textAlign: "center", fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
});
