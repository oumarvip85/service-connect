import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const SERVICE_CATEGORIES = [
  "Plomberie", "Électricité", "Ménage", "Livraison", "Taxi / Transport",
  "Réparation électronique", "Jardinage", "Peinture / BTP",
  "Cuisine / Traiteur", "Coiffure / Beauté", "Sécurité", "Autre",
];

const EXPERIENCE_OPTIONS = ["Moins d'1 an", "1-2 ans", "3-5 ans", "5-10 ans", "Plus de 10 ans"];

const ZONES = [
  "Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo",
  "Marcory", "Treichville", "Port-Bouët", "Attécoubé",
  "Koumassi", "Bingerville", "Grand-Bassam", "Toute la ville",
];

export default function ProfessionalSetupScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, updateProviderProfile } = useAuth();

  const [idCardPhoto, setIdCardPhoto] = useState<string | undefined>(undefined);
  const [selfieWithId, setSelfieWithId] = useState<string | undefined>(undefined);
  const [certificate, setCertificate] = useState<string | undefined>(undefined);
  const [serviceCategory, setServiceCategory] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [serviceLocation, setServiceLocation] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [description, setDescription] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  const [showZones, setShowZones] = useState(false);
  const [showExperience, setShowExperience] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async (setter: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setter(result.assets[0].uri);
  };

  const handleSave = async () => {
    if (!serviceCategory || !serviceLocation || !yearsExperience) {
      setError("Veuillez remplir la catégorie, la zone et les années d'expérience.");
      return;
    }
    setIsLoading(true);
    await updateProviderProfile({
      idCardPhoto,
      selfieWithId,
      professionalCertificate: certificate,
      serviceType: serviceType || serviceCategory,
      serviceLocation,
      serviceCategory,
      yearsExperience,
      description: description.trim(),
      status: "offline",
      isProfileComplete: true,
    });
    setIsLoading(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(provider)");
  };

  const DocPicker = ({ label, uri, onPick, optional = true }: { label: string; uri?: string; onPick: () => void; optional?: boolean }) => (
    <View style={styles.docItem}>
      <View style={styles.docInfo}>
        <Ionicons name="document-outline" size={20} color={uri ? Colors.success : Colors.light.textTertiary} />
        <View>
          <Text style={styles.docLabel}>{label}</Text>
          {optional && <Text style={styles.docOptional}>Optionnel</Text>}
        </View>
      </View>
      <Pressable style={[styles.docBtn, uri && styles.docBtnDone]} onPress={onPick}>
        {uri ? (
          <>
            <Image source={{ uri }} style={styles.docThumb} />
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
          </>
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={16} color={Colors.primary} />
            <Text style={styles.docBtnText}>Ajouter</Text>
          </>
        )}
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <View style={styles.headerIcon}>
            <Ionicons name="construct" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Profil Professionnel</Text>
            <Text style={styles.headerSub}>Bonjour {user?.firstName} ! Complétez vos infos</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Documents d'identité</Text>
          <Text style={styles.cardSub}>Tous les documents sont optionnels pour le moment</Text>
          <DocPicker label="Photo pièce d'identité" uri={idCardPhoto} onPick={() => pickImage(setIdCardPhoto)} />
          <DocPicker label="Selfie avec pièce d'identité" uri={selfieWithId} onPick={() => pickImage(setSelfieWithId)} />
          <DocPicker label="Certificat professionnel" uri={certificate} onPick={() => pickImage(setCertificate)} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informations du service</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Catégorie de service *</Text>
            <Pressable style={styles.inputWrapper} onPress={() => { setShowCategories(!showCategories); setShowZones(false); setShowExperience(false); }}>
              <Ionicons name="grid-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <Text style={[styles.inputText, !serviceCategory && { color: Colors.light.textTertiary }]}>
                {serviceCategory || "Choisir une catégorie..."}
              </Text>
              <Ionicons name={showCategories ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>
            {showCategories && (
              <View style={styles.dropdown}>
                {SERVICE_CATEGORIES.map((c) => (
                  <Pressable key={c} style={[styles.dropdownItem, c === serviceCategory && styles.dropdownItemActive]} onPress={() => { setServiceCategory(c); setShowCategories(false); }}>
                    <Text style={[styles.dropdownText, c === serviceCategory && { color: Colors.primary }]}>{c}</Text>
                    {c === serviceCategory && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Précision du service</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="hammer-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <TextInput
                style={styles.inputField}
                placeholder="Ex: Plombier sanitaire, électricien industriel..."
                placeholderTextColor={Colors.light.textTertiary}
                value={serviceType}
                onChangeText={setServiceType}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Zone de service *</Text>
            <Pressable style={styles.inputWrapper} onPress={() => { setShowZones(!showZones); setShowCategories(false); setShowExperience(false); }}>
              <Ionicons name="location-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <Text style={[styles.inputText, !serviceLocation && { color: Colors.light.textTertiary }]}>
                {serviceLocation || "Choisir une zone..."}
              </Text>
              <Ionicons name={showZones ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>
            {showZones && (
              <View style={styles.dropdown}>
                {ZONES.map((z) => (
                  <Pressable key={z} style={[styles.dropdownItem, z === serviceLocation && styles.dropdownItemActive]} onPress={() => { setServiceLocation(z); setShowZones(false); }}>
                    <Text style={[styles.dropdownText, z === serviceLocation && { color: Colors.primary }]}>{z}</Text>
                    {z === serviceLocation && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Années d'expérience *</Text>
            <Pressable style={styles.inputWrapper} onPress={() => { setShowExperience(!showExperience); setShowCategories(false); setShowZones(false); }}>
              <Ionicons name="briefcase-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <Text style={[styles.inputText, !yearsExperience && { color: Colors.light.textTertiary }]}>
                {yearsExperience || "Sélectionner..."}
              </Text>
              <Ionicons name={showExperience ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>
            {showExperience && (
              <View style={styles.dropdown}>
                {EXPERIENCE_OPTIONS.map((e) => (
                  <Pressable key={e} style={[styles.dropdownItem, e === yearsExperience && styles.dropdownItemActive]} onPress={() => { setYearsExperience(e); setShowExperience(false); }}>
                    <Text style={[styles.dropdownText, e === yearsExperience && { color: Colors.primary }]}>{e}</Text>
                    {e === yearsExperience && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description du service</Text>
            <View style={[styles.inputWrapper, { height: 100, alignItems: "flex-start", paddingVertical: 12 }]}>
              <TextInput
                style={[styles.inputField, { textAlignVertical: "top" }]}
                placeholder="Décrivez votre service, vos compétences et votre expérience..."
                placeholderTextColor={Colors.light.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable style={({ pressed }) => [styles.saveBtn, { opacity: isLoading || pressed ? 0.9 : 1 }]} onPress={handleSave} disabled={isLoading}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.saveBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            {isLoading ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="rocket-outline" size={20} color="#fff" />
                <Text style={styles.saveBtnText}>Commencer à travailler</Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTop: { flexDirection: "row", gap: 14, alignItems: "center" },
  headerIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: "rgba(249,115,22,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2 },
  content: { padding: 20, gap: 16 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 14, shadowColor: "rgba(0,0,0,0.06)", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text },
  cardSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: -8 },
  docItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  docInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  docLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  docOptional: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  docBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.primary + "15", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  docBtnDone: { backgroundColor: Colors.success + "15" },
  docThumb: { width: 24, height: 24, borderRadius: 4 },
  docBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  inputGroup: { gap: 7 },
  inputLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  dropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden", maxHeight: 200 },
  dropdownItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  dropdownItemActive: { backgroundColor: Colors.primary + "10" },
  dropdownText: { fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(239,68,68,0.08)", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "rgba(239,68,68,0.2)" },
  errorText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.error },
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
