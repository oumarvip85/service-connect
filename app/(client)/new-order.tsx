import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { AuthWall } from "./index";
import Colors from "@/constants/colors";

const SERVICE_CATEGORIES = [
  { id: "plomberie", label: "Plomberie", icon: "water" },
  { id: "electricite", label: "Électricité", icon: "flash" },
  { id: "menage", label: "Ménage", icon: "sparkles" },
  { id: "livraison", label: "Livraison", icon: "bicycle" },
  { id: "reparation", label: "Réparation", icon: "construct" },
  { id: "taxi", label: "Taxi / VTC", icon: "car" },
  { id: "jardinage", label: "Jardinage", icon: "leaf" },
  { id: "peinture", label: "Peinture", icon: "color-palette" },
  { id: "garde", label: "Garde enfant", icon: "happy" },
  { id: "coiffure", label: "Coiffure", icon: "cut" },
  { id: "informatique", label: "Informatique", icon: "laptop" },
  { id: "demenagement", label: "Déménagement", icon: "cube" },
];

const ZONES = ["Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo", "Marcory", "Treichville", "Koumassi", "Port-Bouet", "Bingerville"];

const PAYMENT_MODES = [
  { id: "wave", label: "Wave CI", icon: "phone-portrait" },
  { id: "orange", label: "Orange Money", icon: "phone-portrait" },
  { id: "mtn", label: "MTN MoMo", icon: "phone-portrait" },
  { id: "cash", label: "Espèces", icon: "cash" },
];

