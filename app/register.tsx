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
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

type Role = "client" | "provider";

const CITIES = ["Abidjan", "Bouaké", "Daloa", "San-Pédro", "Yamoussoukro", "Korhogo", "Man", "Gagnoa"];

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [role, setRole] = useState<Role>("client");
  const [step, setStep] = useState<1 | 2>(1);

  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<string | undefined>(undefined);
  const [city, setCity] = useState("Abidjan");
  const [address, setAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showCities, setShowCities] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setProfilePhoto(result.assets[0].uri);
    }
  };

  const validateStep1 = () => {
    if (!username.trim()) return "L'identifiant est requis.";
    if (username.length < 4) return "L'identifiant doit faire au moins 4 caractères.";
    if (!firstName.trim()) return "Le prénom est requis.";
    if (!lastName.trim()) return "Le nom est requis.";
    if (!phone.trim()) return "Le téléphone est requis.";
    if (!email.trim() || !email.includes("@")) return "Un email valide est requis.";
    if (!password || password.length < 6) return "Le mot de passe doit faire au moins 6 caractères.";
    if (password !== confirmPassword) return "Les mots de passe ne correspondent pas.";
    if (!address.trim()) return "L'adresse est requise.";
    return null;
  };

  const handleNext = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError("");
    setStep(2);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleRegister = async () => {
    setIsLoading(true);
    setError("");
    const result = await register({
      username: username.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      password,
      profilePhoto,
      city,
      address: address.trim(),
      role,
    });
    setIsLoading(false);
    if (result.success) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setError(result.error || "Erreur lors de la création du compte.");
      setStep(1);
    }
  };

  const Field = ({
    label, value, setter, placeholder, keyboard = "default", secure = false, multiline = false
  }: {
    label: string; value: string; setter: (v: string) => void;
    placeholder: string; keyboard?: any; secure?: boolean; multiline?: boolean;
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, multiline && { height: 80, alignItems: "flex-start", paddingVertical: 12 }]}>
        <TextInput
          style={[styles.input, multiline && { textAlignVertical: "top" }]}
          placeholder={placeholder}
          placeholderTextColor={Colors.light.textTertiary}
          value={value}
          onChangeText={(t) => { setter(t); setError(""); }}
          keyboardType={keyboard}
          secureTextEntry={secure}
          autoCapitalize={secure || keyboard === "email-address" ? "none" : "words"}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
        />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light.background }}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => step === 2 ? setStep(1) : router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Créer un compte</Text>
          <Text style={styles.headerSub}>Étape {step} sur {role === "provider" ? "2" : "1"}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: step === 1 ? (role === "provider" ? "50%" : "100%") : "100%" }]} />
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && (
          <>
            <View style={styles.roleSection}>
              <Text style={styles.sectionTitle}>Je suis un...</Text>
              <View style={styles.roleRow}>
                {(["client", "provider"] as Role[]).map((r) => (
                  <Pressable
                    key={r}
                    style={[styles.roleCard, role === r && styles.roleCardActive]}
                    onPress={() => { setRole(r); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  >
                    <View style={[styles.roleIcon, { backgroundColor: role === r ? Colors.primary + "20" : Colors.light.border }]}>
                      <Ionicons
                        name={r === "client" ? "person" : "construct"}
                        size={28}
                        color={role === r ? Colors.primary : Colors.light.textTertiary}
                      />
                    </View>
                    <Text style={[styles.roleLabel, role === r && styles.roleLabelActive]}>
                      {r === "client" ? "Client" : "Prestataire"}
                    </Text>
                    <Text style={styles.roleSub}>
                      {r === "client" ? "Je commande des services" : "Je propose des services"}
                    </Text>
                    {role === r && (
                      <View style={styles.roleCheck}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.photoSection}>
              <Text style={styles.sectionTitle}>Photo de profil</Text>
              <Pressable style={styles.photoButton} onPress={pickImage}>
                {profilePhoto ? (
                  <Image source={{ uri: profilePhoto }} style={styles.photoPreview} />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Ionicons name="camera-outline" size={32} color={Colors.light.textTertiary} />
                    <Text style={styles.photoPlaceholderText}>Ajouter une photo</Text>
                  </View>
                )}
              </Pressable>
            </View>

            <Field label="Identifiant (ID utilisateur)" value={username} setter={setUsername} placeholder="Ex: kouame_yao" keyboard="default" />
            <Field label="Prénom" value={firstName} setter={setFirstName} placeholder="Ex: Konan" />
            <Field label="Nom" value={lastName} setter={setLastName} placeholder="Ex: Yao" />
            <Field label="Téléphone" value={phone} setter={setPhone} placeholder="+225 07 XX XX XX" keyboard="phone-pad" />
            <Field label="Email" value={email} setter={setEmail} placeholder="votre@email.com" keyboard="email-address" />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Au moins 6 caractères"
                  placeholderTextColor={Colors.light.textTertiary}
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(""); }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.light.textTertiary} />
                </Pressable>
              </View>
            </View>

            <Field label="Confirmer le mot de passe" value={confirmPassword} setter={setConfirmPassword} placeholder="Répéter le mot de passe" secure />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ville</Text>
              <Pressable style={styles.inputWrapper} onPress={() => setShowCities(!showCities)}>
                <Text style={[styles.input, { color: Colors.light.text }]}>{city}</Text>
                <Ionicons name={showCities ? "chevron-up" : "chevron-down"} size={18} color={Colors.light.textTertiary} />
              </Pressable>
              {showCities && (
                <View style={styles.cityDropdown}>
                  {CITIES.map((c) => (
                    <Pressable key={c} style={[styles.cityItem, c === city && styles.cityItemActive]} onPress={() => { setCity(c); setShowCities(false); }}>
                      <Text style={[styles.cityText, c === city && { color: Colors.primary }]}>{c}</Text>
                      {c === city && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <Field label="Adresse" value={address} setter={setAddress} placeholder="Ex: Cocody, Rue des Jardins, Villa 12" multiline />
          </>
        )}

        {step === 2 && (
          <View style={styles.step2}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryAvatar}>
                {profilePhoto ? (
                  <Image source={{ uri: profilePhoto }} style={styles.summaryPhoto} />
                ) : (
                  <Text style={styles.summaryAvatarText}>{(firstName[0] || "") + (lastName[0] || "")}</Text>
                )}
              </View>
              <View>
                <Text style={styles.summaryName}>{firstName} {lastName}</Text>
                <Text style={styles.summaryUsername}>@{username}</Text>
                <Text style={styles.summaryCity}>{city} · {role === "client" ? "Client" : "Prestataire"}</Text>
              </View>
            </View>

            <View style={styles.confirmList}>
              {[
                { icon: "call-outline", label: "Téléphone", value: phone },
                { icon: "mail-outline", label: "Email", value: email },
                { icon: "location-outline", label: "Adresse", value: address },
              ].map((item) => (
                <View key={item.label} style={styles.confirmItem}>
                  <Ionicons name={item.icon as any} size={18} color={Colors.primary} />
                  <View>
                    <Text style={styles.confirmLabel}>{item.label}</Text>
                    <Text style={styles.confirmValue}>{item.value}</Text>
                  </View>
                </View>
              ))}
            </View>

            {role === "provider" && (
              <View style={styles.providerNote}>
                <Ionicons name="information-circle" size={20} color={Colors.info} />
                <Text style={styles.providerNoteText}>
                  Après la création du compte, vous serez dirigé vers votre profil professionnel pour compléter vos informations de service.
                </Text>
              </View>
            )}
          </View>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.submitButton, { opacity: isLoading || pressed ? 0.9 : 1 }]}
          onPress={step === 1 ? (role === "provider" ? handleNext : handleRegister) : handleRegister}
          disabled={isLoading}
        >
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.submitGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            {isLoading ? <ActivityIndicator color="#fff" /> : (
              <>
                <Text style={styles.submitText}>
                  {step === 1 && role === "provider" ? "Suivant" : "Créer mon compte"}
                </Text>
                <Ionicons name={step === 1 && role === "provider" ? "arrow-forward" : "checkmark-circle-outline"} size={20} color="#fff" />
              </>
            )}
          </LinearGradient>
        </Pressable>

        {step === 1 && (
          <Pressable onPress={() => router.push("/login")} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>Déjà un compte ? <Text style={{ color: Colors.primary, fontFamily: "Inter_600SemiBold" }}>Se connecter</Text></Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20, gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerContent: { gap: 2 },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  progressBar: { height: 4, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 2 },
  progressFill: { height: "100%", backgroundColor: Colors.primary, borderRadius: 2 },
  content: { padding: 20, gap: 14 },
  roleSection: { gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.light.text },
  roleRow: { flexDirection: "row", gap: 12 },
  roleCard: { flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 16, alignItems: "center", gap: 8, borderWidth: 2, borderColor: Colors.light.border },
  roleCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "05" },
  roleIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  roleLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: Colors.light.text },
  roleLabelActive: { color: Colors.primary },
  roleSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary, textAlign: "center" },
  roleCheck: { position: "absolute", top: 10, right: 10 },
  photoSection: { gap: 10 },
  photoButton: { alignSelf: "center" },
  photoPreview: { width: 90, height: 90, borderRadius: 28, borderWidth: 3, borderColor: Colors.primary },
  photoPlaceholder: { width: 90, height: 90, borderRadius: 28, backgroundColor: Colors.light.border, alignItems: "center", justifyContent: "center", gap: 4, borderWidth: 2, borderStyle: "dashed", borderColor: Colors.light.textTertiary },
  photoPlaceholderText: { fontSize: 10, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  inputGroup: { gap: 7 },
  inputLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  cityDropdown: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, overflow: "hidden", marginTop: -4 },
  cityItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14 },
  cityItemActive: { backgroundColor: Colors.primary + "10" },
  cityText: { fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  step2: { gap: 16 },
  summaryCard: { flexDirection: "row", gap: 14, alignItems: "center", backgroundColor: "#fff", borderRadius: 16, padding: 16, borderWidth: 2, borderColor: Colors.primary + "30" },
  summaryAvatar: { width: 60, height: 60, borderRadius: 20, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  summaryPhoto: { width: 60, height: 60 },
  summaryAvatarText: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.primary },
  summaryName: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.light.text },
  summaryUsername: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  summaryCity: { fontSize: 13, color: Colors.primary, fontFamily: "Inter_500Medium" },
  confirmList: { backgroundColor: "#fff", borderRadius: 14, padding: 4 },
  confirmItem: { flexDirection: "row", gap: 12, padding: 12, alignItems: "flex-start" },
  confirmLabel: { fontSize: 11, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular", textTransform: "uppercase" },
  confirmValue: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.text, marginTop: 2 },
  providerNote: { flexDirection: "row", gap: 10, backgroundColor: Colors.info + "12", borderRadius: 12, padding: 14, alignItems: "flex-start" },
  providerNoteText: { flex: 1, fontSize: 13, color: Colors.info, fontFamily: "Inter_400Regular", lineHeight: 20 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(239,68,68,0.08)", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "rgba(239,68,68,0.2)" },
  errorText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.error },
  submitButton: { borderRadius: 14, overflow: "hidden" },
  submitGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  submitText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  loginLink: { alignItems: "center", paddingVertical: 4 },
  loginLinkText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
});
