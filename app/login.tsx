import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    setIsLoading(true);
    setError("");
    const result = await login(username.trim(), password);
    setIsLoading(false);
    if (result.success) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/");
    } else {
      setError(result.error || "Erreur de connexion.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <LinearGradient colors={[Colors.navy, Colors.navyLight, "#1a2744"]} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="flash" size={40} color={Colors.primary} />
            </View>
            <Text style={styles.logoText}>AlloService</Text>
            <Text style={styles.logoSubtext}>Côte d'Ivoire</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Connexion</Text>
            <Text style={styles.cardSubtitle}>Bienvenue sur la plateforme AlloService</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Identifiant</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={Colors.light.textTertiary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Votre identifiant"
                  placeholderTextColor={Colors.light.textTertiary}
                  value={username}
                  onChangeText={(t) => { setUsername(t); setError(""); }}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.light.textTertiary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Votre mot de passe"
                  placeholderTextColor={Colors.light.textTertiary}
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(""); }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={Colors.light.textTertiary} />
                </Pressable>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              style={({ pressed }) => [styles.loginButton, { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.loginButtonGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {isLoading ? <ActivityIndicator color="#fff" /> : (
                  <>
                    <Ionicons name="log-in-outline" size={20} color="#fff" />
                    <Text style={styles.loginButtonText}>Se connecter</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.divider} />
            </View>

            <Pressable
              style={({ pressed }) => [styles.registerButton, { opacity: pressed ? 0.8 : 1 }]}
              onPress={() => router.push("/register")}
            >
              <Ionicons name="person-add-outline" size={18} color={Colors.primary} />
              <Text style={styles.registerButtonText}>Créer un compte</Text>
            </Pressable>
          </View>

          <Text style={styles.footer}>AlloService © 2025 — Abidjan, Côte d'Ivoire</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24, justifyContent: "center", gap: 32 },
  logoContainer: { alignItems: "center", gap: 8 },
  logoCircle: { width: 80, height: 80, borderRadius: 24, backgroundColor: "rgba(249,115,22,0.15)", borderWidth: 2, borderColor: "rgba(249,115,22,0.3)", alignItems: "center", justifyContent: "center" },
  logoText: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#FFFFFF", letterSpacing: -0.5 },
  logoSubtext: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.5)", letterSpacing: 1, textTransform: "uppercase" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 24, gap: 16 },
  cardTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.navy },
  cardSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, marginTop: -8 },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: Colors.light.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 52 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular", color: Colors.light.text },
  eyeButton: { padding: 4 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "rgba(239,68,68,0.08)", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "rgba(239,68,68,0.2)" },
  errorText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.error },
  loginButton: { borderRadius: 14, overflow: "hidden" },
  loginButtonGradient: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  loginButtonText: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: Colors.light.border },
  dividerText: { fontSize: 13, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  registerButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.primary, paddingVertical: 14 },
  registerButtonText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.primary },
  footer: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.3)" },
});
