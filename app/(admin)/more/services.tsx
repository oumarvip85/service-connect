import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Platform,
  Alert,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

interface Service {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
  basePrice: string;
  active: boolean;
  providers: number;
  orders: number;
}

const INITIAL_SERVICES: Service[] = [
  { id: "s1", name: "Plomberie", category: "Maison", icon: "water", color: "#3B82F6", basePrice: "10 000", active: true, providers: 12, orders: 145 },
  { id: "s2", name: "Électricité", category: "Maison", icon: "flash", color: "#F59E0B", basePrice: "12 000", active: true, providers: 8, orders: 98 },
  { id: "s3", name: "Ménage", category: "Maison", icon: "sparkles", color: "#10B981", basePrice: "8 000", active: true, providers: 25, orders: 312 },
  { id: "s4", name: "Livraison", category: "Transport", icon: "bicycle", color: "#8B5CF6", basePrice: "2 000", active: true, providers: 34, orders: 456 },
  { id: "s5", name: "Taxi", category: "Transport", icon: "car", color: "#EC4899", basePrice: "1 500", active: true, providers: 18, orders: 234 },
  { id: "s6", name: "Réparation TV", category: "Électronique", icon: "tv", color: "#06B6D4", basePrice: "15 000", active: true, providers: 6, orders: 67 },
  { id: "s7", name: "Jardinage", category: "Maison", icon: "leaf", color: "#22C55E", basePrice: "6 000", active: false, providers: 4, orders: 23 },
  { id: "s8", name: "Peinture", category: "BTP", icon: "brush", color: "#F97316", basePrice: "20 000", active: true, providers: 9, orders: 55 },
  { id: "s9", name: "Sécurité", category: "Sécurité", icon: "shield", color: "#64748B", basePrice: "50 000", active: false, providers: 2, orders: 8 },
];

