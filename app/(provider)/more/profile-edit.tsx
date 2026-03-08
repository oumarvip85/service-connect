import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Image, Alert, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useAuth, ProviderService } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { SERVICE_CATEGORIES, getServicesByCategory } from "@/constants/services-data";
import { addServiceRequest } from "@/lib/custom-services";
import { ZONES, ZONE_COORDS, getNearestZone } from "@/constants/zones";

const SKILLS_LIST = [
  "Urgences 24h/7j", "Devis gratuit", "Certifié", "Expérimenté",
  "Ponctuel", "Propre", "Matériel fourni", "Garantie",
];

export default function ProfileEditScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile, updateUserProfile, updateProviderProfile } = useAuth();
  const params = useLocalSearchParams<{ addService?: string }>();
  const isAddServiceMode = params.addService === "1";

  const [photo, setPhoto] = useState(user?.profilePhoto);
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [description, setDescription] = useState(providerProfile?.description || "");
  const [selectedZones, setSelectedZones] = useState<string[]>(() => {
    if (providerProfile?.serviceZones && providerProfile.serviceZones.length > 0) return providerProfile.serviceZones;
    if (providerProfile?.serviceLocation) return [providerProfile.serviceLocation];
    return [];
  });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsAddrLoading, setGpsAddrLoading] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(providerProfile?.skills || []);
  const [isSaving, setIsSaving] = useState(false);

  const toggleZone = (zone: string) => {
    if (zone === "Toute la ville") { setSelectedZones(["Toute la ville"]); return; }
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

  const handleGPSAddress = async () => {
    setGpsAddrLoading(true);
    const doReverse = async (lat: number, lng: number) => {
      const res = await fetch(
        `https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}&lang=fr`,
        { headers: { "User-Agent": "AlloService/1.0" } }
      );
      const data = await res.json() as { features?: Array<{ properties: { name?: string; street?: string; housenumber?: string; district?: string; state?: string } }> };
      const feat = data.features?.[0];
      if (!feat) return;
      const p = feat.properties;
      const parts: string[] = [];
      const isQ = (s?: string) => !!s?.match(/^Q\s*\d+$/i);
      if (p.housenumber && p.street && !isQ(p.street)) {
        parts.push(`${p.housenumber} ${p.street}`);
      } else if (p.street && !isQ(p.street)) {
        parts.push(p.street);
      } else if (p.name && !isQ(p.name)) {
        parts.push(p.name);
        if (p.street && isQ(p.street)) parts.push(p.street);
      } else if (p.street) {
        const lm = p.name && !isQ(p.name) ? ` · ${p.name}` : "";
        parts.push(`${p.street}${lm}`);
      }
      if (p.district && !parts.join(" ").includes(p.district)) parts.push(p.district);
      if (parts.length > 0) setAddress(parts.join(", "));
    };
    try {
      if (Platform.OS === "web") {
        navigator.geolocation.getCurrentPosition(
          (pos) => doReverse(pos.coords.latitude, pos.coords.longitude).finally(() => setGpsAddrLoading(false)),
          () => setGpsAddrLoading(false),
          { timeout: 10000 }
        );
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") { setGpsAddrLoading(false); return; }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        await doReverse(loc.coords.latitude, loc.coords.longitude);
        setGpsAddrLoading(false);
      }
    } catch { setGpsAddrLoading(false); }
  };
  const [activeTab, setActiveTab] = useState<"personal" | "professional" | "documents">(
    isAddServiceMode ? "professional" : "personal"
  );

  const [idCardPhoto, setIdCardPhoto] = useState(providerProfile?.idCardPhoto);
  const [selfieWithId, setSelfieWithId] = useState(providerProfile?.selfieWithId);
  const [certificate, setCertificate] = useState(providerProfile?.professionalCertificate);

  const buildInitialServices = (): ProviderService[] => {
    if (providerProfile?.services && providerProfile.services.length > 0) {
      return providerProfile.services;
    }
    if (providerProfile?.serviceType && providerProfile?.serviceCategory) {
      return [{
        id: providerProfile.serviceCategory + "_legacy",
        categoryId: providerProfile.serviceCategory,
        categoryLabel: SERVICE_CATEGORIES.find(c => c.id === providerProfile.serviceCategory)?.label ?? providerProfile.serviceCategory,
        serviceName: providerProfile.serviceType,
        basePrice: "5 000",
      }];
    }
    return [];
  };

  const [services, setServices] = useState<ProviderService[]>(buildInitialServices);

  const [addServiceOpen, setAddServiceOpen] = useState(isAddServiceMode);
  const [pickCategoryId, setPickCategoryId] = useState("");
  const [pickServiceIds, setPickServiceIds] = useState<Set<string>>(new Set());
  const [pickIsCustom, setPickIsCustom] = useState(false);
  const [pickCustomName, setPickCustomName] = useState("");
  const [pickCustomPrice, setPickCustomPrice] = useState("");
  const [showCategoryDrop, setShowCategoryDrop] = useState(false);
  const [addError, setAddError] = useState("");

  const selectedPickCategory = SERVICE_CATEGORIES.find((c) => c.id === pickCategoryId);
  const categoryServices = pickCategoryId ? getServicesByCategory(pickCategoryId) : [];

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };

  const pickImage = async (setter: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.7 });
    if (!result.canceled) setter(result.assets[0].uri);
  };

  const resetPicker = () => {
    setPickCategoryId("");
    setPickServiceIds(new Set());
    setPickIsCustom(false);
    setPickCustomName("");
    setPickCustomPrice("");
    setShowCategoryDrop(false);
    setAddError("");
  };

  const handleCategorySelect = (catId: string) => {
    setPickCategoryId(catId);
    setPickServiceIds(new Set());
    setPickIsCustom(false);
    setPickCustomName("");
    setShowCategoryDrop(false);
  };

  const togglePickServiceId = (id: string) => {
    setPickServiceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (pickIsCustom) setPickIsCustom(false);
    setAddError("");
  };

  const handleCustomSelect = () => {
    setPickIsCustom(true);
    setPickServiceIds(new Set());
    setAddError("");
  };

  const handleAddService = () => {
    if (!pickCategoryId) return;
    const cat = SERVICE_CATEGORIES.find((c) => c.id === pickCategoryId);

    if (pickIsCustom) {
      if (!pickCustomName.trim()) return;
      const finalName = pickCustomName.trim();
      if (services.some((s) => s.serviceName.toLowerCase() === finalName.toLowerCase())) {
        setAddError("Ce service est déjà dans votre liste.");
        return;
      }
      const newSvc: ProviderService = {
        id: "custom_" + Date.now().toString() + Math.random().toString(36).substr(2, 5),
        categoryId: pickCategoryId,
        categoryLabel: cat?.label ?? pickCategoryId,
        serviceName: finalName,
        basePrice: pickCustomPrice.trim() || "5 000",
        isCustom: true,
        customPending: true,
      };
      setServices((prev) => [...prev, newSvc]);
    } else {
      if (pickServiceIds.size === 0) return;
      const toAdd: ProviderService[] = [];
      pickServiceIds.forEach((id) => {
        const svc = categoryServices.find((s) => s.id === id);
        if (!svc) return;
        if (services.some((s) => s.id === id)) return;
        toAdd.push({
          id,
          categoryId: pickCategoryId,
          categoryLabel: cat?.label ?? pickCategoryId,
          serviceName: svc.name,
          basePrice: svc.basePrice,
        });
      });
      if (toAdd.length === 0) {
        setAddError("Ces services sont déjà dans votre liste.");
        return;
      }
      setServices((prev) => [...prev, ...toAdd]);
    }

    setAddError("");
    resetPicker();
    setAddServiceOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const removeService = (id: string) => {
    if (services.length === 1) {
      Alert.alert("Impossible", "Vous devez conserver au moins un service.");
      return;
    }
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSave = async () => {
    setIsSaving(true);

    const customNew = services.filter((s) => s.isCustom && s.customPending && !providerProfile?.services?.some((ps) => ps.id === s.id));
    for (const cs of customNew) {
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

    await updateUserProfile({ firstName, lastName, phone, address, profilePhoto: photo });

    const firstService = services[0];
    const primaryZone = selectedZones[0] ?? providerProfile?.serviceLocation ?? "";
    await updateProviderProfile({
      description,
      serviceLocation: primaryZone,
      serviceZones: selectedZones,
      serviceZoneCoords: ZONE_COORDS[primaryZone],
      skills: selectedSkills,
      idCardPhoto,
      selfieWithId,
      professionalCertificate: certificate,
      services,
      serviceType: firstService?.serviceName ?? providerProfile?.serviceType ?? "",
      serviceCategory: firstService?.categoryId ?? providerProfile?.serviceCategory ?? "",
    });

    setIsSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Succès", "Profil mis à jour avec succès.", [{ text: "OK", onPress: () => router.back() }]);
  };

  const tabs = [
    { id: "personal" as const, label: "Personnel", icon: "person-outline" },
    { id: "professional" as const, label: "Professionnel", icon: "briefcase-outline" },
    { id: "documents" as const, label: "Documents", icon: "document-outline" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.headerTitle}>
            {isAddServiceMode ? "Ajouter un service" : "Modifier le profil"}
          </Text>
          <Pressable style={styles.saveHeaderBtn} onPress={handleSave} disabled={isSaving}>
            <Text style={styles.saveHeaderBtnText}>{isSaving ? "..." : "Sauvegarder"}</Text>
          </Pressable>
        </View>

        {!isAddServiceMode && (
          <View style={styles.avatarSection}>
            <Pressable style={styles.avatar} onPress={() => pickImage((uri) => setPhoto(uri))}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarText}>{(firstName[0] || "") + (lastName[0] || "")}</Text>
              )}
              <View style={styles.avatarOverlay}>
                <Ionicons name="camera" size={18} color="#fff" />
              </View>
            </Pressable>
            <Text style={styles.avatarHint}>Appuyer pour changer la photo</Text>
          </View>
        )}
      </LinearGradient>

      {!isAddServiceMode && (
        <View style={styles.tabBar}>
          {tabs.map((t) => (
            <Pressable key={t.id} style={[styles.tab, activeTab === t.id && styles.tabActive]} onPress={() => setActiveTab(t.id)}>
              <Ionicons name={t.icon as any} size={16} color={activeTab === t.id ? Colors.primary : Colors.light.textTertiary} />
              <Text style={[styles.tabText, activeTab === t.id && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">
        {activeTab === "personal" && (
          <View style={styles.card}>
            {[
              { label: "Prénom", value: firstName, setter: setFirstName, placeholder: "Votre prénom" },
              { label: "Nom", value: lastName, setter: setLastName, placeholder: "Votre nom" },
              { label: "Téléphone", value: phone, setter: setPhone, placeholder: "+225 07 XX XX XX", keyboard: "phone-pad" },
            ].map((field) => (
              <View key={field.label} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{field.label}</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.inputField}
                    placeholder={field.placeholder}
                    placeholderTextColor={Colors.light.textTertiary}
                    value={field.value}
                    onChangeText={field.setter}
                    keyboardType={(field.keyboard as any) || "default"}
                  />
                </View>
              </View>
            ))}
            <View style={styles.inputGroup}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <Text style={styles.inputLabel}>Adresse</Text>
                <Pressable
                  style={styles.gpsPillBtn}
                  onPress={handleGPSAddress}
                  disabled={gpsAddrLoading}
                >
                  {gpsAddrLoading
                    ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 4 }} />
                    : <Ionicons name="navigate" size={12} color={Colors.primary} style={{ marginRight: 4 }} />}
                  <Text style={styles.gpsPillText}>{gpsAddrLoading ? "Localisation..." : "Ma position"}</Text>
                </Pressable>
              </View>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.inputField}
                  placeholder="Votre adresse"
                  placeholderTextColor={Colors.light.textTertiary}
                  value={address}
                  onChangeText={setAddress}
                />
              </View>
            </View>
          </View>
        )}

        {activeTab === "professional" && (
          <>
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>Mes services</Text>
                <View style={styles.svcCountBadge}>
                  <Text style={styles.svcCountText}>{services.length}</Text>
                </View>
              </View>
              <Text style={styles.cardSub}>Gérez tous les services que vous proposez</Text>

              {services.map((svc) => {
                const cat = SERVICE_CATEGORIES.find((c) => c.id === svc.categoryId);
                return (
                  <View key={svc.id} style={styles.serviceChip}>
                    <View style={styles.serviceChipLeft}>
                      <View style={[styles.serviceChipDot, { backgroundColor: (cat?.color ?? Colors.primary) + "25" }]}>
                        <Ionicons name={(cat?.icon ?? "apps") as any} size={14} color={cat?.color ?? Colors.primary} />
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
                );
              })}

              {!addServiceOpen ? (
                <Pressable style={styles.addServiceBtn} onPress={() => setAddServiceOpen(true)}>
                  <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
                  <Text style={styles.addServiceBtnText}>Ajouter un service</Text>
                </Pressable>
              ) : (
                <View style={styles.pickerBox}>
                  <View style={styles.pickerHeader}>
                    <Text style={styles.pickerTitle}>Nouveau service</Text>
                    <Pressable onPress={() => { resetPicker(); setAddServiceOpen(false); }}>
                      <Ionicons name="close" size={20} color={Colors.light.textTertiary} />
                    </Pressable>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Catégorie</Text>
                    <Pressable
                      style={styles.inputWrapper}
                      onPress={() => { setShowCategoryDrop(!showCategoryDrop); }}
                    >
                      {selectedPickCategory ? (
                        <View style={[styles.catDot, { backgroundColor: selectedPickCategory.color + "25" }]}>
                          <Ionicons name={selectedPickCategory.icon as any} size={14} color={selectedPickCategory.color} />
                        </View>
                      ) : (
                        <Ionicons name="grid-outline" size={18} color={Colors.light.textTertiary} style={{ marginRight: 10 }} />
                      )}
                      <Text style={[styles.inputText, !pickCategoryId && { color: Colors.light.textTertiary }]}>
                        {selectedPickCategory?.label ?? "Choisir une catégorie..."}
                      </Text>
                      <Ionicons name={showCategoryDrop ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
                    </Pressable>
                    {showCategoryDrop && (
                      <View style={styles.dropdown}>
                        <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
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
                          const isChecked = pickServiceIds.has(svc.id);
                          const alreadyAdded = services.some((s) => s.id === svc.id);
                          return (
                            <Pressable
                              key={svc.id}
                              style={[
                                styles.serviceOption,
                                idx < categoryServices.length - 1 && styles.serviceOptionBorder,
                                isChecked && styles.serviceOptionSelected,
                                alreadyAdded && { opacity: 0.4 },
                              ]}
                              onPress={() => !alreadyAdded && togglePickServiceId(svc.id)}
                              disabled={alreadyAdded}
                            >
                              <View style={[styles.checkboxCircle, isChecked && styles.checkboxCircleChecked]}>
                                {isChecked && <Ionicons name="checkmark" size={13} color="#fff" />}
                              </View>
                              <View style={styles.serviceOptionInfo}>
                                <Text style={[styles.serviceOptionName, isChecked && { color: Colors.primary }]}>{svc.name}</Text>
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
                          <View style={[styles.checkboxCircle, pickIsCustom && styles.checkboxCircleChecked]}>
                            {pickIsCustom && <Ionicons name="checkmark" size={13} color="#fff" />}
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
                          Soumis à l'admin pour validation avant d'apparaître dans le catalogue.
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

                  {addError ? (
                    <View style={styles.addErrorBox}>
                      <Ionicons name="alert-circle" size={14} color={Colors.error} />
                      <Text style={styles.addErrorText}>{addError}</Text>
                    </View>
                  ) : null}

                  {(pickServiceIds.size > 0 || pickIsCustom) && (
                    <Pressable
                      style={[styles.confirmBtn, (pickIsCustom && !pickCustomName.trim()) && { opacity: 0.5 }]}
                      onPress={handleAddService}
                      disabled={pickIsCustom && !pickCustomName.trim()}
                    >
                      <Ionicons name="add-circle" size={18} color="#fff" />
                      <Text style={styles.confirmBtnText}>
                        {pickIsCustom
                          ? "Ajouter ce service"
                          : `Ajouter ${pickServiceIds.size} service${pickServiceIds.size > 1 ? "s" : ""}`}
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>

            {!isAddServiceMode && <View style={styles.card}>
              <View style={styles.cardZoneHeader}>
                <View>
                  <Text style={styles.cardTitle}>Zones de service</Text>
                  <Text style={styles.cardSub}>Sélection multiple possible</Text>
                </View>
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
                      onPress={() => toggleZone(z)}
                    >
                      <Ionicons name={active ? "checkmark-circle" : "location-outline"} size={14} color={active ? "#fff" : Colors.light.textSecondary} />
                      <Text style={[styles.zoneChipText, active && styles.zoneChipTextActive]}>{z}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>}

            {!isAddServiceMode && <View style={styles.card}>
              <Text style={styles.cardTitle}>Description du service</Text>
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
            </View>}

            {!isAddServiceMode && <View style={styles.card}>
              <Text style={styles.cardTitle}>Compétences</Text>
              <Text style={styles.cardSub}>Sélectionnez ce qui vous correspond</Text>
              <View style={styles.skillsGrid}>
                {SKILLS_LIST.map((skill) => (
                  <Pressable
                    key={skill}
                    style={[styles.skillChip, selectedSkills.includes(skill) && styles.skillChipActive]}
                    onPress={() => toggleSkill(skill)}
                  >
                    {selectedSkills.includes(skill) && <Ionicons name="checkmark" size={14} color="#fff" />}
                    <Text style={[styles.skillChipText, selectedSkills.includes(skill) && styles.skillChipTextActive]}>{skill}</Text>
                  </Pressable>
                ))}
              </View>
            </View>}
          </>
        )}

        {activeTab === "documents" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Documents d'identité</Text>
            <Text style={styles.cardSub}>Ces documents permettent de vérifier et certifier votre profil</Text>
            {[
              { label: "Photo pièce d'identité", state: idCardPhoto, setter: setIdCardPhoto },
              { label: "Selfie avec pièce d'identité", state: selfieWithId, setter: setSelfieWithId },
              { label: "Certificat professionnel", state: certificate, setter: setCertificate },
            ].map((doc, idx, arr) => (
              <View key={doc.label} style={[styles.docItem, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                <View>
                  <Text style={styles.docLabel}>{doc.label}</Text>
                  <Text style={styles.docSub}>Optionnel</Text>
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
                      <Text style={styles.docBtnText}>{doc.state ? "Modifier" : "Ajouter"}</Text>
                    </>
                  )}
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <Pressable style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.saveBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>{isSaving ? "Sauvegarde en cours..." : "Sauvegarder"}</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  saveHeaderBtn: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  saveHeaderBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  avatarSection: { alignItems: "center", gap: 8 },
  avatar: { width: 80, height: 80, borderRadius: 26, backgroundColor: Colors.primary + "30", alignItems: "center", justifyContent: "center", overflow: "hidden", borderWidth: 3, borderColor: Colors.primary },
  avatarImg: { width: 80, height: 80 },
  avatarText: { fontSize: 28, fontFamily: "Inter_700Bold", color: Colors.primary },
  avatarOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgba(0,0,0,0.5)", height: 26, alignItems: "center", justifyContent: "center" },
  avatarHint: { fontSize: 12, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  tabBar: { flexDirection: "row", backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textTertiary },
  tabTextActive: { color: Colors.primary, fontFamily: "Inter_700Bold" },
  content: { padding: 16, gap: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: Colors.light.border },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  cardSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: -4 },
  svcCountBadge: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  svcCountText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff" },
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
  pickerBox: { backgroundColor: Colors.light.background, borderRadius: 14, padding: 14, gap: 10, borderWidth: 1.5, borderColor: Colors.primary + "30" },
  pickerHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pickerTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.light.text },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  inputText: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  gpsPillBtn: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary + "12", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: Colors.primary + "30" },
  gpsPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  catDot: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center", marginRight: 10 },
  dropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  dropdownItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  dropdownItemActive: { backgroundColor: Colors.primary + "10" },
  dropdownText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.text },
  servicesListBox: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden" },
  serviceOption: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  serviceOptionBorder: { borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  serviceOptionSelected: { backgroundColor: Colors.primary + "08" },
  customServiceOption: { borderTopWidth: 1, borderTopColor: Colors.primary + "30", backgroundColor: Colors.primary + "04" },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center" },
  radioCircleSelected: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  checkboxCircle: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: Colors.light.border, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  checkboxCircleChecked: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  serviceOptionInfo: { flex: 1 },
  serviceOptionName: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  serviceOptionPrice: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", marginTop: 1 },
  customBox: { backgroundColor: Colors.warning + "08", borderRadius: 12, padding: 12, gap: 10, borderWidth: 1, borderColor: Colors.warning + "30" },
  customBoxHeader: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  customBoxInfo: { flex: 1, fontSize: 12, color: Colors.warning, fontFamily: "Inter_400Regular", lineHeight: 17 },
  addErrorBox: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.error + "10", borderRadius: 8, padding: 10 },
  addErrorText: { flex: 1, fontSize: 13, color: Colors.error, fontFamily: "Inter_400Regular" },
  confirmBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 12 },
  confirmBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.light.border, borderWidth: 1.5, borderColor: Colors.light.border },
  skillChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  skillChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary },
  skillChipTextActive: { color: "#fff", fontFamily: "Inter_600SemiBold" },
  docItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  docLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text },
  docSub: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  docBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.primary + "15", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  docBtnDone: { backgroundColor: Colors.success + "15" },
  docThumb: { width: 24, height: 24, borderRadius: 4 },
  docBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  cardZoneHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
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
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
