import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { router } from "expo-router";
import Colors from "@/constants/colors";

interface Notification {
  id: string;
  type: "order" | "promo" | "system" | "payment";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const NOTIF_ICONS = {
  order: { icon: "receipt", color: Colors.primary, bg: Colors.primary + "15" },
  promo: { icon: "pricetag", color: "#F59E0B", bg: "#FEF3C7" },
  system: { icon: "information-circle", color: "#6B7280", bg: "#F3F4F6" },
  payment: { icon: "wallet", color: "#10B981", bg: "#D1FAE5" },
};

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n1", type: "order", title: "Prestataire trouvé !", body: "Koné Abdoulaye a accepté votre demande de plomberie. Il arrive à 14h.", time: "Il y a 5 min", read: false },
  { id: "n2", type: "payment", title: "Paiement confirmé", body: "Votre paiement de 14 950 FCFA via Wave CI a été confirmé.", time: "Il y a 1h", read: false },
  { id: "n3", type: "promo", title: "Offre spéciale", body: "Profitez de 10% de réduction sur votre prochain service de ménage. Valable jusqu'au 15/03.", time: "Il y a 3h", read: false },
  { id: "n4", type: "order", title: "Service terminé", body: "Votre mission de ménage avec Aminata Touré est terminée. Pensez à laisser un avis !", time: "06/03/2026", read: true },
  { id: "n5", type: "system", title: "Bienvenue sur AlloService", body: "Votre compte est prêt. Explorez nos services disponibles à Abidjan.", time: "01/03/2026", read: true },
];

export default function Notifications() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 && (
              <Text style={styles.headerSub}>{unreadCount} non lue(s)</Text>
            )}
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllRead}>
              <Text style={styles.markAllText}>Tout lire</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="notifications-off-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        }
        renderItem={({ item }) => {
          const cfg = NOTIF_ICONS[item.type];
          return (
            <TouchableOpacity
              style={[styles.notifCard, !item.read && styles.notifCardUnread]}
              onPress={() => markRead(item.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.notifIcon, { backgroundColor: cfg.bg }]}>
                <Ionicons name={cfg.icon as any} size={22} color={cfg.color} />
              </View>
              <View style={styles.notifContent}>
                <View style={styles.notifTop}>
                  <Text style={[styles.notifTitle, !item.read && styles.notifTitleUnread]}>{item.title}</Text>
                  <Text style={styles.notifTime}>{item.time}</Text>
                </View>
                <Text style={styles.notifBody} numberOfLines={3}>{item.body}</Text>
              </View>
              {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#FFF" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  markAllText: { fontSize: 13, fontWeight: "600", color: "rgba(255,255,255,0.8)" },
  list: { padding: 16, gap: 10 },
  notifCard: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "#FFF", borderRadius: 16, padding: 14, gap: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  notifCardUnread: { backgroundColor: Colors.primary + "08", borderWidth: 1, borderColor: Colors.primary + "20" },
  notifIcon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  notifContent: { flex: 1 },
  notifTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  notifTitle: { fontSize: 14, fontWeight: "600", color: "#374151", flex: 1, marginRight: 8 },
  notifTitleUnread: { fontWeight: "700", color: "#1F2937" },
  notifTime: { fontSize: 11, color: "#9CA3AF", flexShrink: 0 },
  notifBody: { fontSize: 13, color: "#6B7280", lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 4, flexShrink: 0 },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, color: "#9CA3AF" },
});