export default function ServicesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [selected, setSelected] = useState<Service | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const toggleActive = (id: string) => {
    setServices((prev) => prev.map((s) => s.id === id ? { ...s, active: !s.active } : s));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const deleteService = (id: string) => {
    Alert.alert("Supprimer le service", "Êtes-vous sûr ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => {
        setServices((prev) => prev.filter((s) => s.id !== id));
        setModalVisible(false);
      }},
    ]);
  };

  const addService = () => {
    if (!newName.trim()) return;
    const newService: Service = {
      id: Date.now().toString(),
      name: newName.trim(),
      category: newCategory.trim() || "Général",
      icon: "ellipse",
      color: Colors.primary,
      basePrice: newPrice.trim() || "5 000",
      active: true,
      providers: 0,
      orders: 0,
    };
    setServices((prev) => [...prev, newService]);
    setNewName(""); setNewCategory(""); setNewPrice("");
    setAddModal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderService = ({ item }: { item: Service }) => (
    <Pressable
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.95 : 1 }]}
      onPress={() => { setSelected(item); setModalVisible(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
    >
      <View style={[styles.serviceIcon, { backgroundColor: item.color + "18" }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <View style={styles.serviceInfo}>
        <View style={styles.serviceNameRow}>
          <Text style={styles.serviceName}>{item.name}</Text>
          <View style={[styles.badge, { backgroundColor: item.active ? Colors.success + "18" : Colors.light.border }]}>
            <Text style={[styles.badgeText, { color: item.active ? Colors.success : Colors.light.textSecondary }]}>
              {item.active ? "Actif" : "Inactif"}
            </Text>
          </View>
        </View>
        <Text style={styles.serviceCategory}>{item.category}</Text>
        <View style={styles.serviceMeta}>
          <Text style={styles.metaText}>{item.providers} prestataires</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>{item.orders} commandes</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={[styles.metaText, { color: Colors.primary }]}>Dès {item.basePrice} FCFA</Text>
        </View>
      </View>
      <Switch
        value={item.active}
        onValueChange={() => toggleActive(item.id)}
        trackColor={{ false: Colors.light.border, true: Colors.primary + "60" }}
        thumbColor={item.active ? Colors.primary : "#fff"}
      />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 16 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.text} />
        </Pressable>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Services</Text>
            <Text style={styles.headerSub}>{services.length} services configurés</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => setAddModal(true)}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={services} keyExtractor={(i) => i.id} renderItem={renderService}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 40 }}
      />

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {selected && (
              <>
                <View style={styles.sheetHandle} />
                <View style={styles.sheetHeaderContent}>
                  <View style={[styles.sheetIcon, { backgroundColor: selected.color + "18" }]}>
                    <Ionicons name={selected.icon as any} size={28} color={selected.color} />
                  </View>
                  <View>
                    <Text style={styles.sheetName}>{selected.name}</Text>
                    <Text style={styles.sheetCategory}>{selected.category}</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  {[
                    { label: "Prestataires", value: selected.providers.toString() },
                    { label: "Commandes", value: selected.orders.toString() },
                    { label: "Prix de base", value: `${selected.basePrice} FCFA` },
                  ].map((s) => (
                    <View key={s.label} style={styles.statItem}>
                      <Text style={styles.statValue}>{s.value}</Text>
                      <Text style={styles.statLabel}>{s.label}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.sheetActions}>
                  <Pressable
                    style={[styles.actionBtn, { backgroundColor: selected.active ? Colors.warning + "18" : Colors.success + "18", flex: 1 }]}
                    onPress={() => { toggleActive(selected.id); setSelected({ ...selected, active: !selected.active }); }}
                  >
                    <Ionicons name={selected.active ? "pause-circle-outline" : "checkmark-circle-outline"} size={18} color={selected.active ? Colors.warning : Colors.success} />
                    <Text style={[styles.actionText, { color: selected.active ? Colors.warning : Colors.success }]}>
                      {selected.active ? "Désactiver" : "Activer"}
                    </Text>
                  </Pressable>
                  <Pressable style={[styles.actionBtn, { backgroundColor: Colors.error + "18", flex: 1 }]} onPress={() => deleteService(selected.id)}>
                    <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    <Text style={[styles.actionText, { color: Colors.error }]}>Supprimer</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={addModal} transparent animationType="slide" onRequestClose={() => setAddModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setAddModal(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.addTitle}>Nouveau service</Text>
            {[
              { placeholder: "Nom du service (ex: Plomberie)", value: newName, setter: setNewName },
              { placeholder: "Catégorie (ex: Maison)", value: newCategory, setter: setNewCategory },
              { placeholder: "Prix de base en FCFA (ex: 10000)", value: newPrice, setter: setNewPrice },
            ].map((field, idx) => (
              <View key={idx} style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder={field.placeholder}
                  placeholderTextColor={Colors.light.textTertiary}
                  value={field.value}
                  onChangeText={field.setter}
                  keyboardType={idx === 2 ? "numeric" : "default"}
                />
              </View>
            ))}
            <Pressable
              style={[styles.addConfirmBtn, { opacity: newName.trim() ? 1 : 0.5 }]}
              onPress={addService}
              disabled={!newName.trim()}
            >
              <Ionicons name="add-circle-outline" size={20} color="#fff" />
              <Text style={styles.addConfirmText}>Ajouter le service</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: Colors.light.border },
  backBtn: { marginBottom: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.text },
  headerSub: { fontSize: 13, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { width: 44, height: 44, borderRadius: 13, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, flexDirection: "row", gap: 12, alignItems: "center", shadowColor: Colors.light.shadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 2 },
  serviceIcon: { width: 50, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  serviceInfo: { flex: 1, gap: 3 },
  serviceNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  serviceName: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.light.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  serviceCategory: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  serviceMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, color: Colors.light.textTertiary, fontFamily: "Inter_400Regular" },
  dot: { color: Colors.light.textTertiary },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 16 },
  sheetHandle: { width: 40, height: 4, backgroundColor: Colors.light.border, borderRadius: 2, alignSelf: "center" },
  sheetHeaderContent: { flexDirection: "row", gap: 14, alignItems: "center" },
  sheetIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  sheetName: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text },
  sheetCategory: { fontSize: 14, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", backgroundColor: Colors.light.background, borderRadius: 14, padding: 16 },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.light.text },
  statLabel: { fontSize: 12, color: Colors.light.textSecondary, fontFamily: "Inter_400Regular" },
  sheetActions: { flexDirection: "row", gap: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 12 },
  actionText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.light.text },
  inputWrapper: { backgroundColor: Colors.light.background, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.light.border, paddingHorizontal: 14, height: 50, justifyContent: "center" },
  input: { fontSize: 15, fontFamily: "Inter_400Regular", color: Colors.light.text },
  addConfirmBtn: { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  addConfirmText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
});
