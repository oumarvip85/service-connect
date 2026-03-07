import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface Review {
  id: string;
  client: string;
  provider: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
  flagged: boolean;
}

const REVIEWS: Review[] = [
  { id: "r1", client: "Konan Yao", provider: "Ibrahim Sanogo", service: "Électricité", rating: 5, comment: "Excellent travail, très professionnel et rapide !", date: "07 Mar 2025", flagged: false },
  { id: "r2", client: "Aminata Diallo", provider: "Marie-Thérèse Brou", service: "Ménage", rating: 4, comment: "Bon service, la maison est très propre. Je recommande.", date: "06 Mar 2025", flagged: false },
  { id: "r3", client: "Jean Kouassi", provider: "Moussa Bakayoko", service: "Livraison", rating: 2, comment: "Trop long ! J'ai attendu 3 heures. Inadmissible.", date: "06 Mar 2025", flagged: true },
  { id: "r4", client: "Fatou Traoré", provider: "Jean-Baptiste Kouassi", service: "Réparation TV", rating: 5, comment: "Parfait ! Mon téléviseur fonctionne à nouveau.", date: "05 Mar 2025", flagged: false },
  { id: "r5", client: "Seydou Koné", provider: "Ibrahim Sanogo", service: "Plomberie", rating: 1, comment: "Très déçu. Problème non résolu et comportement irrespectueux.", date: "05 Mar 2025", flagged: true },
  { id: "r6", client: "Nathalie Adjoua", provider: "Moussa Bakayoko", service: "Livraison", rating: 4, comment: "Livraison rapide, je suis satisfaite.", date: "04 Mar 2025", flagged: false },
  { id: "r7", client: "Grace Ahouré", provider: "Marie-Thérèse Brou", service: "Ménage", rating: 3, comment: "Passable. Quelques zones oubliées mais globalement correct.", date: "03 Mar 2025", flagged: false },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons key={i} name={i <= rating ? "star" : "star-outline"} size={14} color={i <= rating ? Colors.accent : Colors.light.textTertiary} />
      ))}
    </View>
  );
}

export default function ReviewsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [reviews, setReviews] = useState<Review[]>(REVIEWS);
  const [filter, setFilter] = useState("Tous");
  const [selected, setSelected] = useState<Review | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = reviews.filter((r) => {
    if (filter === "Signalés") return r.flagged;
    if (filter === "Mauvais") return r.rating <= 2;
    if (filter === "Bons") return r.rating >= 4;
    return true;
  });

  const deleteReview = (id: string) => {
    Alert.alert("Supprimer l'avis", "Supprimer cet avis abusif ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => {
        setReviews((prev) => prev.filter((r) => r.id !== id));
        setModalVisible(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }},
    ]);
  };

  const toggleFlag = (id: string) => {
    setReviews((prev) => prev.map((r) => r.id === id ? { ...r, flagged: !r.flagged } : r));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const renderReview = ({ item }: { item: Review }) => (
    <Pressable
      style={({ pressed }) => [styles.card, item.flagged && styles.cardFlagged, { opacity: pressed ? 0.95 : 1 }]}
      onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
    >
      <View style={styles.cardTop}>
        <View style={styles.ratingRow}>
          <StarRow rating={item.rating} />
          <Text style={[styles.ratingNum, { color: item.rating <= 2 ? Colors.error : item.rating === 3 ? Colors.warning : Colors.success }]}>
            {item.rating}/5
          </Text>
        </View>
        {item.flagged && (
          <View style={styles.flagBadge}>
            <Ionicons name="flag" size={12} color={Colors.error} />
            <Text style={styles.flagText}>Signalé</Text>
          </View>
        )}
      </View>
      <Text style={styles.comment} numberOfLines={2}>{item.comment}</Text>
      <View style={styles.cardBottom}>
        <Text style={styles.cardMeta}>{item.client} → {item.provider}</Text>
        <Text style={styles.cardService}>{item.service} · {item.date}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Avis & Évaluations</Text>
        <Text style={styles.headerSub}>{reviews.filter((r) => r.flagged).length} avis signalés</Text>
      </View>

      <View style={styles.filterRow}>
        {["Tous", "Signalés", "Mauvais", "Bons"].map((f) => (
          <Pressable key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered} keyExtractor={(i) => i.id} renderItem={renderReview}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="star-outline" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyText}>Aucun avis</Text>
          </View>
        }
      />

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                <View style={styles.sheetRating}>
                  <StarRow rating={selected.rating} />
                  <Text style={[styles.sheetRatingNum, {
                    color: selected.rating <= 2 ? Colors.error : selected.rating === 3 ? Colors.warning : Colors.success
                  }]}>{selected.rating}/5</Text>
                </View>
                <Text style={styles.sheetComment}>"{selected.comment}"</Text>
                <View style={styles.detailGrid}>
                  {[
                    ["Client", selected.client],
                    ["Prestataire", selected.provider],
                    ["Service", selected.service],
                    ["Date", selected.date],
                  ].map(([l, v]) => (
                    <View key={l} style={styles.detailRow}>
                      <Text style={styles.detailLabel}>{l}</Text>
                      <Text style={styles.detailValue}>{v}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.sheetActions}>
                  <Pressable style={[styles.actionBtn, { backgroundColor: selected.flagged ? Colors.warning + "18" : Colors.warning + "18", flex: 1 }]} onPress={() => { toggleFlag(selected.id); setSelected({ ...selected, flagged: !selected.flagged }); }}>
                    <Ionicons name="flag-outline" size={18} color={Colors.warning} />
                    <Text style={[styles.actionText, { color: Colors.warning }]}>{selected.flagged ? "Désignaler" : "Signaler"}</Text>
                  </Pressable>
                  <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]} onPress={() => deleteReview(selected.id)}>
                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                  </Pressable>
                </View>
              </>
            )}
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
  headerSub: { fontSize: 13, color: Colors.warning, fontFamily: "Inter_500Medium", marginTop: 2 },
  filterRow: { flexDirection: "row", gap: 8, padding: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.border },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  chipTextActive: { color: "#fff" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 10, shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  cardFlagged: { borderLeftWidth: 3, borderLeftColor: Colors.error },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  ratingNum: { fontSize: 13, fontFamily: "Inter_700Bold" },
  flagBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.error + "18", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  flagText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.error },
  comment: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.text, lineHeight: 20 },
  cardBottom: { gap: 3 },
  cardMeta: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  cardService: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetRating: { flexDirection: "row", alignItems: "center", gap: 10 },
  sheetRatingNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  sheetComment: { fontSize: 16, fontFamily: "Inter_400Regular", color: Colors.light.text, fontStyle: "italic", lineHeight: 24 },
  detailGrid: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12 },
  detailRow: { flexDirection: "row", justifyContent: "space-between" },
  detailLabel: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 14, color: Colors.light.text, fontFamily: "Inter_600SemiBold" },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
