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
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth, ProviderService } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { SERVICE_CATEGORIES, getServicesByCategory } from "@/constants/services-data";
import { addServiceRequest } from "@/lib/custom-services";
import { ZONES, ZONE_COORDS, getNearestZone } from "@/constants/zones";

const EXPERIENCE_OPTIONS = [
  "Moins d'1 an", "1-2 ans", "3-5 ans", "5-10 ans", "Plus de 10 ans",
];

export default function ProfessionalSetupScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, updateProviderProfile } = useAuth();

  const [idCardPhoto, setIdCardPhoto] = useState<string | undefined>(undefined);
  const [selfieWithId, setSelfieWithId] = useState<string | undefined>(undefined);
  const [certificate, setCertificate] = useState<string | undefined>(undefined);

  const [addedServices, setAddedServices] = useState<ProviderService[]>([]);

  const [pickCategoryId, setPickCategoryId] = useState("");
  const [pickServiceId, setPickServiceId] = useState("");
  const [pickServiceName, setPickServiceName] = useState("");
  const [pickIsCustom, setPickIsCustom] = useState(false);
  const [pickCustomName, setPickCustomName] = useState("");
  const [pickCustomPrice, setPickCustomPrice] = useState("");
  const [showCategoryDrop, setShowCategoryDrop] = useState(false);
  const [addServiceOpen, setAddServiceOpen] = useState(true);

  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [yearsExperience, setYearsExperience] = useState("");
  const [description, setDescription] = useState("");

  const [showExperience, setShowExperience] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleZone = (zone: string) => {
    if (zone === "Toute la ville") {
      setSelectedZones(["Toute la ville"]);
      return;
    }
    setSelectedZones((prev) => {
      const without = prev.filter((z) => z !== "Toute la ville");
      return without.includes(zone) ? without.filter((z) => z !== zone) : [...without, zone];
    });
  };

  const handleDetectGPS = async () => {
    setGpsLoading(true);
    try {
      if (Platform.OS === "web") {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const nearest = getNearestZone(pos.coords.latitude, pos.coords.longitude);
            setSelectedZones((prev) => prev.includes(nearest) ? prev : [...prev.filter((z) => z !== "Toute la ville"), nearest]);
            setGpsLoading(false);
          },
          () => { setGpsLoading(false); },
          { timeout: 8000 }
        );
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") { setGpsLoading(false); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const nearest = getNearestZone(loc.coords.latitude, loc.coords.longitude);
        setSelectedZones((prev) => prev.includes(nearest) ? prev : [...prev.filter((z) => z !== "Toute la ville"), nearest]);
        setGpsLoading(false);
      }
    } catch { setGpsLoading(false); }
  };

  const selectedCategory = SERVICE_CATEGORIES.find((c) => c.id === pickCategoryId);
  const categoryServices = pickCategoryId ? getServicesByCategory(pickCategoryId) : [];

  const pickImage = async (setter: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setter(result.assets[0].uri);
  };

  const resetPicker = () => {
    setPickCategoryId("");
    setPickServiceId("");
    setPickServiceName("");
    setPickIsCustom(false);
    setPickCustomName("");
    setPickCustomPrice("");
    setShowCategoryDrop(false);
  };

  const handleCategorySelect = (catId: string) => {
    setPickCategoryId(catId);
    setPickServiceId("");
    setPickServiceName("");
    setPickIsCustom(false);
    setPickCustomName("");
    setPickCustomPrice("");
    setShowCategoryDrop(false);
  };

  const handleServiceSelect = (id: string, name: string) => {
    setPickServiceId(id);
    setPickServiceName(name);
    setPickIsCustom(false);
    setPickCustomName("");
  };

  const handleCustomSelect = () => {
    setPickServiceId("custom");
    setPickServiceName("");
    setPickIsCustom(true);
  };

  const handleAddService = () => {
    if (!pickCategoryId || !pickServiceId) return;
    if (pickIsCustom && !pickCustomName.trim()) return;

    const cat = SERVICE_CATEGORIES.find((c) => c.id === pickCategoryId);
    const finalName = pickIsCustom ? pickCustomName.trim() : pickServiceName;
    const finalPrice = pickIsCustom ? (pickCustomPrice.trim() || "5 000") : (categoryServices.find((s) => s.id === pickServiceId)?.basePrice ?? "5 000");

    const isDup = addedServices.some(
      (s) => s.serviceName.toLowerCase() === finalName.toLowerCase()
    );
    if (isDup) {
      setError("Ce service est déjà dans votre liste.");
      return;
    }

    const newService: ProviderService = {
      id: pickIsCustom
        ? "custom_" + Date.now().toString() + Math.random().toString(36).substr(2, 5)
        : pickServiceId,
      categoryId: pickCategoryId,
      categoryLabel: cat?.label ?? pickCategoryId,
      serviceName: finalName,
      basePrice: finalPrice,
      isCustom: pickIsCustom,
      customPending: pickIsCustom,
    };

    setAddedServices((prev) => [...prev, newService]);
    setError("");
    resetPicker();
    setAddServiceOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const removeService = (id: string) => {
    setAddedServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSave = async () => {
    if (selectedZones.length === 0 || !yearsExperience) {
      setError("Veuillez choisir au moins une zone et vos années d'expérience.");
      return;
    }
    if (addedServices.length === 0) {
      setError("Ajoutez au moins un service avant de continuer.");
      return;
    }

    setIsLoading(true);
    setError("");

    const customServices = addedServices.filter((s) => s.isCustom);
    for (const cs of customServices) {
      if (user) {
        await addServiceRequest({
          categoryId: cs.categoryId,
          categoryLabel: cs.categoryLabel,
          serviceName: cs.serviceName,
          basePrice: cs.basePrice,
          requestedBy: user.id,
          requestedByName: `${user.firstName} ${user.lastName}`,
          requestedByRole: "provider",
        });
      }
    }

    const firstService = addedServices[0];
    const primaryZone = selectedZones[0];
    await updateProviderProfile({
      idCardPhoto,
      selfieWithId,
      professionalCertificate: certificate,
      serviceType: firstService.serviceName,
      serviceLocation: primaryZone,
      serviceZones: selectedZones,
      serviceZoneCoords: ZONE_COORDS[primaryZone],
      serviceCategory: firstService.categoryId,
      yearsExperience,
      description: description.trim(),
      status: "offline",
      isProfileComplete: true,
      services: addedServices,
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

          {[
            { label: "Photo pièce d'identité", state: idCardPhoto, setter: setIdCardPhoto },
            { label: "Selfie avec pièce d'identité", state: selfieWithId, setter: setSelfieWithId },
            { label: "Certificat professionnel", state: certificate, setter: setCertificate },
          ].map((doc, idx, arr) => (
            <View key={doc.label} style={[styles.docItem, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={styles.docInfo}>
                <Ionicons name="document-outline" size={20} color={doc.state ? Colors.success : Colors.light.textTertiary} />
                <View>
                  <Text style={styles.docLabel}>{doc.label}</Text>
                  <Text style={styles.docOptional}>Optionnel</Text>
                </View>
              </View>
              <Pressable style={[styles.docBtn, doc.state && styles.docBtnDone]} onPress={() => pickImage(doc.setter)}>
                {doc.state ? (
                  <>
                    <Image source={{ uri: doc.state }} style={styles.docThumb} />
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
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>Mes services</Text>
            {addedServices.length > 0 && (
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>{addedServices.length}</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardSub}>Ajoutez tous les services que vous proposez</Text>

          {addedServices.map((svc) => (
            <View key={svc.id} style={styles.serviceChip}>
              <View style={styles.serviceChipLeft}>
                <View style={[styles.serviceChipDot, { backgroundColor: (SERVICE_CATEGORIES.find(c => c.id === svc.categoryId)?.color ?? Colors.primary) + "25" }]}>
                  <Ionicons name={(SERVICE_CATEGORIES.find(c => c.id === svc.categoryId)?.icon ?? "apps") as any} size={14} color={SERVICE_CATEGORIES.find(c => c.id === svc.categoryId)?.color ?? Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceChipName}>{svc.serviceName}</Text>
                  <View style={styles.serviceChipMeta}>
                    <Text style={styles.serviceChipCat}>{svc.categoryLabel}</Text>
                    {svc.isCustom && (
                      <View style={styles.pendingBadge}>
                        <Text style={styles.pendingBadgeText}>En attente</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
              <View style={styles.serviceChipRight}>
                <Text style={styles.serviceChipPrice}>{svc.basePrice} F</Text>
                <Pressable onPress={() => removeService(svc.id)} style={styles.removeBtn}>
                  <Ionicons name="close-circle" size={20} color={Colors.error} />
                </Pressable>
              </View>
            </View>
          ))}

          {!addServiceOpen ? (
            <Pressable style={styles.addServiceBtn} onPress={() => setAddServiceOpen(true)}>
              <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
              <Text style={styles.addServiceBtnText}>Ajouter un service</Text>
            </Pressable>
          ) : (
            <View style={styles.pickerBox}>
              <View style={styles.pickerHeader}>
                <Text style={styles.pickerTitle}>Nouveau service</Text>
                {addedServices.length > 0 && (
                  <Pressable onPress={() => { resetPicker(); setAddServiceOpen(false); }}>
                    <Ionicons name="close" size={20} color={Colors.light.textTertiary} />
                  </Pressable>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Catégorie</Text>
                <Pressable
                  style={styles.inputWrapper}
                  onPress={() => { setShowCategoryDrop(!showCategoryDrop); setShowExperience(false); }}
                >
                  {selectedCategory ? (
                    <View style={[styles.catDot, { backgroundColor: selectedCategory.color + "25" }]}>
                      <Ionicons name={selectedCategory.icon as any} size={15} color={selectedCategory.color} />
                    </View>
                  ) : (
                    <Ionicons name="grid-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
                  )}
                  <Text style={[styles.inputText, !pickCategoryId && { color: Colors.light.textTertiary }]}>
                    {selectedCategory?.label ?? "Choisir une catégorie..."}
                  </Text>
                  <Ionicons name={showCategoryDrop ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
                </Pressable>
                {showCategoryDrop && (
                  <View style={styles.dropdown}>
                    <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                      {SERVICE_CATEGORIES.map((c) => (
                        <Pressable
                          key={c.id}
                          style={[styles.dropdownItem, c.id === pickCategoryId && styles.dropdownItemActive]}
                          onPress={() => handleCategorySelect(c.id)}
                        >
                          <View style={[styles.catDot, { backgroundColor: c.color + "25" }]}>
                            <Ionicons name={c.icon as any} size={13} color={c.color} />
                          </View>
                          <Text style={[styles.dropdownText, c.id === pickCategoryId && { color: Colors.primary }]}>{c.label}</Text>
                          {c.id === pickCategoryId && <Ionicons name="checkmark" size={15} color={Colors.primary} />}
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {pickCategoryId !== "" && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Service proposé</Text>
                  <View style={styles.servicesListBox}>
                    {categoryServices.map((svc, idx) => {
                      const isSelected = pickServiceId === svc.id;
                      const alreadyAdded = addedServices.some((s) => s.id === svc.id);
                      return (
                        <Pressable
                          key={svc.id}
                          style={[
                            styles.serviceOption,
                            idx < categoryServices.length - 1 && styles.serviceOptionBorder,
                            isSelected && styles.serviceOptionSelected,
                            alreadyAdded && { opacity: 0.4 },
                          ]}
                          onPress={() => !alreadyAdded && handleServiceSelect(svc.id, svc.name)}
                          disabled={alreadyAdded}
                        >
                          <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
                            {isSelected && <View style={styles.radioDot} />}
                          </View>
                          <View style={styles.serviceOptionInfo}>
                            <Text style={[styles.serviceOptionName, isSelected && { color: Colors.primary }]}>{svc.name}</Text>
                            <Text style={styles.serviceOptionPrice}>Dès {svc.basePrice} FCFA</Text>
                          </View>
                          {alreadyAdded && <Ionicons name="checkmark-circle" size={16} color={Colors.success} />}
                        </Pressable>
                      );
                    })}
                    <Pressable
                      style={[styles.serviceOption, styles.customServiceOption, pickIsCustom && styles.serviceOptionSelected]}
                      onPress={handleCustomSelect}
                    >
                      <View style={[styles.radioCircle, pickIsCustom && styles.radioCircleSelected]}>
                        {pickIsCustom && <View style={styles.radioDot} />}
                      </View>
                      <View style={styles.serviceOptionInfo}>
                        <Text style={[styles.serviceOptionName, pickIsCustom && { color: Colors.primary }]}>
                          Mon service n'est pas dans la liste
                        </Text>
                        <Text style={styles.serviceOptionPrice}>Proposer un nouveau service</Text>
                      </View>
                      <Ionicons name="add-circle-outline" size={18} color={pickIsCustom ? Colors.primary : Colors.light.textTertiary} />
                    </Pressable>
                  </View>
                </View>
              )}

              {pickIsCustom && (
                <View style={styles.customBox}>
                  <View style={styles.customBoxHeader}>
                    <Ionicons name="information-circle-outline" size={16} color={Colors.warning} />
                    <Text style={styles.customBoxInfo}>
                      Soumis à l'administrateur pour validation avant d'apparaître dans le catalogue.
                    </Text>
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Nom du service *</Text>
                    <View style={styles.inputWrapper}>
                      <Ionicons name="hammer-outline" size={16} color={Colors.light.textTertiary} style={{ marginRight: 8 }} />
                      <TextInput
                        style={styles.inputField}
                        placeholder="Ex: Réparation machine à laver..."
                        placeholderTextColor={Colors.light.textTertiary}
                        value={pickCustomName}
                        onChangeText={setPickCustomName}
                      />
                    </View>
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Prix de base (FCFA)</Text>
                    <View style={styles.inputWrapper}>
                      <Ionicons name="cash-outline" size={16} color={Colors.light.textTertiary} style={{ marginRight: 8 }} />
                      <TextInput
                        style={styles.inputField}
                        placeholder="Ex: 10000"
                        placeholderTextColor={Colors.light.textTertiary}
                        value={pickCustomPrice}
                        onChangeText={setPickCustomPrice}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>
              )}

              {(pickServiceId !== "" || pickIsCustom) && (
                <Pressable
                  style={[styles.confirmBtn, (pickIsCustom && !pickCustomName.trim()) && { opacity: 0.5 }]}
                  onPress={handleAddService}
                  disabled={pickIsCustom && !pickCustomName.trim()}
                >
                  <Ionicons name="add-circle" size={18} color="#fff" />
                  <Text style={styles.confirmBtnText}>Ajouter ce service</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Zone & Expérience</Text>

          <View style={styles.inputGroup}>
            <View style={styles.zoneLabelRow}>
              <Text style={styles.inputLabel}>Zones de service * <Text style={styles.zoneSub}>(sélection multiple)</Text></Text>
              <Pressable style={styles.gpsBtn} onPress={handleDetectGPS} disabled={gpsLoading}>
                {gpsLoading
                  ? <ActivityIndicator size="small" color={Colors.primary} />
                  : <><Ionicons name="navigate" size={14} color={Colors.primary} /><Text style={styles.gpsBtnText}>Ma position</Text></>
                }
              </Pressable>
            </View>
            {selectedZones.length > 0 && (
              <View style={styles.selectedZonesRow}>
                {selectedZones.map((z) => (
                  <View key={z} style={styles.selectedZoneChip}>
                    <Ionicons name="location" size={12} color={Colors.primary} />
                    <Text style={styles.selectedZoneChipText}>{z}</Text>
                    <Pressable onPress={() => toggleZone(z)}>
                      <Ionicons name="close-circle" size={14} color={Colors.primary} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.zoneChipsGrid}>
              {ZONES.map((z) => {
                const active = selectedZones.includes(z);
                return (
                  <Pressable
                    key={z}
                    style={[styles.zoneChip, active && styles.zoneChipActive]}
                    onPress={() => { toggleZone(z); setShowCategoryDrop(false); setShowExperience(false); }}
                  >
                    <Ionicons name={active ? "checkmark-circle" : "location-outline"} size={14} color={active ? "#fff" : Colors.light.textSecondary} />
                    <Text style={[styles.zoneChipText, active && styles.zoneChipTextActive]}>{z}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Années d'expérience *</Text>
            <Pressable
              style={styles.inputWrapper}
              onPress={() => { setShowExperience(!showExperience); setShowCategoryDrop(false); }}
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
                placeholder="Décrivez votre expertise, vos compétences et votre expérience..."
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
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text },
  cardSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: -8 },
  serviceBadge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  serviceBadgeText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff" },
  docItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  docInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  docLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  docOptional: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  docBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.primary + "15", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  docBtnDone: { backgroundColor: Colors.success + "15" },
  docThumb: { width: 24, height: 24, borderRadius: 4 },
  docBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  serviceChip: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: Colors.light.background, borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: Colors.light.border },
  serviceChipLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  serviceChipDot: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  serviceChipName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  serviceChipMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  serviceChipCat: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  pendingBadge: { backgroundColor: Colors.warning + "20", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  pendingBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: Colors.warning },
  serviceChipRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  serviceChipPrice: { fontSize: 13, fontFamily: "Inter_700Bold", color: Colors.primary },
  removeBtn: { padding: 2 },
  addServiceBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary + "50", paddingVertical: 12, borderStyle: "dashed" },
  addServiceBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  pickerBox: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 12, borderWidth: 1.5, borderColor: Colors.primary + "30" },
  pickerHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pickerTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.light.text },
  inputGroup: { gap: 7 },
  inputLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  catDot: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center", marginRight: 10 },
  dropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  dropdownItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  dropdownItemActive: { backgroundColor: Colors.primary + "10" },
  dropdownText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.text },
  servicesListBox: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  serviceOption: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  serviceOptionBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  serviceOptionSelected: { backgroundColor: Colors.primary + "08" },
  customServiceOption: { borderTopWidth: 1, borderTopColor: Colors.primary + "30", backgroundColor: Colors.primary + "04" },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  radioCircleSelected: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  serviceOptionInfo: { flex: 1 },
  serviceOptionName: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  serviceOptionPrice: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 2 },
  customBox: { backgroundColor: Colors.warning + "08", borderRadius: 12, padding: 12, gap: 10, borderWidth: 1, borderColor: Colors.warning + "30" },
  customBoxHeader: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  customBoxInfo: { flex: 1, fontSize: 12, color: Colors.warning, fontFamily: "Inter_400Regular", lineHeight: 17 },
  confirmBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 12 },
  confirmBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  zoneLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  zoneSub: { fontSize: 10, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary, textTransform: "none" },
  gpsBtn: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: Colors.primary + "15", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  gpsBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  selectedZonesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  selectedZoneChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: Colors.primary + "15", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  selectedZoneChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  zoneChipsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  zoneChip: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1.5, borderColor: Colors.light.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: "#fff" },
  zoneChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  zoneChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  zoneChipTextActive: { color: "#fff", fontFamily: "Inter_600SemiBold" },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.error + "10", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.error + "30" },
  errorText: { flex: 1, fontSize: 13, color: Colors.error, fontFamily: "Inter_400Regular" },
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 17 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
