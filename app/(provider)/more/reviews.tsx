import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Colors from "@/constants/colors";

interface Review {
  id: string;
  client: string;
  rating: number;
  comment: string;
  date: string;
  service: string;
}

function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons key={i} name={i <= rating ? "star" : "star-outline"} size={size} color={Colors.warning} />
      ))}
    </View>
  );
}

export default function ReviewsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [replyId, setReplyId] = useState<string | null>(null);
  const reviews: Review[] = [];

  const avgRating = reviews.length > 0 ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((n) => ({ n, count: reviews.filter((r) => r.rating === n).length }));

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Avis clients</Text>
        {reviews.length > 0 ? (
          <View style={styles.ratingOverview}>
            <Text style={styles.avgRating}>{avgRating.toFixed(1)}</Text>
            <View style={styles.ratingRight}>
              <Stars rating={Math.round(avgRating)} size={20} />
              <Text style={styles.ratingCount}>Basé sur {reviews.length} avis</Text>
              <View style={styles.ratingBars}>
                {ratingCounts.map(({ n, count }) => (
                  <View key={n} style={styles.ratingBarRow}>
                    <Text style={styles.ratingBarLabel}>{n}★</Text>
                    <View style={styles.ratingBarBg}>
                      <View style={[styles.ratingBarFill, { width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : "0%" }]} />
                    </View>
                    <Text style={styles.ratingBarCount}>{count}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.noRatingBox}>
            <Stars rating={0} size={20} />
            <Text style={styles.noRatingText}>Aucun avis pour l'instant</Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        {reviews.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="star-outline" size={52} color={Colors.light.textTertiary} />
            <Text style={styles.emptyTitle}>Aucun avis reçu</Text>
            <Text style={styles.emptyHint}>Les avis de vos clients apparaîtront ici après chaque mission terminée</Text>
          </View>
        ) : reviews.map((review) => (
          <View key={review.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <View style={styles.clientAvatar}>
                <Text style={styles.clientAvatarText}>{review.client[0]}</Text>
              </View>
              <View style={styles.reviewInfo}>
                <Text style={styles.clientName}>{review.client}</Text>
                <Text style={styles.reviewService}>{review.service} · {review.date}</Text>
                <Stars rating={review.rating} />
              </View>
            </View>
            <Text style={styles.reviewComment}>{review.comment}</Text>
            {replyId === review.id ? (
              <View style={styles.replyBox}>
                <View style={styles.replyInput}>
                  <Text style={styles.replyInputText}>Écrire votre réponse...</Text>
                </View>
                <View style={styles.replyActions}>
                  <Pressable style={styles.cancelReply} onPress={() => setReplyId(null)}>
                    <Text style={styles.cancelReplyText}>Annuler</Text>
                  </Pressable>
                  <Pressable style={styles.sendReply} onPress={() => setReplyId(null)}>
                    <Text style={styles.sendReplyText}>Répondre</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable style={styles.replyBtn} onPress={() => setReplyId(review.id)}>
                <Ionicons name="chatbubble-outline" size={14} color={Colors.light.textTertiary} />
                <Text style={styles.replyBtnText}>Répondre à cet avis</Text>
              </Pressable>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  ratingOverview: { flexDirection: "row", gap: 20, alignItems: "center", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 16 },
  avgRating: { fontSize: 52, fontFamily: "Inter_700Bold", color: "#fff" },
  ratingRight: { flex: 1, gap: 6 },
  ratingCount: { fontSize: 12, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  ratingBars: { gap: 4 },
  ratingBarRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  ratingBarLabel: { fontSize: 11, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_500Medium", width: 24 },
  ratingBarBg: { flex: 1, height: 6, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 3 },
  ratingBarFill: { height: "100%", backgroundColor: Colors.warning, borderRadius: 3 },
  ratingBarCount: { fontSize: 11, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", width: 16, textAlign: "right" },
  noRatingBox: { backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  noRatingText: { fontSize: 14, color: "rgba(255,255,255,0.6)", fontFamily: "Inter_400Regular" },
  content: { padding: 16, gap: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary },
  emptyHint: { fontSize: 13, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32, lineHeight: 20 },
  reviewCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: Colors.light.border },
  reviewHeader: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  clientAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  clientAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.primary },
  reviewInfo: { flex: 1, gap: 3 },
  clientName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  reviewService: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  reviewComment: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 21 },
  replyBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  replyBtnText: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  replyBox: { backgroundColor: Colors.light.background, borderRadius: 10, padding: 10, gap: 8 },
  replyInput: { borderWidth: 1, borderColor: Colors.light.border, borderRadius: 8, padding: 10, minHeight: 60, backgroundColor: "#fff" },
  replyInputText: { color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", fontSize: 14 },
  replyActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  cancelReply: { paddingHorizontal: 14, paddingVertical: 8 },
  cancelReplyText: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_500Medium" },
  sendReply: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  sendReplyText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },
});
