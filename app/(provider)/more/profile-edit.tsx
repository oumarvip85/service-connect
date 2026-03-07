import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Image, Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const SKILLS_LIST = [
  "Urgences 24h/7j", "Devis gratuit", "Certifié", "Expérimenté",
  "Ponctuel", "Propre", "Matériel fourni", "Garantie",
];

const ZONES = [
  "Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo",
  "Marcory", "Treichville", "Port-Bouët", "Attécoubé",
  "Koumassi", "Bingerville", "Grand-Bassam", "Toute la ville",
];

export default function ProfileEditScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { user, providerProfile, updateUserProfile, updateProviderProfile } = useAuth();

  const [photo, setPhoto] = useState(user?.profilePhoto);
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [description, setDescription] = useState(providerProfile?.description || "");
  const [selectedZone, setSelectedZone] = useState(providerProfile?.serviceLocation || "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(providerProfile?.skills || []);
  const [showZones, setShowZones] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"personal" | "professional" | "documents">("personal");

  const [idCardPhoto, setIdCardPhoto] = useState(providerProfile?.idCardPhoto);
  const [selfieWithId, setSelfieWithId] = useState(providerProfile?.selfieWithId);
  const [certificate, setCertificate] = useState(providerProfile?.professionalCertificate);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };

  const pickImage = async (setter: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.7 });
    if (!result.canceled) setter(result.assets[0].uri);
  };

  const handleSave = async () => {
    setIsSaving(true);
    await updateUserProfile({ firstName, lastName, phone, address, profilePhoto: photo });
    await updateProviderProfile({ description, serviceLocation: selectedZone, skills: selectedSkills, idCardPhoto, selfieWithId, professionalCertificate: certificate });
    setIsSaving(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Succès", "Profil mis à jour avec succès.", [{ text: "OK", onPress: () => router.back() }]);
  };

  const tabs = [
    { id: "personal" as const, label: "Personnel", icon: "person-outline" },
    { id: "professional" as const, label: "Professionnel", icon: "briefcase-outline" },
    { id: "documents" as const, label: "Documents", icon: "document-outline" },
  ];

  const DocPicker = ({ label, uri, onPick }: { label: string; uri?: string; onPick: () => void }) => (
    <View style={styles.docItem}>
      <View>
        <Text style={styles.docLabel}>{label}</Text>
        <Text style={styles.docSub}>Optionnel</Text>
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
            <Text style={styles.docBtnText}>{uri ? "Modifier" : "Ajouter"}</Text>
          </>
        )}
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.headerTitle}>Modifier le profil</Text>
          <Pressable style={styles.saveHeaderBtn} onPress={handleSave} disabled={isSaving}>
            <Text style={styles.saveHeaderBtnText}>{isSaving ? "..." : "Sauvegarder"}</Text>
          </Pressable>
        </View>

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
      </LinearGradient>

      <View style={styles.tabBar}>
        {tabs.map((t) => (
          <Pressable key={t.id} style={[styles.tab, activeTab === t.id && styles.tabActive]} onPress={() => setActiveTab(t.id)}>
            <Ionicons name={t.icon as any} size={16} color={activeTab === t.id ? Colors.primary : Colors.light.textTertiary} />
            <Text style={[styles.tabText, activeTab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">
        {activeTab === "personal" && (
          <View style={styles.card}>
            {[
              { label: "Prénom", value: firstName, setter: setFirstName, placeholder: "Votre prénom" },
              { label: "Nom", value: lastName, setter: setLastName, placeholder: "Votre nom" },
              { label: "Téléphone", value: phone, setter: setPhone, placeholder: "+225 07 XX XX XX", keyboard: "phone-pad" },
              { label: "Adresse", value: address, setter: setAddress, placeholder: "Votre adresse" },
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
          </View>
        )}

        {activeTab === "professional" && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Zone de service</Text>
              <Pressable style={styles.inputWrapper} onPress={() => setShowZones(!showZones)}>
                <Text style={[styles.inputField, !selectedZone && { color: Colors.light.textTertiary }]}>
                  {selectedZone || "Choisir une zone..."}
                </Text>
                <Ionicons name={showZones ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
              </Pressable>
              {showZones && (
                <View style={styles.dropdown}>
                  {ZONES.map((z) => (
                    <Pressable key={z} style={[styles.dropdownItem, z === selectedZone && styles.dropdownItemActive]} onPress={() => { setSelectedZone(z); setShowZones(false); }}>
                      <Text style={[styles.dropdownText, z === selectedZone && { color: Colors.primary }]}>{z}</Text>
                      {z === selectedZone && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.card}>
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
            </View>

            <View style={styles.card}>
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
            </View>
          </>
        )}

        {activeTab === "documents" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Documents d'identité</Text>
            <Text style={styles.cardSub}>Ces documents permettent de vérifier et certifier votre profil</Text>
            <DocPicker label="Photo pièce d'identité" uri={idCardPhoto} onPick={() => pickImage(setIdCardPhoto)} />
            <DocPicker label="Selfie avec pièce d'identité" uri={selfieWithId} onPick={() => pickImage(setSelfieWithId)} />
            <DocPicker label="Certificat professionnel" uri={certificate} onPick={() => pickImage(setCertificate)} />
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
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  cardSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: -6 },
  inputGroup: { gap: 7 },
  inputLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  dropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden", maxHeight: 180 },
  dropdownItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  dropdownItemActive: { backgroundColor: Colors.primary + "10" },
  dropdownText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.text },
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
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
});
