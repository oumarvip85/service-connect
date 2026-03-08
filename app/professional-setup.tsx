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
import { SERVICE_CATEGORIES, getServicesByCategory } from "@/constants/services-data";
import { addServiceRequest } from "@/lib/custom-services";

const EXPERIENCE_OPTIONS = [
  "Moins d'1 an", "1-2 ans", "3-5 ans", "5-10 ans", "Plus de 10 ans",
];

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
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedServiceName, setSelectedServiceName] = useState("");
  const [isCustomService, setIsCustomService] = useState(false);
  const [customServiceName, setCustomServiceName] = useState("");
  const [customServicePrice, setCustomServicePrice] = useState("");

  const [serviceLocation, setServiceLocation] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [description, setDescription] = useState("");

  const [showCategories, setShowCategories] = useState(false);
  const [showZones, setShowZones] = useState(false);
  const [showExperience, setShowExperience] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedCategory = SERVICE_CATEGORIES.find((c) => c.id === serviceCategory);
  const categoryServices = serviceCategory ? getServicesByCategory(serviceCategory) : [];

  const pickImage = async (setter: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setter(result.assets[0].uri);
  };

  const handleCategorySelect = (catId: string) => {
    setServiceCategory(catId);
    setSelectedServiceId("");
    setSelectedServiceName("");
    setIsCustomService(false);
    setCustomServiceName("");
    setCustomServicePrice("");
    setShowCategories(false);
  };

  const handleServiceSelect = (id: string, name: string) => {
    setSelectedServiceId(id);
    setSelectedServiceName(name);
    setIsCustomService(false);
    setCustomServiceName("");
  };

  const handleCustomServiceSelect = () => {
    setSelectedServiceId("custom");
    setSelectedServiceName("");
    setIsCustomService(true);
  };

  const handleSave = async () => {
    if (!serviceCategory || !serviceLocation || !yearsExperience) {
      setError("Veuillez remplir la catégorie, la zone et les années d'expérience.");
      return;
    }
    if (!selectedServiceId) {
      setError("Veuillez sélectionner votre service dans la catégorie choisie.");
      return;
    }
    if (isCustomService && !customServiceName.trim()) {
      setError("Veuillez saisir le nom de votre service.");
      return;
    }

    setIsLoading(true);
    setError("");

    const finalServiceName = isCustomService ? customServiceName.trim() : selectedServiceName;

    if (isCustomService && user) {
      await addServiceRequest({
        categoryId: serviceCategory,
        categoryLabel: selectedCategory?.label ?? serviceCategory,
        serviceName: customServiceName.trim(),
        basePrice: customServicePrice.trim() || "5 000",
        requestedBy: user.id,
        requestedByName: `${user.firstName} ${user.lastName}`,
        requestedByRole: "provider",
      });
    }

    await updateProviderProfile({
      idCardPhoto,
      selfieWithId,
      professionalCertificate: certificate,
      serviceType: finalServiceName,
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

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient
        colors={[Colors.navy, Colors.navyLight]}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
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

          <View style={styles.docItem}>
            <View style={styles.docInfo}>
              <Ionicons name="document-outline" size={20} color={idCardPhoto ? Colors.success : Colors.light.textTertiary} />
              <View>
                <Text style={styles.docLabel}>Photo pièce d'identité</Text>
                <Text style={styles.docOptional}>Optionnel</Text>
              </View>
            </View>
            <Pressable style={[styles.docBtn, idCardPhoto && styles.docBtnDone]} onPress={() => pickImage(setIdCardPhoto)}>
              {idCardPhoto ? (
                <>
                  <Image source={{ uri: idCardPhoto }} style={styles.docThumb} />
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

          <View style={styles.docItem}>
            <View style={styles.docInfo}>
              <Ionicons name="document-outline" size={20} color={selfieWithId ? Colors.success : Colors.light.textTertiary} />
              <View>
                <Text style={styles.docLabel}>Selfie avec pièce d'identité</Text>
                <Text style={styles.docOptional}>Optionnel</Text>
              </View>
            </View>
            <Pressable style={[styles.docBtn, selfieWithId && styles.docBtnDone]} onPress={() => pickImage(setSelfieWithId)}>
              {selfieWithId ? (
                <>
                  <Image source={{ uri: selfieWithId }} style={styles.docThumb} />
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

          <View style={[styles.docItem, { borderBottomWidth: 0 }]}>
            <View style={styles.docInfo}>
              <Ionicons name="document-outline" size={20} color={certificate ? Colors.success : Colors.light.textTertiary} />
              <View>
                <Text style={styles.docLabel}>Certificat professionnel</Text>
                <Text style={styles.docOptional}>Optionnel</Text>
              </View>
            </View>
            <Pressable style={[styles.docBtn, certificate && styles.docBtnDone]} onPress={() => pickImage(setCertificate)}>
              {certificate ? (
                <>
                  <Image source={{ uri: certificate }} style={styles.docThumb} />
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
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Votre service</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Catégorie *</Text>
            <Pressable
              style={styles.inputWrapper}
              onPress={() => {
                setShowCategories(!showCategories);
                setShowZones(false);
                setShowExperience(false);
              }}
            >
              {selectedCategory ? (
                <View style={[styles.catDot, { backgroundColor: selectedCategory.color + "25" }]}>
                  <Ionicons name={selectedCategory.icon as any} size={16} color={selectedCategory.color} />
                </View>
              ) : (
                <Ionicons name="grid-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              )}
              <Text style={[styles.inputText, !serviceCategory && { color: Colors.light.textTertiary }]}>
                {selectedCategory?.label ?? "Choisir une catégorie..."}
              </Text>
              <Ionicons name={showCategories ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>

            {showCategories && (
              <View style={styles.dropdown}>
                <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                  {SERVICE_CATEGORIES.map((c) => (
                    <Pressable
                      key={c.id}
                      style={[styles.dropdownItem, c.id === serviceCategory && styles.dropdownItemActive]}
                      onPress={() => handleCategorySelect(c.id)}
                    >
                      <View style={[styles.catDot, { backgroundColor: c.color + "25" }]}>
                        <Ionicons name={c.icon as any} size={14} color={c.color} />
                      </View>
                      <Text style={[styles.dropdownText, c.id === serviceCategory && { color: Colors.primary }]}>
                        {c.label}
                      </Text>
                      <Text style={styles.dropdownSub}>{c.description}</Text>
                      {c.id === serviceCategory && (
                        <Ionicons name="checkmark" size={16} color={Colors.primary} />
                      )}
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {serviceCategory !== "" && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Sélectionner votre service *</Text>
              <View style={styles.servicesListBox}>
                {categoryServices.map((svc, idx) => {
                  const isSelected = selectedServiceId === svc.id;
                  return (
                    <Pressable
                      key={svc.id}
                      style={[
                        styles.serviceOption,
                        idx < categoryServices.length - 1 && styles.serviceOptionBorder,
                        isSelected && styles.serviceOptionSelected,
                      ]}
                      onPress={() => handleServiceSelect(svc.id, svc.name)}
                    >
                      <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                        {isSelected && <View style={styles.radioDot} />}
                      </View>
                      <View style={styles.serviceOptionInfo}>
                        <Text style={[styles.serviceOptionName, isSelected && { color: Colors.primary }]}>
                          {svc.name}
                        </Text>
                        <Text style={styles.serviceOptionPrice}>Dès {svc.basePrice} FCFA</Text>
                      </View>
                    </Pressable>
                  );
                })}

                <Pressable
                  style={[
                    styles.serviceOption,
                    styles.customServiceOption,
                    isCustomService && styles.serviceOptionSelected,
                  ]}
                  onPress={handleCustomServiceSelect}
                >
                  <View style={[styles.radioCircle, isCustomService && styles.radioCircleSelected]}>
                    {isCustomService && <View style={styles.radioDot} />}
                  </View>
                  <View style={styles.serviceOptionInfo}>
                    <Text style={[styles.serviceOptionName, isCustomService && { color: Colors.primary }]}>
                      Mon service n'est pas dans la liste
                    </Text>
                    <Text style={styles.serviceOptionPrice}>Proposer un nouveau service</Text>
                  </View>
                  <Ionicons name="add-circle-outline" size={20} color={isCustomService ? Colors.primary : Colors.light.textTertiary} />
                </Pressable>
              </View>
            </View>
          )}

          {isCustomService && (
            <View style={styles.customServiceBox}>
              <View style={styles.customServiceHeader}>
                <Ionicons name="information-circle-outline" size={18} color={Colors.warning} />
                <Text style={styles.customServiceInfo}>
                  Votre service sera soumis à l'administrateur pour validation avant d'apparaître dans le catalogue.
                </Text>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nom du service *</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="hammer-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Ex: Réparation machine à laver..."
                    placeholderTextColor={Colors.light.textTertiary}
                    value={customServiceName}
                    onChangeText={setCustomServiceName}
                  />
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Prix de base (FCFA)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="cash-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Ex: 10000"
                    placeholderTextColor={Colors.light.textTertiary}
                    value={customServicePrice}
                    onChangeText={setCustomServicePrice}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Zone & Expérience</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Zone de service *</Text>
            <Pressable
              style={styles.inputWrapper}
              onPress={() => {
                setShowZones(!showZones);
                setShowCategories(false);
                setShowExperience(false);
              }}
            >
              <Ionicons name="location-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <Text style={[styles.inputText, !serviceLocation && { color: Colors.light.textTertiary }]}>
                {serviceLocation || "Choisir une zone..."}
              </Text>
              <Ionicons name={showZones ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>
            {showZones && (
              <View style={styles.dropdown}>
                {ZONES.map((z) => (
                  <Pressable
                    key={z}
                    style={[styles.dropdownItem, z === serviceLocation && styles.dropdownItemActive]}
                    onPress={() => { setServiceLocation(z); setShowZones(false); }}
                  >
                    <Text style={[styles.dropdownText, z === serviceLocation && { color: Colors.primary }]}>{z}</Text>
                    {z === serviceLocation && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Années d'expérience *</Text>
            <Pressable
              style={styles.inputWrapper}
              onPress={() => {
                setShowExperience(!showExperience);
                setShowCategories(false);
                setShowZones(false);
              }}
            >
              <Ionicons name="briefcase-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
              <Text style={[styles.inputText, !yearsExperience && { color: Colors.light.textTertiary }]}>
                {yearsExperience || "Sélectionner..."}
              </Text>
              <Ionicons name={showExperience ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
            </Pressable>
            {showExperience && (
              <View style={styles.dropdown}>
                {EXPERIENCE_OPTIONS.map((e) => (
                  <Pressable
                    key={e}
                    style={[styles.dropdownItem, e === yearsExperience && styles.dropdownItemActive]}
                    onPress={() => { setYearsExperience(e); setShowExperience(false); }}
                  >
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

        <Pressable
          style={({ pressed }) => [styles.saveBtn, { opacity: isLoading || pressed ? 0.9 : 1 }]}
          onPress={handleSave}
          disabled={isLoading}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            style={styles.saveBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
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
  catDot: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 10 },
  dropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  dropdownItem: { flexDirection: "row", alignItems: "center", padding: 12, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  dropdownItemActive: { backgroundColor: Colors.primary + "10" },
  dropdownText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  dropdownSub: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginRight: 4 },
  servicesListBox: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  serviceOption: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
  serviceOptionBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  serviceOptionSelected: { backgroundColor: Colors.primary + "08" },
  serviceOptionInfo: { flex: 1 },
  serviceOptionName: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  serviceOptionPrice: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 1 },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  radioCircleSelected: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  customServiceOption: { borderTopWidth: 1.5, borderTopColor: Colors.primary + "30", backgroundColor: Colors.primary + "05" },
  customServiceBox: { backgroundColor: Colors.light.background, borderRadius: 12, padding: 14, gap: 14, borderWidth: 1.5, borderColor: Colors.warning + "40" },
  customServiceHeader: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  customServiceInfo: { flex: 1, fontSize: 13, color: Colors.warning, fontFamily: "Inter_400Regular", lineHeight: 18 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(239,68,68,0.08)", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "rgba(239,68,68,0.2)" },
  errorText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.error },
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
