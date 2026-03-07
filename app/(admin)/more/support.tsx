import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

type TicketStatus = "ouvert" | "en_cours" | "resolu";
type TicketPriority = "haute" | "normale" | "basse";

interface Ticket {
  id: string;
  client: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  date: string;
  category: string;
}

const TICKETS: Ticket[] = [
  { id: "TK-001", client: "Fatou Traoré", subject: "Commande non livrée", message: "J'ai passé ma commande il y a 3 jours et je n'ai toujours pas reçu ma livraison. Le prestataire ne répond plus.", status: "ouvert", priority: "haute", date: "07 Mar 2025", category: "Litige" },
  { id: "TK-002", client: "Jean Kouassi", subject: "Remboursement demandé", message: "Le service rendu était de mauvaise qualité. Je demande un remboursement complet.", status: "en_cours", priority: "haute", date: "06 Mar 2025", category: "Remboursement" },
  { id: "TK-003", client: "Aya Coulibaly", subject: "Problème de connexion", message: "Je n'arrive pas à me connecter à mon compte depuis 2 jours.", status: "resolu", priority: "normale", date: "05 Mar 2025", category: "Technique" },
  { id: "TK-004", client: "Moussa Koné", subject: "Prix incorrect", message: "Le montant facturé ne correspond pas au prix affiché dans l'application.", status: "ouvert", priority: "normale", date: "05 Mar 2025", category: "Facturation" },
  { id: "TK-005", client: "Grace Ahouré", subject: "Comportement du prestataire", message: "Le prestataire a eu un comportement inapproprié lors de sa visite.", status: "ouvert", priority: "haute", date: "04 Mar 2025", category: "Litige" },
  { id: "TK-006", client: "Seydou Koné", subject: "Changement d'adresse", message: "Je voudrais mettre à jour mon adresse de livraison par défaut.", status: "resolu", priority: "basse", date: "03 Mar 2025", category: "Compte" },
];

const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string }> = {
  ouvert: { label: "Ouvert", color: Colors.error },
  en_cours: { label: "En cours", color: Colors.warning },
  resolu: { label: "Résolu", color: Colors.success },
};

const PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string }> = {
  haute: { label: "Haute", color: Colors.error },
  normale: { label: "Normale", color: Colors.warning },
  basse: { label: "Basse", color: Colors.success },
};

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS);
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [response, setResponse] = useState("");

  const filtered = tickets.filter((t) => {
    if (filter === "Ouverts") return t.status === "ouvert";
    if (filter === "En cours") return t.status === "en_cours";
    if (filter === "Résolus") return t.status === "resolu";
    return true;
  });

  const updateStatus = (id: string, status: TicketStatus) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderTicket = ({ item }: { item: Ticket }) => {
    const sc = STATUS_CONFIG[item.status];
    const pc = PRIORITY_CONFIG[item.priority];
    return (
      <Pressable
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
        onPress={() => { setSelected(item); setResponse(""); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
      >
        <View style={styles.cardTop}>
          <Text style={styles.ticketId}>{item.id}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: pc.color + "18" }]}>
              <Text style={[styles.badgeText, { color: pc.color }]}>{pc.label}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: sc.color + "18" }]}>
              <Text style={[styles.badgeText, { color: sc.color }]}>{sc.label}</Text>
            </View>
          </View>
        </View>
        <Text style={styles.subject}>{item.subject}</Text>
        <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
        <View style={styles.cardBottom}>
          <Text style={styles.client}>{item.client}</Text>
          <Text style={styles.dot}>·</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.date}>{item.date}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Support client</Text>
        <Text style={styles.headerSub}>{tickets.filter((t) => t.status === "ouvert").length} tickets ouverts</Text>
      </View>

      <View style={styles.filterRow}>
        {["Tous", "Ouverts", "En cours", "Résolus"].map((f) => (
          <Pressable key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered} keyExtractor={(i) => i.id} renderItem={renderTicket}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="headset-outline" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyText}>Aucun ticket</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (() => {
              const sc = STATUS_CONFIG[selected.status];
              const pc = PRIORITY_CONFIG[selected.priority];
              return (
                <>
                  <View style={styles.sheetHandle} />
                  <View style={styles.sheetTop}>
                    <Text style={styles.sheetId}>{selected.id}</Text>
                    <View style={[styles.badge, { backgroundColor: sc.color + "18" }]}>
                      <Text style={[styles.badgeText, { color: sc.color }]}>{sc.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.sheetSubject}>{selected.subject}</Text>
                  <View style={styles.messageBubble}>
                    <Text style={styles.bubbleText}>{selected.message}</Text>
                    <Text style={styles.bubbleMeta}>{selected.client} · {selected.date}</Text>
                  </View>
                  <View style={styles.responseContainer}>
                    <TextInput
                      style={styles.responseInput}
                      placeholder="Répondre au client..."
                      placeholderTextColor={Colors.light.textTertiary}
                      value={response}
                      onChangeText={setResponse}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                  <View style={styles.sheetActions}>
                    {selected.status !== "en_cours" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.warning + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "en_cours")}>
                        <Ionicons name="time-outline" size={16} color={Colors.warning} />
                        <Text style={[styles.actionText, { color: Colors.warning }]}>En cours</Text>
                      </Pressable>
                    )}
                    {selected.status !== "resolu" && (
                      <Pressable style={[styles.actionBtn, { backgroundColor: Colors.success + "18", flex: 1 }]} onPress={() => updateStatus(selected.id, "resolu")}>
                        <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
                        <Text style={[styles.actionText, { color: Colors.success }]}>Résoudre</Text>
                      </Pressable>
                    )}
                  </View>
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
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  backBtn: { marginBottom: 12 },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerSub: { fontSize: 13, color: Colors.error, fontFamily: "Inter_500Medium", marginTop: 2 },
  filterRow: { flexDirection: "row", gap: 8, padding: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  chipTextActive: { color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 8, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ticketId: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  badgeRow: { flexDirection: "row", gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  subject: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  message: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 18 },
  cardBottom: { flexDirection: "row", alignItems: "center", gap: 8 },
  client: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.text },
  dot: { color: Colors.light.textTertiary },
  categoryBadge: { backgroundColor: Colors.light.background, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  categoryText: { fontSize: 11, color: Colors.light.textSecondary, fontFamily: "Inter_500Medium" },
  date: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginLeft: "auto" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 14 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sheetId: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  sheetSubject: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  messageBubble: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 8 },
  bubbleText: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", lineHeight: 20 },
  bubbleMeta: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  responseContainer: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, padding: 12, minHeight: 80 },
  responseInput: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_400Regular", textAlignVertical: "top" },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
