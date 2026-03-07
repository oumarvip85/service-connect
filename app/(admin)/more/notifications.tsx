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

type Target = "tous" | "clients" | "prestataires";
type Channel = "push" | "sms" | "email";

interface SentNotif {
  id: string;
  title: string;
  message: string;
  target: string;
  date: string;
  delivered: number;
}

const SENT: SentNotif[] = [
  { id: "n1", title: "Maintenance prévue", message: "Maintenance programmée le 10 mars de 2h à 4h du matin.", target: "Tous", date: "07 Mar 2025", delivered: 1243 },
  { id: "n2", title: "Nouvelle promotion", message: "30% de réduction sur tous les services de ménage ce week-end !", target: "Clients", date: "05 Mar 2025", delivered: 890 },
  { id: "n3", title: "Mise à jour tarifs", message: "Les nouveaux tarifs entrent en vigueur à partir du 1er mars.", target: "Prestataires", date: "28 Fév 2025", delivered: 128 },
  { id: "n4", title: "Bienvenue sur AlloService", message: "Découvrez nos nouveaux services disponibles à Abidjan !", target: "Tous", date: "15 Fév 2025", delivered: 1100 },
];

const TARGET_LABELS: Record<Target, string> = {
  tous: "Tous les utilisateurs",
  clients: "Clients uniquement",
  prestataires: "Prestataires uniquement",
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<Target>("tous");
  const [channels, setChannels] = useState<Channel[]>(["push"]);
  const [isSending, setIsSending] = useState(false);

  const toggleChannel = (ch: Channel) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const send = () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert("Erreur", "Veuillez remplir le titre et le message.");
      return;
    }
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setTitle(""); setMessage("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Envoyé !", "Votre notification a été envoyée avec succès.");
    }, 1500);
  };

  const CHANNELS: { key: Channel; label: string; icon: string }[] = [
    { key: "push", label: "Push", icon: "phone-portrait-outline" },
    { key: "sms", label: "SMS", icon: "chatbubble-outline" },
    { key: "email", label: "Email", icon: "mail-outline" },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Text style={styles.headerSub}>Envoyer des messages aux utilisateurs</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nouvelle notification</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Titre</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Nouvelle promotion..."
              placeholderTextColor={Colors.light.textTertiary}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Message</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Votre message..."
              placeholderTextColor={Colors.light.textTertiary}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Destinataires</Text>
            <View style={styles.targetRow}>
              {(["tous", "clients", "prestataires"] as Target[]).map((t) => (
                <Pressable
                  key={t}
                  style={[styles.targetChip, target === t && styles.targetChipActive]}
                  onPress={() => { setTarget(t); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                >
                  <Text style={[styles.targetChipText, target === t && styles.targetChipTextActive]}>
                    {t === "tous" ? "Tous" : t === "clients" ? "Clients" : "Prestataires"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Canaux d'envoi</Text>
            <View style={styles.channelRow}>
              {CHANNELS.map((ch) => {
                const active = channels.includes(ch.key);
                return (
                  <Pressable
                    key={ch.key}
                    style={[styles.channelChip, active && { backgroundColor: Colors.primary + "18", borderColor: Colors.primary }]}
                    onPress={() => toggleChannel(ch.key)}
                  >
                    <Ionicons name={ch.icon as any} size={16} color={active ? Colors.primary : Colors.light.textSecondary} />
                    <Text style={[styles.channelText, active && { color: Colors.primary }]}>{ch.label}</Text>
                    {active && <Ionicons name="checkmark" size={14} color={Colors.primary} />}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            style={[styles.sendBtn, { opacity: isSending ? 0.7 : 1 }]}
            onPress={send}
            disabled={isSending}
          >
            <Ionicons name={isSending ? "time-outline" : "send-outline"} size={18} color="#fff" />
            <Text style={styles.sendBtnText}>{isSending ? "Envoi en cours..." : "Envoyer la notification"}</Text>
          </Pressable>
        </View>

        <View>
          <Text style={styles.sectionTitle}>Historique des envois</Text>
          {SENT.map((n) => (
            <View key={n.id} style={styles.sentCard}>
              <View style={styles.sentTop}>
                <Text style={styles.sentTitle}>{n.title}</Text>
                <View style={styles.deliveredBadge}>
                  <Ionicons name="checkmark-done" size={12} color={Colors.success} />
                  <Text style={styles.deliveredText}>{n.delivered}</Text>
                </View>
              </View>
              <Text style={styles.sentMessage} numberOfLines={2}>{n.message}</Text>
              <View style={styles.sentMeta}>
                <View style={styles.targetBadge}>
                  <Text style={styles.targetBadgeText}>{n.target}</Text>
                </View>
                <Text style={styles.sentDate}>{n.date}</Text>
              </View>
            </View>
          ))}
        </View>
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
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 16, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  field: { gap: 8 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  input: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  textarea: { height: 100, paddingTop: 14 },
  targetRow: { flexDirection: "row", gap: 8 },
  targetChip: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.light.border, alignItems: "center" },
  targetChipActive: { backgroundColor: Colors.primary },
  targetChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  targetChipTextActive: { color: "#fff" },
  channelRow: { flexDirection: "row", gap: 8 },
  channelChip: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, padding: 10, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.light.border },
  channelText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  sendBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  sendBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text, marginBottom: 12 },
  sentCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 8, marginBottom: 10, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  sentTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sentTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text, flex: 1 },
  deliveredBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.success + "15", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  deliveredText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.success },
  sentMessage: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  sentMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  targetBadge: { backgroundColor: Colors.primary + "15", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  targetBadgeText: { fontSize: 11, color: Colors.primary, fontFamily: "Inter_600SemiBold" },
  sentDate: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
});