export default function NewOrder() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; categoryLabel?: string }>();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(params.category || "");
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState(params.categoryLabel || "");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stepError, setStepError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!user) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Nouvelle demande</Text>
        </LinearGradient>
        <AuthWall message="Connectez-vous pour passer une commande de service." />
      </View>
    );
  }

  const handleContinue = () => {
    setStepError("");
    if (step === 2) {
      if (!description.trim()) { setStepError("Veuillez décrire votre besoin."); return; }
      if (!address.trim()) { setStepError("Veuillez indiquer votre adresse."); return; }
      if (!selectedZone) { setStepError("Veuillez choisir une commune."); return; }
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    setStepError("");
    if (!paymentMode) { setStepError("Veuillez choisir un mode de paiement."); return; }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setIsLoading(false);
    setSubmitted(true);
  };

  const STEPS = ["Service", "Détails", "Paiement"];

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={72} color={Colors.primary} />
        </View>
        <Text style={styles.successTitle}>Demande envoyée !</Text>
        <Text style={styles.successText}>
          {`Votre demande de ${selectedCategoryLabel} à ${selectedZone} a bien été soumise.\n\nUn prestataire va vous contacter très prochainement.`}
        </Text>
        <TouchableOpacity style={styles.successBtn} onPress={() => router.replace("/(client)/orders")}>
          <Ionicons name="list" size={18} color="#FFF" />
          <Text style={styles.successBtnText}>Voir mes commandes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.successBtnOutline} onPress={() => router.replace("/(client)")}>
          <Text style={styles.successBtnOutlineText}>Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nouvelle demande</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.stepsRow}>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.stepItem}>
              <View style={[styles.stepDot, i + 1 <= step && styles.stepDotActive]}>
                {i + 1 < step ? (
                  <Ionicons name="checkmark" size={12} color="#FFF" />
                ) : (
                  <Text style={styles.stepDotText}>{i + 1}</Text>
                )}
              </View>
              <Text style={[styles.stepLabel, i + 1 <= step && styles.stepLabelActive]}>{s}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Choisissez un service</Text>
            <View style={styles.categoriesGrid}>
              {SERVICE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catCard, selectedCategory === cat.id && styles.catCardActive]}
                  onPress={() => { setSelectedCategory(cat.id); setSelectedCategoryLabel(cat.label); }}
                >
                  <Ionicons name={cat.icon as any} size={24} color={selectedCategory === cat.id ? "#FFF" : Colors.primary} />
                  <Text style={[styles.catLabel, selectedCategory === cat.id && styles.catLabelActive]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Détails de votre demande</Text>

            <Text style={styles.fieldLabel}>Description du problème *</Text>
            <TextInput
              style={styles.textarea}
              placeholder="Décrivez en détail votre besoin..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
              maxLength={500}
            />
            <Text style={styles.fieldHint}>{description.length}/500 caractères</Text>

            <Text style={styles.fieldLabel}>Adresse exacte *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="location-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.input}
                placeholder="Ex: Rue des Jardins, Riviera 3"
                placeholderTextColor="#9CA3AF"
                value={address}
                onChangeText={setAddress}
              />
            </View>

            <Text style={styles.fieldLabel}>Zone / Commune *</Text>
            <View style={styles.zonesGrid}>
              {ZONES.map((z) => (
                <TouchableOpacity
                  key={z}
                  style={[styles.zoneChip, selectedZone === z && styles.zoneChipActive]}
                  onPress={() => setSelectedZone(z)}
                >
                  <Text style={[styles.zoneText, selectedZone === z && styles.zoneTextActive]}>{z}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Date souhaitée (optionnel)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="calendar-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.input}
                placeholder="Ex: 08/03/2026"
                placeholderTextColor="#9CA3AF"
                value={scheduledDate}
                onChangeText={setScheduledDate}
                keyboardType="numbers-and-punctuation"
              />
            </View>

            <Text style={styles.fieldLabel}>Heure souhaitée (optionnel)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="time-outline" size={18} color="#9CA3AF" />
              <TextInput
                style={styles.input}
                placeholder="Ex: 14:00"
                placeholderTextColor="#9CA3AF"
                value={scheduledTime}
                onChangeText={setScheduledTime}
                keyboardType="numbers-and-punctuation"
              />
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Mode de paiement</Text>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Récapitulatif</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Service</Text>
                <Text style={styles.summaryVal}>{selectedCategoryLabel}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Zone</Text>
                <Text style={styles.summaryVal}>{selectedZone}</Text>
              </View>
              {(scheduledDate || scheduledTime) && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>Horaire</Text>
                  <Text style={styles.summaryVal}>{scheduledDate} {scheduledTime}</Text>
                </View>
              )}
            </View>

            <Text style={styles.fieldLabel}>Choisissez un mode de paiement *</Text>
            {PAYMENT_MODES.map((pm) => (
              <TouchableOpacity
                key={pm.id}
                style={[styles.paymentCard, paymentMode === pm.id && styles.paymentCardActive]}
                onPress={() => setPaymentMode(pm.id)}
              >
                <Ionicons name={pm.icon as any} size={22} color={paymentMode === pm.id ? Colors.primary : "#6B7280"} />
                <Text style={[styles.paymentLabel, paymentMode === pm.id && styles.paymentLabelActive]}>{pm.label}</Text>
                {paymentMode === pm.id && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} style={{ marginLeft: "auto" }} />}
              </TouchableOpacity>
            ))}

            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={16} color={Colors.primary} />
              <Text style={styles.infoText}>
                Le prix final sera communiqué par le prestataire avant le début de la prestation.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 + 8 : insets.bottom + 8 }]}>
        {stepError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color="#EF4444" />
            <Text style={styles.errorText}>{stepError}</Text>
          </View>
        ) : null}
        {step < 3 ? (
          <TouchableOpacity
            style={[styles.nextBtn, (!selectedCategory && step === 1) && styles.nextBtnDisabled]}
            onPress={handleContinue}
            disabled={step === 1 && !selectedCategory}
          >
            <Text style={styles.nextBtnText}>Continuer</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, isLoading && styles.nextBtnDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Ionicons name="send" size={18} color="#FFF" />
            <Text style={styles.nextBtnText}>{isLoading ? "Envoi en cours..." : "Envoyer la demande"}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  stepsRow: { flexDirection: "row", justifyContent: "center", gap: 24 },
  stepItem: { alignItems: "center", gap: 4 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  stepDotActive: { backgroundColor: Colors.primary },
  stepDotText: { fontSize: 12, fontWeight: "700", color: "rgba(255,255,255,0.7)" },
  stepLabel: { fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: "500" },
  stepLabelActive: { color: "#FFF" },
  body: { flex: 1 },
  stepContent: { padding: 20 },
  stepTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginBottom: 20 },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { width: "30%", backgroundColor: "#FFF", borderRadius: 14, padding: 14, alignItems: "center", gap: 8, borderWidth: 2, borderColor: "transparent", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 1 },
  catCardActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catLabel: { fontSize: 12, fontWeight: "600", color: "#374151", textAlign: "center" },
  catLabelActive: { color: "#FFF" },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 8, marginTop: 16 },
  fieldHint: { fontSize: 11, color: "#9CA3AF", marginTop: 4 },
  textarea: { backgroundColor: "#FFF", borderRadius: 12, borderWidth: 1.5, borderColor: "#E5E7EB", padding: 14, fontSize: 14, color: "#1F2937", minHeight: 110 },
  inputWrap: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", borderRadius: 12, borderWidth: 1.5, borderColor: "#E5E7EB", paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  input: { flex: 1, fontSize: 14, color: "#1F2937" },
  zonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  zoneChip: { backgroundColor: "#FFF", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  zoneChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  zoneText: { fontSize: 13, fontWeight: "500", color: "#6B7280" },
  zoneTextActive: { color: "#FFF" },
  summaryCard: { backgroundColor: "#FFF", borderRadius: 16, padding: 16, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  summaryTitle: { fontSize: 15, fontWeight: "700", color: "#1F2937", marginBottom: 12 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  summaryTotal: { borderBottomWidth: 0, marginTop: 4 },
  summaryKey: { fontSize: 13, color: "#6B7280" },
  summaryVal: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
  summaryTotalKey: { fontSize: 13, fontWeight: "700", color: Colors.primary },
  summaryTotalVal: { fontSize: 13, fontWeight: "700", color: Colors.primary },
  paymentCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFF", borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: "#E5E7EB" },
  paymentCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "08" },
  paymentLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  paymentLabelActive: { color: Colors.primary },
  infoBox: { flexDirection: "row", gap: 8, backgroundColor: Colors.primary + "10", borderRadius: 10, padding: 12, marginTop: 16 },
  infoText: { flex: 1, fontSize: 12, color: Colors.primary, lineHeight: 18 },
  footer: { backgroundColor: "#FFF", padding: 16, borderTopWidth: 1, borderTopColor: "#F3F4F6", gap: 10 },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  nextBtnDisabled: { backgroundColor: "#D1D5DB" },
  nextBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  errorBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#FEE2E2", borderRadius: 10, padding: 12 },
  errorText: { flex: 1, fontSize: 13, color: "#EF4444", fontWeight: "600" },
  successContainer: { flex: 1, backgroundColor: "#F9FAFB", alignItems: "center", justifyContent: "center", padding: 32 },
  successIcon: { marginBottom: 20 },
  successTitle: { fontSize: 24, fontWeight: "700", color: "#1F2937", marginBottom: 16, textAlign: "center" },
  successText: { fontSize: 15, color: "#6B7280", textAlign: "center", lineHeight: 24, marginBottom: 32 },
  successBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", marginBottom: 12 },
  successBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  successBtnOutline: { borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, width: "100%", alignItems: "center" },
  successBtnOutlineText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
});
