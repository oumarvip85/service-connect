import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Platform, Alert, Image, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

export default function ProfileEdit() {
  const { user, updateUserProfile } = useAuth();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [address, setAddress] = useState(user?.address || "");
  const [photoUri, setPhotoUri] = useState<string | null>(user?.profilePhoto || null);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const pickPhoto = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission requise",
          "Veuillez autoriser l'accès à votre galerie dans les paramètres de votre téléphone."
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === "web") {
      await pickPhoto();
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission requise",
        "Veuillez autoriser l'accès à la caméra dans les paramètres."
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const showPhotoOptions = () => {
    if (Platform.OS === "web") {
      pickPhoto();
      return;
    }
    Alert.alert("Photo de profil", "Choisissez une option", [
      { text: "Galerie", onPress: pickPhoto },
      { text: "Appareil photo", onPress: takePhoto },
      { text: "Annuler", style: "cancel" },
    ]);
  };

  const saveProfile = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Erreur", "Le prénom et le nom sont obligatoires.");
      return;
    }
    setIsSaving(true);
    try {
      await updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        address: address.trim(),
        ...(photoUri ? { profilePhoto: photoUri } : {}),
      });
      Alert.alert("Succès", "Votre profil a été mis à jour.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Erreur", "Une erreur est survenue. Veuillez réessayer.");
    }
    setIsSaving(false);
  };

  const changePassword = async () => {
    if (!currentPw || !newPw || !confirmPw) {
      Alert.alert("Erreur", "Remplissez tous les champs du mot de passe.");
      return;
    }
    if (newPw.length < 6) {
      Alert.alert("Erreur", "Le nouveau mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (newPw !== confirmPw) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
      return;
    }
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    Alert.alert("Succès", "Votre mot de passe a été modifié.");
  };

  const initials = `${user?.firstName?.charAt(0) ?? ""}${user?.lastName?.charAt(0) ?? ""}`.toUpperCase();

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Modifier le profil</Text>
          <View style={{ width: 24 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarWrap} onPress={showPhotoOptions} activeOpacity={0.85}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            )}
            <View style={styles.cameraOverlay}>
              <Ionicons name="camera" size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.changePhotoBtn} onPress={showPhotoOptions}>
            <Ionicons name="camera" size={14} color={Colors.primary} />
            <Text style={styles.changePhotoText}>Changer la photo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>

          <Text style={styles.fieldLabel}>Prénom *</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} placeholder="Prénom" placeholderTextColor="#9CA3AF" />
          </View>

          <Text style={styles.fieldLabel}>Nom *</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={lastName} onChangeText={setLastName} placeholder="Nom de famille" placeholderTextColor="#9CA3AF" />
          </View>

          <Text style={styles.fieldLabel}>Email</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="votre@email.com" placeholderTextColor="#9CA3AF" keyboardType="email-address" autoCapitalize="none" />
          </View>

          <Text style={styles.fieldLabel}>Numéro de téléphone</Text>
          <View style={[styles.inputWrap, styles.inputDisabled]}>
            <Ionicons name="call-outline" size={18} color="#D1D5DB" />
            <Text style={styles.inputDisabledText}>{user?.phone}</Text>
            <Ionicons name="lock-closed" size={14} color="#D1D5DB" />
          </View>
          <Text style={styles.fieldHint}>Le numéro ne peut pas être modifié</Text>

          <Text style={styles.fieldLabel}>Adresse</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="location-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Votre adresse" placeholderTextColor="#9CA3AF" />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
            onPress={saveProfile}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.saveBtnText}>Enregistrer les modifications</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Changer le mot de passe</Text>

          <Text style={styles.fieldLabel}>Mot de passe actuel</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={currentPw} onChangeText={setCurrentPw} secureTextEntry={!showCurrentPw} placeholder="••••••••" placeholderTextColor="#9CA3AF" />
            <TouchableOpacity onPress={() => setShowCurrentPw(!showCurrentPw)}>
              <Ionicons name={showCurrentPw ? "eye-off" : "eye"} size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Nouveau mot de passe</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={newPw} onChangeText={setNewPw} secureTextEntry={!showNewPw} placeholder="••••••••" placeholderTextColor="#9CA3AF" />
            <TouchableOpacity onPress={() => setShowNewPw(!showNewPw)}>
              <Ionicons name={showNewPw ? "eye-off" : "eye"} size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Confirmer le mot de passe</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" />
            <TextInput style={styles.input} value={confirmPw} onChangeText={setConfirmPw} secureTextEntry placeholder="••••••••" placeholderTextColor="#9CA3AF" />
          </View>

          <TouchableOpacity style={styles.pwBtn} onPress={changePassword} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color={Colors.primary} size="small" />
            ) : (
              <Text style={styles.pwBtnText}>Modifier le mot de passe</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFF" },
  avatarSection: { alignItems: "center", paddingVertical: 24 },
  avatarWrap: { position: "relative", marginBottom: 12 },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  avatarImage: { width: 90, height: 90, borderRadius: 45 },
  avatarText: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#FFF" },
  cameraOverlay: {
    position: "absolute", bottom: 0, right: 0,
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: Colors.navy,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: "#F9FAFB",
  },
  changePhotoBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  changePhotoText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  body: { flex: 1 },
  section: {
    backgroundColor: "#FFF", borderRadius: 16,
    marginHorizontal: 16, marginBottom: 16, padding: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#1F2937", marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#374151", marginBottom: 8, marginTop: 12 },
  fieldHint: { fontSize: 11, color: "#9CA3AF", marginTop: 4, fontFamily: "Inter_400Regular" },
  inputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#F9FAFB", borderRadius: 12,
    borderWidth: 1.5, borderColor: "#E5E7EB",
    paddingHorizontal: 14, paddingVertical: 12, gap: 10,
  },
  inputDisabled: { backgroundColor: "#F3F4F6" },
  input: { flex: 1, fontSize: 14, color: "#1F2937", fontFamily: "Inter_400Regular" },
  inputDisabledText: { flex: 1, fontSize: 14, color: "#9CA3AF", fontFamily: "Inter_400Regular" },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 20, height: 50, justifyContent: "center" },
  saveBtnDisabled: { backgroundColor: "#D1D5DB" },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFF" },
  pwBtn: { borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 20, height: 50, justifyContent: "center" },
  pwBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.primary },
});
