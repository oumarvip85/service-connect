import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import Colors from "@/constants/colors";

const FAQ = [
  { q: "Comment passer une commande ?", a: "Sélectionnez un service depuis l'accueil, décrivez votre besoin, indiquez votre adresse et choisissez votre mode de paiement. Un prestataire sera trouvé rapidement." },
  { q: "Comment annuler une commande ?", a: "Vous pouvez annuler votre commande depuis la page 'Mes commandes' tant que le prestataire n'a pas encore accepté la mission." },
  { q: "Quels modes de paiement sont acceptés ?", a: "Nous acceptons Wave CI, Orange Money, MTN MoMo et les paiements en espèces directement au prestataire." },
  { q: "Comment contacter un prestataire ?", a: "Une fois votre commande acceptée, vous pouvez échanger via le chat ou appeler directement le prestataire depuis la page de suivi." },
  { q: "Comment obtenir un remboursement ?", a: "En cas de problème, ouvrez un ticket de support. Notre équipe examine chaque demande sous 48h ouvrées." },
  { q: "Comment laisser un avis ?", a: "Après chaque service terminé, un bouton 'Évaluer' apparaît dans vos commandes. Votre avis aide la communauté." },
];

const CATEGORIES = [
  { id: "commande", label: "Problème commande", icon: "receipt-outline" },
  { id: "paiement", label: "Problème paiement", icon: "wallet-outline" },
  { id: "prestataire", label: "Signaler un prestataire", icon: "person-outline" },
  { id: "technique", label: "Problème technique", icon: "bug-outline" },
  { id: "remboursement", label: "Demande remboursement", icon: "arrow-undo-outline" },
  { id: "autre", label: "Autre", icon: "help-circle-outline" },
];

export default function Support() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showTicket, setShowTicket] = useState(false);
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submitTicket = async () => {
    if (!category) { Alert.alert("Erreur", "Choisissez une catégorie."); return; }
    if (!message.trim()) { Alert.alert("Erreur", "Décrivez votre problème."); return; }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    setShowTicket(false);
    setCategory("");
    setMessage("");
    Alert.alert("Ticket envoyé", "Votre demande a été transmise à notre équipe. Nous vous répondrons sous 24-48h.");
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Aide & Support</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {!showTicket ? (
          <>
            <View style={styles.banner}>
              <View style={styles.bannerIcon}>
                <Ionicons name="headset" size={28} color={Colors.primary} />
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.bannerTitle}>Besoin d'aide ?</Text>
                <Text style={styles.bannerSub}>Notre équipe est disponible 7j/7 de 8h à 22h</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.ticketBtn} onPress={() => setShowTicket(true)}>
              <View style={styles.ticketBtnIcon}>
                <Ionicons name="create" size={22} color="#FFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketBtnTitle}>Ouvrir un ticket</Text>
                <Text style={styles.ticketBtnSub}>Décrivez votre problème, nous vous répondons sous 24h</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFF" />
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Questions fréquentes</Text>
            {FAQ.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.faqCard, openFaq === i && styles.faqCardOpen]}
                onPress={() => setOpenFaq(openFaq === i ? null : i)}
                activeOpacity={0.8}
              >
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQuestion}>{item.q}</Text>
                  <Ionicons name={openFaq === i ? "chevron-up" : "chevron-down"} size={18} color="#6B7280" />
                </View>
                {openFaq === i && (
                  <Text style={styles.faqAnswer}>{item.a}</Text>
                )}
              </TouchableOpacity>
            ))}

            <Text style={styles.sectionTitle}>Nous contacter</Text>
            <View style={styles.contactCard}>
              <TouchableOpacity style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons name="call" size={20} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>Téléphone</Text>
                  <Text style={styles.contactVal}>+225 27 20 00 00 00</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
              </TouchableOpacity>
              <View style={styles.contactDivider} />
              <TouchableOpacity style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons name="mail" size={20} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactVal}>support@alloservice.ci</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
              </TouchableOpacity>
            </View>

            <View style={{ height: 24 }} />
          </>
        ) : (
          <View style={styles.ticketForm}>
            <Text style={styles.ticketFormTitle}>Ouvrir un ticket</Text>
            <Text style={styles.fieldLabel}>Catégorie *</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, category === cat.id && styles.catChipActive]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Ionicons name={cat.icon as any} size={16} color={category === cat.id ? "#FFF" : Colors.primary} />
                  <Text style={[styles.catChipText, category === cat.id && styles.catChipTextActive]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Description du problème *</Text>
            <TextInput
              style={styles.textarea}
              placeholder="Décrivez votre problème en détail..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              value={message}
              onChangeText={setMessage}
              maxLength={1000}
            />
            <Text style={styles.fieldHint}>{message.length}/1000</Text>

            <View style={styles.formActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowTicket(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
                onPress={submitTicket}
                disabled={isLoading}
              >
                <Text style={styles.submitText}>{isLoading ? "Envoi..." : "Envoyer"}</Text>
              </TouchableOpacity>
            </View>
            <View style={{ height: 24 }} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  body: { flex: 1 },
  banner: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: "#FFF", borderRadius: 16, margin: 16, marginBottom: 12, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  bannerIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  bannerText: { flex: 1 },
  bannerTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  bannerSub: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  ticketBtn: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: Colors.primary, borderRadius: 16, marginHorizontal: 16, marginBottom: 24, padding: 16 },
  ticketBtnIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  ticketBtnTitle: { fontSize: 15, fontWeight: "700", color: "#FFF" },
  ticketBtnSub: { fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937", marginHorizontal: 16, marginBottom: 12 },
  faqCard: { backgroundColor: "#FFF", borderRadius: 14, marginHorizontal: 16, marginBottom: 8, padding: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 },
  faqCardOpen: { borderWidth: 1.5, borderColor: Colors.primary + "40" },
  faqHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: "600", color: "#1F2937" },
  faqAnswer: { fontSize: 13, color: "#6B7280", marginTop: 12, lineHeight: 20 },
  contactCard: { backgroundColor: "#FFF", borderRadius: 16, marginHorizontal: 16, marginBottom: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2, overflow: "hidden" },
  contactRow: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  contactIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center" },
  contactLabel: { fontSize: 12, color: "#9CA3AF" },
  contactVal: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  contactDivider: { height: 1, backgroundColor: "#F3F4F6", marginHorizontal: 16 },
  ticketForm: { padding: 20 },
  ticketFormTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginBottom: 20 },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 10, marginTop: 16 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FFF", borderWidth: 1.5, borderColor: Colors.primary + "50", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catChipText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  catChipTextActive: { color: "#FFF" },
  textarea: { backgroundColor: "#FFF", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 14, padding: 14, fontSize: 14, color: "#1F2937", minHeight: 130 },
  fieldHint: { fontSize: 11, color: "#9CA3AF", marginTop: 4 },
  formActions: { flexDirection: "row", gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  cancelText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  submitBtn: { flex: 2, backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  submitBtnDisabled: { backgroundColor: "#D1D5DB" },
  submitText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
