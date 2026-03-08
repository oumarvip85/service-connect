import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Platform, Alert, Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import Colors from "@/constants/colors";

interface Address {
  id: string;
  label: string;
  address: string;
  zone: string;
  isDefault: boolean;
}

const LABELS = ["Maison", "Bureau", "Autre lieu"];
const ZONES = ["Cocody", "Plateau", "Yopougon", "Adjamé", "Abobo", "Marcory", "Treichville", "Koumassi", "Port-Bouet", "Bingerville"];

export default function Addresses() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [addresses, setAddresses] = useState<Address[]>([
    { id: "a1", label: "Maison", address: "Riviera 3, Rue des Bougainvilliers", zone: "Cocody", isDefault: true },
    { id: "a2", label: "Bureau", address: "Tour Sofitel, Plateau", zone: "Plateau", isDefault: false },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ label: "Maison", address: "", zone: "" });

  const openAdd = () => {
    setEditId(null);
    setForm({ label: "Maison", address: "", zone: "" });
    setShowModal(true);
  };

  const openEdit = (addr: Address) => {
    setEditId(addr.id);
    setForm({ label: addr.label, address: addr.address, zone: addr.zone });
    setShowModal(true);
  };

  const save = () => {
    if (!form.address.trim() || !form.zone) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    if (editId) {
      setAddresses((prev) => prev.map((a) => a.id === editId ? { ...a, ...form } : a));
    } else {
      const newAddr: Address = {
        id: Date.now().toString(),
        label: form.label,
        address: form.address.trim(),
        zone: form.zone,
        isDefault: addresses.length === 0,
      };
      setAddresses((prev) => [...prev, newAddr]);
    }
    setShowModal(false);
  };

  const setDefault = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const deleteAddr = (id: string) => {
    Alert.alert("Supprimer", "Voulez-vous supprimer cette adresse ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => setAddresses((prev) => prev.filter((a) => a.id !== id)) },
    ]);
  };

  const LABEL_ICONS: Record<string, string> = { "Maison": "home", "Bureau": "briefcase", "Autre lieu": "location" };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes adresses</Text>
          <TouchableOpacity onPress={openAdd}>
            <Ionicons name="add" size={26} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <FlatList
        data={addresses}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="location-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Aucune adresse enregistrée</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openAdd}>
              <Text style={styles.emptyBtnText}>Ajouter une adresse</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.addrCard}>
            <View style={[styles.addrIcon, item.isDefault && styles.addrIconDefault]}>
              <Ionicons name={(LABEL_ICONS[item.label] || "location") as any} size={22} color={item.isDefault ? "#FFF" : Colors.primary} />
            </View>
            <View style={styles.addrInfo}>
              <View style={styles.addrTop}>
                <Text style={styles.addrLabel}>{item.label}</Text>
                {item.isDefault && <View style={styles.defaultBadge}><Text style={styles.defaultText}>Par défaut</Text></View>}
              </View>
              <Text style={styles.addrText} numberOfLines={2}>{item.address}</Text>
              <Text style={styles.addrZone}>{item.zone}</Text>
            </View>
            <View style={styles.addrActions}>
              {!item.isDefault && (
                <TouchableOpacity style={styles.actionBtn} onPress={() => setDefault(item.id)}>
                  <Ionicons name="star-outline" size={18} color="#F59E0B" />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                <Ionicons name="pencil-outline" size={18} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => deleteAddr(item.id)}>
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <TouchableOpacity style={[styles.fabBtn, { bottom: (Platform.OS === "web" ? 34 : insets.bottom) + 20 }]} onPress={openAdd}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{editId ? "Modifier l'adresse" : "Nouvelle adresse"}</Text>

            <Text style={styles.fieldLabel}>Type *</Text>
            <View style={styles.labelRow}>
              {LABELS.map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[styles.labelChip, form.label === l && styles.labelChipActive]}
                  onPress={() => setForm((f) => ({ ...f, label: l }))}
                >
                  <Ionicons name={(LABEL_ICONS[l] || "location") as any} size={14} color={form.label === l ? "#FFF" : Colors.primary} />
                  <Text style={[styles.labelChipText, form.label === l && styles.labelChipTextActive]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Adresse complète *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ex: Cité les Palmiers, Apt 12, Cocody"
              placeholderTextColor="#9CA3AF"
              value={form.address}
              onChangeText={(t) => setForm((f) => ({ ...f, address: t }))}
              multiline
            />

            <Text style={styles.fieldLabel}>Zone / Commune *</Text>
            <View style={styles.zonesGrid}>
              {ZONES.map((z) => (
                <TouchableOpacity
                  key={z}
                  style={[styles.zoneChip, form.zone === z && styles.zoneChipActive]}
                  onPress={() => setForm((f) => ({ ...f, zone: z }))}
                >
                  <Text style={[styles.zoneText, form.zone === z && styles.zoneTextActive]}>{z}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={save}>
                <Text style={styles.saveText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  list: { padding: 16, gap: 12 },
  addrCard: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "#FFF", borderRadius: 16, padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  addrIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.primary + "15", alignItems: "center", justifyContent: "center", marginRight: 12 },
  addrIconDefault: { backgroundColor: Colors.primary },
  addrInfo: { flex: 1 },
  addrTop: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  addrLabel: { fontSize: 14, fontWeight: "700", color: "#1F2937" },
  defaultBadge: { backgroundColor: "#D1FAE5", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  defaultText: { fontSize: 10, fontWeight: "700", color: "#10B981" },
  addrText: { fontSize: 13, color: "#374151", lineHeight: 18 },
  addrZone: { fontSize: 12, color: Colors.primary, fontWeight: "600", marginTop: 4 },
  addrActions: { flexDirection: "column", gap: 4, marginLeft: 8 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: "#F9FAFB", alignItems: "center", justifyContent: "center" },
  fabBtn: { position: "absolute", right: 20, width: 54, height: 54, borderRadius: 27, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center", shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 16 },
  emptyText: { fontSize: 15, color: "#9CA3AF" },
  emptyBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  emptyBtnText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#FFF", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, backgroundColor: "#E5E7EB", borderRadius: 2, alignSelf: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#1F2937", marginBottom: 20 },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 8, marginTop: 16 },
  labelRow: { flexDirection: "row", gap: 10 },
  labelChip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1.5, borderColor: Colors.primary + "50", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  labelChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  labelChipText: { fontSize: 13, fontWeight: "600", color: Colors.primary },
  labelChipTextActive: { color: "#FFF" },
  textInput: { backgroundColor: "#F9FAFB", borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12, padding: 14, fontSize: 14, color: "#1F2937", minHeight: 72 },
  zonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  zoneChip: { backgroundColor: "#F3F4F6", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1.5, borderColor: "transparent" },
  zoneChipActive: { backgroundColor: Colors.primary + "15", borderColor: Colors.primary },
  zoneText: { fontSize: 12, fontWeight: "500", color: "#6B7280" },
  zoneTextActive: { color: Colors.primary, fontWeight: "700" },
  modalActions: { flexDirection: "row", gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: "#E5E7EB", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  cancelText: { fontSize: 15, fontWeight: "600", color: "#6B7280" },
  saveBtn: { flex: 2, backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  saveText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
