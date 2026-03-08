import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Modal, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DEFAULT_WORKING_HOURS, DayKey, DaySchedule, WorkingHours } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: "lundi",    label: "Lundi",     short: "L" },
  { key: "mardi",    label: "Mardi",     short: "M" },
  { key: "mercredi", label: "Mercredi",  short: "M" },
  { key: "jeudi",    label: "Jeudi",     short: "J" },
  { key: "vendredi", label: "Vendredi",  short: "V" },
  { key: "samedi",   label: "Samedi",    short: "S" },
  { key: "dimanche", label: "Dimanche",  short: "D" },
];

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 6; h <= 22; h++) {
    slots.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 22) slots.push(`${String(h).padStart(2, "0")}:30`);
  }
  return slots;
}
const TIME_SLOTS = generateTimeSlots();

export default function AvailabilityScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { providerProfile, updateProviderProfile } = useAuth();

  const [hours, setHours] = useState<WorkingHours>(
    providerProfile?.workingHours ?? DEFAULT_WORKING_HOURS
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [timePicker, setTimePicker] = useState<{
    visible: boolean;
    dayKey: DayKey | null;
    field: "start" | "end";
  }>({ visible: false, dayKey: null, field: "start" });

  const toggleDay = (key: DayKey) => {
    setHours((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
    setSaved(false);
  };

  const openTimePicker = (dayKey: DayKey, field: "start" | "end") => {
    setTimePicker({ visible: true, dayKey, field });
  };

  const selectTime = (time: string) => {
    if (!timePicker.dayKey) return;
    const { dayKey, field } = timePicker;
    setHours((prev) => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [field]: time },
    }));
    setTimePicker({ visible: false, dayKey: null, field: "start" });
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await updateProviderProfile({ workingHours: hours });
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setSaved(true);
  };

  const activeDays = DAYS.filter((d) => hours[d.key].enabled);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes disponibilités</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.summaryRow}>
          {activeDays.length === 0 ? (
            <Text style={styles.summaryText}>Aucun jour actif</Text>
          ) : (
            <Text style={styles.summaryText}>
              {activeDays.map((d) => d.short).join(" · ")}{"  ·  "}{activeDays[0]?.key && hours[activeDays[0].key].start} – {activeDays[0]?.key && hours[activeDays[activeDays.length - 1].key].end}
            </Text>
          )}
        </View>
      </LinearGradient>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 10 }}>
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.primary} />
          <Text style={styles.infoText}>
            Activez les jours où vous travaillez et définissez vos heures de début et de fin. Ces informations seront visibles par les clients lors de leurs commandes.
          </Text>
        </View>

        {DAYS.map((day) => {
          const sched: DaySchedule = hours[day.key];
          return (
            <View key={day.key} style={[styles.dayCard, !sched.enabled && styles.dayCardOff]}>
              <View style={styles.dayHeader}>
                <View style={styles.dayLabelGroup}>
                  <View style={[styles.dayBadge, sched.enabled ? styles.dayBadgeOn : styles.dayBadgeOff]}>
                    <Text style={[styles.dayBadgeText, sched.enabled && styles.dayBadgeTextOn]}>{day.short}</Text>
                  </View>
                  <Text style={[styles.dayLabel, !sched.enabled && styles.dayLabelOff]}>{day.label}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.toggle, sched.enabled ? styles.toggleOn : styles.toggleOff]}
                  onPress={() => toggleDay(day.key)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.toggleThumb, sched.enabled ? styles.toggleThumbOn : styles.toggleThumbOff]} />
                </TouchableOpacity>
              </View>

              {sched.enabled && (
                <View style={styles.timeRow}>
                  <TouchableOpacity
                    style={styles.timeBtn}
                    onPress={() => openTimePicker(day.key, "start")}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="sunny-outline" size={14} color={Colors.primary} />
                    <Text style={styles.timeBtnLabel}>Début</Text>
                    <Text style={styles.timeBtnValue}>{sched.start}</Text>
                    <Ionicons name="chevron-down" size={14} color="#9CA3AF" />
                  </TouchableOpacity>

                  <View style={styles.timeDash}>
                    <Text style={styles.timeDashText}>→</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.timeBtn}
                    onPress={() => openTimePicker(day.key, "end")}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="moon-outline" size={14} color={Colors.navy} />
                    <Text style={styles.timeBtnLabel}>Fin</Text>
                    <Text style={styles.timeBtnValue}>{sched.end}</Text>
                    <Ionicons name="chevron-down" size={14} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
              )}

              {!sched.enabled && (
                <Text style={styles.closedLabel}>Fermé ce jour</Text>
              )}
            </View>
          );
        })}

        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 + 8 : insets.bottom + 8 }]}>
        {saved && (
          <View style={styles.savedBanner}>
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.savedText}>Disponibilités enregistrées avec succès</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
          )}
          <Text style={styles.saveBtnText}>{saving ? "Enregistrement..." : "Enregistrer mes disponibilités"}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={timePicker.visible} transparent animationType="slide" onRequestClose={() => setTimePicker({ visible: false, dayKey: null, field: "start" })}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setTimePicker({ visible: false, dayKey: null, field: "start" })}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Ionicons
                name={timePicker.field === "start" ? "sunny-outline" : "moon-outline"}
                size={20}
                color={timePicker.field === "start" ? Colors.primary : Colors.navy}
              />
              <Text style={styles.modalTitle}>
                {timePicker.field === "start" ? "Heure de début" : "Heure de fin"}{" "}
                {timePicker.dayKey && `— ${DAYS.find((d) => d.key === timePicker.dayKey)?.label}`}
              </Text>
            </View>
            <ScrollView
              style={styles.slotList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              {TIME_SLOTS.map((slot) => {
                const isSelected =
                  timePicker.dayKey &&
                  hours[timePicker.dayKey][timePicker.field] === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    style={[styles.slotItem, isSelected && styles.slotItemSelected]}
                    onPress={() => selectTime(slot)}
                  >
                    <Text style={[styles.slotText, isSelected && styles.slotTextSelected]}>{slot}</Text>
                    {isSelected && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  summaryRow: { backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  summaryText: { fontSize: 13, color: "rgba(255,255,255,0.85)", fontWeight: "600", textAlign: "center" },
  body: { flex: 1 },
  infoBox: { flexDirection: "row", gap: 10, backgroundColor: Colors.primary + "10", borderRadius: 12, padding: 14, marginBottom: 4 },
  infoText: { flex: 1, fontSize: 13, color: Colors.primary, lineHeight: 19 },
  dayCard: { backgroundColor: "#FFF", borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: "#E5E7EB", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 },
  dayCardOff: { backgroundColor: "#F9FAFB", borderColor: "#F3F4F6" },
  dayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dayLabelGroup: { flexDirection: "row", alignItems: "center", gap: 12 },
  dayBadge: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  dayBadgeOn: { backgroundColor: Colors.primary + "15" },
  dayBadgeOff: { backgroundColor: "#F3F4F6" },
  dayBadgeText: { fontSize: 13, fontWeight: "700", color: "#9CA3AF" },
  dayBadgeTextOn: { color: Colors.primary },
  dayLabel: { fontSize: 16, fontWeight: "600", color: "#1F2937" },
  dayLabelOff: { color: "#9CA3AF" },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: "center", paddingHorizontal: 3 },
  toggleOn: { backgroundColor: Colors.primary },
  toggleOff: { backgroundColor: "#D1D5DB" },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#FFF", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 },
  toggleThumbOn: { alignSelf: "flex-end" },
  toggleThumbOff: { alignSelf: "flex-start" },
  timeRow: { flexDirection: "row", alignItems: "center", marginTop: 14, gap: 8 },
  timeBtn: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#F9FAFB", borderRadius: 10, borderWidth: 1, borderColor: "#E5E7EB", paddingHorizontal: 12, paddingVertical: 10 },
  timeBtnLabel: { fontSize: 11, color: "#9CA3AF", fontWeight: "500" },
  timeBtnValue: { flex: 1, fontSize: 15, fontWeight: "700", color: "#1F2937" },
  timeDash: { paddingHorizontal: 4 },
  timeDashText: { fontSize: 16, color: "#9CA3AF" },
  closedLabel: { fontSize: 13, color: "#9CA3AF", fontStyle: "italic", marginTop: 8 },
  footer: { backgroundColor: "#FFF", padding: 16, borderTopWidth: 1, borderTopColor: "#F3F4F6", gap: 8 },
  savedBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#D1FAE5", borderRadius: 10, padding: 10 },
  savedText: { fontSize: 13, color: "#065F46", fontWeight: "600" },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  saveBtnDisabled: { backgroundColor: "#D1D5DB" },
  saveBtnText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#FFF", borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "70%", paddingTop: 12 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: "#E5E7EB", alignSelf: "center", marginBottom: 12 },
  modalHeader: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  modalTitle: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
  slotList: { maxHeight: 400 },
  slotItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F9FAFB" },
  slotItemSelected: { backgroundColor: Colors.primary + "10" },
  slotText: { fontSize: 16, color: "#374151", fontWeight: "500" },
  slotTextSelected: { color: Colors.primary, fontWeight: "700" },
});
