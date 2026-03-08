import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import Colors from "@/constants/colors";

export default function Review() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const TAGS = ["Ponctuel", "Professionnel", "Propre", "Efficace", "Communicatif", "Rapport qualité/prix", "Je recommande"];

  const RATING_LABELS = ["", "Très mauvais", "Insuffisant", "Correct", "Bien", "Excellent"];

  const toggleTag = (tag: string) => {
    setTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  const submit = async () => {
    if (rating === 0) {
      Alert.alert("Erreur", "Veuillez donner une note.");
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    Alert.alert(
      "Avis envoyé !",
      "Merci pour votre évaluation. Elle aide la communauté AlloService.",
      [{ text: "OK", onPress: () => router.replace("/(client)/orders") }]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Évaluer le prestataire</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.providerCard}>
          <View style={styles.providerAvatar}>
            <Text style={styles.providerAvatarText}>K</Text>
          </View>
          <View>
            <Text style={styles.providerName}>Koné Abdoulaye</Text>
            <Text style={styles.providerService}>Plombier • Commande #{orderId}</Text>
          </View>
        </View>

        <View style={styles.ratingCard}>
          <Text style={styles.ratingTitle}>Votre note globale</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                onPressIn={() => setHovered(star)}
                onPressOut={() => setHovered(0)}
                style={styles.starBtn}
              >
                <Ionicons
                  name={(hovered || rating) >= star ? "star" : "star-outline"}
                  size={40}
                  color={(hovered || rating) >= star ? "#F59E0B" : "#D1D5DB"}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={styles.ratingLabel}>{RATING_LABELS[rating]}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qualités observées</Text>
          <View style={styles.tagsWrap}>
            {TAGS.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, tags.includes(tag) && styles.tagActive]}
                onPress={() => toggleTag(tag)}
              >
                {tags.includes(tag) && <Ionicons name="checkmark" size={14} color="#FFF" />}
                <Text style={[styles.tagText, tags.includes(tag) && styles.tagTextActive]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Commentaire (optionnel)</Text>
          <TextInput
            style={styles.textarea}
            placeholder="Partagez votre expérience avec la communauté..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            value={comment}
            onChangeText={setComment}
            maxLength={500}
          />
          <Text style={styles.charCount}>{comment.length}/500</Text>
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 42 : insets.bottom + 8 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, (isLoading || rating === 0) && styles.submitBtnDisabled]}
          onPress={submit}
          disabled={isLoading || rating === 0}
        >
          <Ionicons name="send" size={18} color="#FFF" />
          <Text style={styles.submitText}>{isLoading ? "Envoi en cours..." : "Envoyer mon avis"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  body: { flex: 1 },
  providerCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: "#FFF", borderRadius: 16, margin: 16, marginBottom: 12, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  providerAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center" },
  providerAvatarText: { fontSize: 20, fontWeight: "700", color: Colors.primary },
  providerName: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
  providerService: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  ratingCard: { backgroundColor: "#FFF", borderRadius: 16, marginHorizontal: 16, marginBottom: 12, padding: 20, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  ratingTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginBottom: 16 },
  starsRow: { flexDirection: "row", gap: 8 },
  starBtn: { padding: 4 },
  ratingLabel: { fontSize: 14, fontWeight: "700", color: "#F59E0B", marginTop: 12 },
  section: { backgroundColor: "#FFF", borderRadius: 16, marginHorizontal: 16, marginBottom: 12, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937", marginBottom: 14 },
  tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F3F4F6", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: "transparent" },
  tagActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tagText: { fontSize: 13, fontWeight: "500", color: "#374151" },
  tagTextActive: { color: "#FFF" },
  textarea: { backgroundColor: "#F9FAFB", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12, padding: 14, fontSize: 14, color: "#1F2937", minHeight: 110 },
  charCount: { fontSize: 11, color: "#9CA3AF", marginTop: 6, textAlign: "right" },
  footer: { backgroundColor: "#FFF", padding: 16, borderTopWidth: 1, borderTopColor: "#F3F4F6" },
  submitBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  submitBtnDisabled: { backgroundColor: "#D1D5DB" },
  submitText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
});
