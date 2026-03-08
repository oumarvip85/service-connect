import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Platform,
  TextInput, KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthWall } from "./index";
import Colors from "@/constants/colors";

interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  time: string;
}

interface Conversation {
  id: string;
  name: string;
  orderId: string;
  service: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: Message[];
}

const CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    name: "Koné Abdoulaye",
    orderId: "o1",
    service: "Plomberie",
    lastMessage: "Je suis en route, j'arrive dans 15 min",
    time: "14:32",
    unread: 1,
    messages: [
      { id: "m1", text: "Bonjour, j'ai une fuite sous l'évier", fromMe: true, time: "13:00" },
      { id: "m2", text: "Bonjour ! Je vois votre demande. À quelle heure je peux passer ?", fromMe: false, time: "13:05" },
      { id: "m3", text: "Vous pouvez venir à 14h ?", fromMe: true, time: "13:07" },
      { id: "m4", text: "Parfait, je serai là à 14h. Je suis en route, j'arrive dans 15 min", fromMe: false, time: "14:32" },
    ],
  },
  {
    id: "c2",
    name: "Aminata Touré",
    orderId: "o2",
    service: "Ménage",
    lastMessage: "Merci pour la commande ! Bonne journée",
    time: "Hier",
    unread: 0,
    messages: [
      { id: "m5", text: "Bonjour, le ménage est terminé. Tout a été fait proprement", fromMe: false, time: "12:00" },
      { id: "m6", text: "Très bien, merci beaucoup !", fromMe: true, time: "12:30" },
      { id: "m7", text: "Merci pour la commande ! Bonne journée", fromMe: false, time: "12:31" },
    ],
  },
];

export default function Messages() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!user) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
          <Text style={styles.headerTitle}>Messages</Text>
        </LinearGradient>
        <AuthWall message="Connectez-vous pour échanger avec vos prestataires." />
      </View>
    );
  }

  if (activeConv) {
    const msgs = [...activeConv.messages, ...localMessages];
    const sendMsg = () => {
      if (!input.trim()) return;
      const newMsg: Message = {
        id: Date.now().toString(),
        text: input.trim(),
        fromMe: true,
        time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      };
      setLocalMessages((prev) => [...prev, newMsg]);
      setInput("");
    };

    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.chatHeader, { paddingTop: topPad + 8 }]}>
          <TouchableOpacity onPress={() => { setActiveConv(null); setLocalMessages([]); }}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.chatHeaderInfo}>
            <View style={styles.chatAvatar}>
              <Text style={styles.chatAvatarText}>{activeConv.name.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.chatName}>{activeConv.name}</Text>
              <Text style={styles.chatService}>{activeConv.service}</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Ionicons name="call" size={22} color="#FFF" />
          </TouchableOpacity>
        </LinearGradient>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <FlatList
            data={msgs}
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ padding: 16, gap: 8 }}
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.fromMe ? styles.bubbleMe : styles.bubbleThem]}>
                <Text style={[styles.bubbleText, item.fromMe && styles.bubbleTextMe]}>{item.text}</Text>
                <Text style={[styles.bubbleTime, item.fromMe && styles.bubbleTimeMe]}>{item.time}</Text>
              </View>
            )}
          />

          <View style={[styles.inputBar, { paddingBottom: bottomPad + 8 }]}>
            <TextInput
              style={styles.inputField}
              placeholder="Votre message..."
              placeholderTextColor="#9CA3AF"
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
              onPress={sendMsg}
              disabled={!input.trim()}
            >
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.navy, Colors.navyLight]} style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSub}>{CONVERSATIONS.filter((c) => c.unread > 0).length} non lu(s)</Text>
      </LinearGradient>

      <FlatList
        data={CONVERSATIONS}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="chatbubbles-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>Aucun message</Text>
            <Text style={styles.emptySubText}>Passez une commande pour contacter un prestataire</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.convCard}
            activeOpacity={0.7}
            onPress={() => setActiveConv(item)}
          >
            <View style={styles.convAvatar}>
              <Text style={styles.convAvatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={styles.convInfo}>
              <View style={styles.convTop}>
                <Text style={styles.convName}>{item.name}</Text>
                <Text style={styles.convTime}>{item.time}</Text>
              </View>
              <Text style={styles.convService}>{item.service}</Text>
              <View style={styles.convBottom}>
                <Text style={styles.convLast} numberOfLines={1}>{item.lastMessage}</Text>
                {item.unread > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#FFF" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 },
  chatHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, gap: 12 },
  chatHeaderInfo: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  chatAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  chatAvatarText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  chatName: { fontSize: 15, fontWeight: "700", color: "#FFF" },
  chatService: { fontSize: 11, color: "rgba(255,255,255,0.7)" },
  list: { padding: 16, gap: 2 },
  convCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFF", borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  convAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.primary + "20", alignItems: "center", justifyContent: "center", marginRight: 12 },
  convAvatarText: { fontSize: 18, fontWeight: "700", color: Colors.primary },
  convInfo: { flex: 1 },
  convTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  convName: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  convTime: { fontSize: 11, color: "#9CA3AF" },
  convService: { fontSize: 12, color: Colors.primary, fontWeight: "500", marginTop: 1 },
  convBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  convLast: { flex: 1, fontSize: 13, color: "#6B7280" },
  unreadBadge: { width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center", marginLeft: 8 },
  unreadText: { fontSize: 11, fontWeight: "700", color: "#FFF" },
  bubble: { maxWidth: "75%", padding: 12, borderRadius: 16 },
  bubbleMe: { backgroundColor: Colors.primary, alignSelf: "flex-end", borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: "#FFF", alignSelf: "flex-start", borderBottomLeftRadius: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2, elevation: 1 },
  bubbleText: { fontSize: 14, color: "#1F2937" },
  bubbleTextMe: { color: "#FFF" },
  bubbleTime: { fontSize: 10, color: "#9CA3AF", marginTop: 4, alignSelf: "flex-end" },
  bubbleTimeMe: { color: "rgba(255,255,255,0.7)" },
  inputBar: { flexDirection: "row", alignItems: "flex-end", gap: 10, paddingHorizontal: 16, paddingTop: 12, backgroundColor: "#FFF", borderTopWidth: 1, borderTopColor: "#F3F4F6" },
  inputField: { flex: 1, backgroundColor: "#F9FAFB", borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: "#1F2937", maxHeight: 100, borderWidth: 1, borderColor: "#E5E7EB" },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  sendBtnDisabled: { backgroundColor: "#D1D5DB" },
  emptyWrap: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, color: "#9CA3AF", fontWeight: "600" },
  emptySubText: { fontSize: 13, color: "#9CA3AF", textAlign: "center", paddingHorizontal: 40 },
});
