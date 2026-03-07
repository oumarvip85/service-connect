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

type TicketCategory = "technical" | "payment" | "client" | "mission" | "other";

const CATEGORIES: { id: TicketCategory; label: string; icon: string; color: string }[] = [
  { id: "technical", label: "Problème technique", icon: "bug-outline", color: Colors.error },
  { id: "payment", label: "Problème de paiement", icon: "card-outline", color: Colors.warning },
  { id: "client", label: "Problème avec un client", icon: "person-outline", color: Colors.primary },
  { id: "mission", label: "Problème de mission", icon: "briefcase-outline", color: Colors.info },
  { id: "other", label: "Autre problème", icon: "ellipsis-horizontal-circle-outline", color: Colors.light.textSecondary },
];

const FAQ = [
  { q: "Comment fonctionne la commission ?", a: "AlloService prélève 15% sur chaque mission réalisée. Le reste est versé sur votre compte et disponible pour retrait." },
  { q: "Quand puis-je retirer mes gains ?", a: "Vous pouvez faire une demande de retrait à tout moment. Les retraits sont traités sous 24-48h ouvrables." },
  { q: "Un client a annulé sa commande, que faire ?", a: "Si l'annulation est de la faute du client, contactez le support. Nous examinerons la situation et pourrons vous verser une indemnisation." },
  { q: "Comment améliorer ma note ?", a: "Soyez ponctuel, professionnel et communiquez clairement avec vos clients. Une bonne note attire plus de demandes." },
];

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [tab, setTab] = useState<"ticket" | "faq">("ticket");
  const [category, setCategory] = useState<TicketCategory>("technical");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleSubmit = () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert("Erreur", "Veuillez remplir l'objet et la description du problème.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Support technique</Text>
        <Text style={styles.headerSub}>Nous sommes là pour vous aider</Text>
        <View style={styles.tabRow}>
          <Pressable style={[styles.tabBtn, tab === "ticket" && styles.tabBtnActive]} onPress={() => setTab("ticket")}>
            <Ionicons name="create-outline" size={16} color={tab === "ticket" ? Colors.navy : "rgba(255,255,255,0.6)"} />
            <Text style={[styles.tabText, tab === "ticket" && styles.tabTextActive]}>Ouvrir un ticket</Text>
          </Pressable>
          <Pressable style={[styles.tabBtn, tab === "faq" && styles.tabBtnActive]} onPress={() => setTab("faq")}>
            <Ionicons name="help-circle-outline" size={16} color={tab === "faq" ? Colors.navy : "rgba(255,255,255,0.6)"} />
            <Text style={[styles.tabText, tab === "faq" && styles.tabTextActive]}>FAQ</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">
        {tab === "ticket" && !submitted && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Catégorie du problème</Text>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={[styles.categoryItem, category === cat.id && styles.categoryItemActive]}
                  onPress={() => setCategory(cat.id)}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: cat.color + "15" }]}>
                    <Ionicons name={cat.icon as any} size={20} color={cat.color} />
                  </View>
                  <Text style={styles.categoryLabel}>{cat.label}</Text>
                  {category === cat.id && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                </Pressable>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Détails du problème</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Objet</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Ex: Paiement non reçu pour mission #1234"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={subject}
                    onChangeText={setSubject}
                  />
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <View style={[styles.inputWrapper, { height: 120, alignItems: "flex-start", paddingVertical: 12 }]}>
                  <TextInput
                    style={[styles.inputField, { textAlignVertical: "top" }]}
                    placeholder="Décrivez votre problème en détail. Plus vous êtes précis, plus vite nous pouvons vous aider."
                    placeholderTextColor={Colors.light.textTertiary}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={5}
                  />
                </View>
              </View>
            </View>

            <Pressable style={styles.submitBtn} onPress={handleSubmit}>
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.submitGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="send-outline" size={20} color="#fff" />
                <Text style={styles.submitText}>Envoyer le ticket</Text>
              </LinearGradient>
            </Pressable>

            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>Besoin d'une aide immédiate ?</Text>
              <Pressable style={styles.contactBtn}>
                <Ionicons name="call-outline" size={20} color={Colors.primary} />
                <Text style={styles.contactBtnText}>Appeler le support : +225 27 20 XX XX</Text>
              </Pressable>
              <Pressable style={styles.contactBtn}>
                <Ionicons name="logo-whatsapp" size={20} color={Colors.success} />
                <Text style={styles.contactBtnText}>WhatsApp : +225 07 XX XX XX</Text>
              </Pressable>
            </View>
          </>
        )}

        {tab === "ticket" && submitted && (
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={56} color={Colors.success} />
            </View>
            <Text style={styles.successTitle}>Ticket envoyé !</Text>
            <Text style={styles.successText}>
              Votre ticket a été enregistré avec succès. Notre équipe support vous répondra dans les 24h ouvrables par email ou téléphone.
            </Text>
            <Text style={styles.ticketRef}>Référence : #TKT-{Date.now().toString().slice(-6)}</Text>
            <Pressable style={styles.newTicketBtn} onPress={() => { setSubmitted(false); setSubject(""); setMessage(""); }}>
              <Text style={styles.newTicketBtnText}>Nouveau ticket</Text>
            </Pressable>
          </View>
        )}

        {tab === "faq" && (
          <View style={styles.faqList}>
            {FAQ.map((item, idx) => (
              <Pressable key={idx} style={styles.faqItem} onPress={() => setOpenFaq(openFaq === idx ? null : idx)}>
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQuestion}>{item.q}</Text>
                  <Ionicons name={openFaq === idx ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
                </View>
                {openFaq === idx && <Text style={styles.faqAnswer}>{item.a}</Text>}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 8 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  tabRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 4, gap: 4, marginTop: 6 },
  tabBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 9 },
  tabBtnActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.6)" },
  tabTextActive: { color: Colors.navy, fontFamily: "Inter_700Bold" },
  content: { padding: 16, gap: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 10, borderWidth: 1, borderColor: Colors.light.border },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  categoryItem: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border },
  categoryItemActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "05" },
  categoryIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  categoryLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  inputGroup: { gap: 7 },
  inputLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  submitBtn: { borderRadius: 14, overflow: "hidden" },
  submitGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  submitText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  contactCard: { backgroundColor: "#fff", borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: Colors.light.border },
  contactTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.light.text },
  contactBtn: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: Colors.light.background, borderRadius: 10, padding: 12 },
  contactBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  successCard: { alignItems: "center", gap: 14, paddingVertical: 32 },
  successIcon: { width: 90, height: 90, borderRadius: 26, backgroundColor: Colors.success + "15", alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.light.text },
  successText: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  ticketRef: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary, backgroundColor: Colors.primary + "10", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  newTicketBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  newTicketBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  faqList: { gap: 10 },
  faqItem: { backgroundColor: "#fff", borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: Colors.light.border },
  faqHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  faqQuestion: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  faqAnswer: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
