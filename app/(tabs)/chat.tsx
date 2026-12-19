import { Ionicons } from "@expo/vector-icons";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import * as Speech from "expo-speech";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { AppScreen, AppText, Eyebrow, Pill, TutorAvatar } from "@/components/wanto-ui";
import { common, palette } from "@/lib/design";
import { CHAT_STORAGE_KEY, loadApiKey, MODEL_STORAGE_KEY, readJson, writeJson } from "@/lib/local-store";
import { DEFAULT_MODEL, askTutor, type TutorTurn } from "@/lib/openrouter";

type ChatItem = TutorTurn & { id: string };
const hello: ChatItem = { id: "hello", role: "assistant", content: "Hai, gue Wanto. Mau latihan kalimat apa hari ini? Ketik aja atau tekan mic buat mulai ngomong." };

export default function ChatScreen() {
  const [items, setItems] = useState<ChatItem[]>([hello]);
  const [draft, setDraft] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [status, setStatus] = useState("");
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);

  useEffect(() => {
    void Promise.all([loadApiKey(), readJson(MODEL_STORAGE_KEY, DEFAULT_MODEL), readJson<ChatItem[]>(CHAT_STORAGE_KEY, [])]).then(([key, savedModel, history]) => {
      setApiKey(key); setModel(savedModel);
      if (history.length) setItems([hello, ...history.slice(-24)]);
    });
  }, []);

  useSpeechRecognitionEvent("start", () => { setListening(true); setStatus("Lagi dengerin… ucapin kalimat bahasa Inggris lu."); });
  useSpeechRecognitionEvent("end", () => setListening(false));
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results?.[0]?.transcript;
    if (transcript) {
      setDraft(transcript);
      if (event.isFinal) setStatus("Transkrip siap. Baca sebentar, lalu kirim kalau udah pas.");
    }
  });
  useSpeechRecognitionEvent("error", (event) => {
    setListening(false);
    setStatus(event.error === "not-allowed" ? "Izin mikrofon belum aktif. Cek izin aplikasi di pengaturan perangkat." : "Suara belum kebaca. Coba lagi atau ketik kalimatnya ya.");
  });

  const send = async (text = draft) => {
    const message = text.trim();
    if (!message || loading) return;
    if (!apiKey) { setStatus("Tambahkan API key OpenRouter dulu lewat tab Pengaturan."); return; }
    const userItem: ChatItem = { id: `${Date.now()}-u`, role: "user", content: message };
    const history = items.filter((item) => item.id !== "hello").map(({ role, content }) => ({ role, content }));
    const nextItems = [...items, userItem];
    setItems(nextItems); setDraft(""); setLoading(true); setStatus("");
    void writeJson(CHAT_STORAGE_KEY, nextItems.filter((item) => item.id !== "hello").slice(-24));
    try {
      const reply = await askTutor(apiKey, model, history, message);
      const assistantItem: ChatItem = { id: `${Date.now()}-a`, role: "assistant", content: reply };
      const complete = [...nextItems, assistantItem];
      setItems(complete);
      await writeJson(CHAT_STORAGE_KEY, complete.filter((item) => item.id !== "hello").slice(-24));
      if (voiceReplies) Speech.speak(reply, { language: "id-ID", rate: 0.92, pitch: 1.03 });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Tutor belum bisa menjawab. Coba lagi.");
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    }
  };

  const toggleListening = async () => {
    if (listening) { ExpoSpeechRecognitionModule.stop(); return; }
    setStatus("");
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { setStatus("Izin mikrofon dan pengenalan suara diperlukan buat fitur ngobrol."); return; }
      ExpoSpeechRecognitionModule.start({ lang: "en-US", interimResults: true, continuous: false, addsPunctuation: true });
    } catch {
      setStatus("Fitur suara belum tersedia di sesi ini. Coba build Android atau ketik kalimatnya dulu.");
    }
  };

  return (
    <AppScreen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}><Eyebrow>RUANG NGOBROL</Eyebrow><AppText style={styles.headerTitle}>Latihan bareng Wanto</AppText></View>
          <Pressable onPress={() => { setVoiceReplies((value) => !value); void Speech.stop(); }} style={styles.soundToggle} accessibilityLabel={voiceReplies ? "Matikan suara tutor" : "Nyalakan suara tutor"}><Ionicons name={voiceReplies ? "volume-high" : "volume-mute"} size={18} color={voiceReplies ? palette.mint : palette.muted} /></Pressable>
        </View>

        <View style={styles.callStrip}>
          <View style={styles.avatarWrap}><TutorAvatar size={49} /></View>
          <View style={{ flex: 1 }}><AppText style={styles.callName}>Wanto <AppText style={styles.verified}>●</AppText></AppText><AppText style={styles.callStatus}>{listening ? "Dengerin suara lu…" : loading ? "Lagi mikir sebentar…" : "Siap ngobrol • santai aja"}</AppText></View>
          <Pill icon="lock-closed" color={apiKey ? palette.mint : palette.gold}>{apiKey ? "TERHUBUNG" : "ATUR KEY"}</Pill>
        </View>

        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={styles.messages} keyboardShouldPersistTaps="handled" onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {items.map((item) => (
            <View key={item.id} style={[styles.messageRow, item.role === "user" ? styles.userRow : styles.tutorRow]}>
              {item.role === "assistant" ? <View style={{ marginTop: 4 }}><TutorAvatar size={31} /></View> : null}
              <View style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.tutorBubble]}>
                <AppText style={[styles.messageText, item.role === "user" && { color: palette.bg }]}>{item.content}</AppText>
                {item.role === "assistant" && item.id !== "hello" ? <Pressable onPress={() => Speech.speak(item.content, { language: "id-ID", rate: 0.92 })} style={styles.listenAgain}><Ionicons name="volume-medium-outline" size={15} color={palette.mint} /><AppText style={styles.listenText}>Dengerin lagi</AppText></Pressable> : null}
              </View>
            </View>
          ))}
          {loading ? <View style={styles.loadingBubble}><ActivityIndicator size="small" color={palette.mint} /><AppText style={common.muted}>Wanto lagi nyusun jawaban…</AppText></View> : null}
          <View style={{ height: 8 }} />
        </ScrollView>

        <View style={styles.bottomArea}>
          {status ? <View style={styles.statusLine}><Ionicons name="information-circle-outline" size={15} color={status.toLowerCase().includes("belum") || status.toLowerCase().includes("gagal") ? palette.gold : palette.muted} /><AppText style={styles.statusText}>{status}</AppText></View> : null}
          {!apiKey ? <View style={styles.keyNudge}><Ionicons name="key-outline" size={15} color={palette.gold} /><AppText style={styles.keyNudgeText}>Masukin API key di tab Pengaturan buat mulai chat AI.</AppText></View> : null}
          <View style={styles.composer}>
            <Pressable onPress={() => void toggleListening()} style={[styles.micButton, listening && styles.micActive]} accessibilityLabel={listening ? "Berhenti mendengarkan" : "Mulai input suara"}><Ionicons name={listening ? "stop" : "mic"} size={19} color={listening ? palette.text : palette.mint} /></Pressable>
            <TextInput value={draft} onChangeText={setDraft} placeholder={listening ? "Lagi dengerin…" : "Tulis kalimat bahasa Inggris…"} placeholderTextColor={palette.subtle} multiline maxLength={1200} style={styles.input} accessibilityLabel="Pesan untuk tutor" onSubmitEditing={() => void send()} />
            <Pressable onPress={() => void send()} disabled={!draft.trim() || loading} style={({ pressed }) => [styles.sendButton, (!draft.trim() || loading) && { opacity: 0.45 }, pressed && { opacity: 0.8 }]} accessibilityLabel="Kirim pesan"><Ionicons name="arrow-up" size={20} color={palette.bg} /></Pressable>
          </View>
          <View style={styles.footer}><Ionicons name="shield-checkmark-outline" size={12} color={palette.subtle} /><AppText style={styles.footerText}>Key & obrolan disimpan di perangkat, request AI langsung ke OpenRouter.</AppText></View>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 20, fontWeight: "800", marginTop: 3 },
  soundToggle: { width: 42, height: 42, borderRadius: 15, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panel, alignItems: "center", justifyContent: "center" },
  callStrip: { marginHorizontal: 16, borderRadius: 18, borderWidth: 1, borderColor: "#2D3E43", backgroundColor: "#111B22", paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 10 },
  avatarWrap: { padding: 2, borderRadius: 30, backgroundColor: "#1A4540" },
  callName: { fontSize: 14, fontWeight: "800" },
  verified: { color: palette.mint, fontSize: 9 },
  callStatus: { color: palette.muted, fontSize: 11, marginTop: 2 },
  messages: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 18, gap: 15 },
  messageRow: { flexDirection: "row", gap: 8, maxWidth: "92%" },
  userRow: { alignSelf: "flex-end", justifyContent: "flex-end" },
  tutorRow: { alignSelf: "flex-start" },
  bubble: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10, borderRadius: 19, maxWidth: "100%" },
  userBubble: { backgroundColor: palette.mint, borderBottomRightRadius: 6 },
  tutorBubble: { backgroundColor: palette.panel, borderWidth: 1, borderColor: palette.border, borderBottomLeftRadius: 6 },
  messageText: { fontSize: 14, lineHeight: 21 },
  listenAgain: { flexDirection: "row", gap: 5, alignItems: "center", paddingTop: 8, alignSelf: "flex-start" },
  listenText: { color: palette.mint, fontSize: 11, fontWeight: "700" },
  loadingBubble: { alignSelf: "flex-start", flexDirection: "row", gap: 9, alignItems: "center", paddingHorizontal: 15, paddingVertical: 12, borderRadius: 18, backgroundColor: palette.panel },
  bottomArea: { paddingTop: 8, paddingHorizontal: 14, paddingBottom: 9, borderTopWidth: 1, borderTopColor: "#1C2533", backgroundColor: palette.bg },
  statusLine: { flexDirection: "row", alignItems: "flex-start", gap: 6, paddingHorizontal: 4, paddingBottom: 8 },
  statusText: { color: palette.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  keyNudge: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 3, paddingBottom: 8 },
  keyNudgeText: { color: palette.gold, fontSize: 11, flex: 1 },
  composer: { minHeight: 57, flexDirection: "row", alignItems: "flex-end", gap: 8, borderRadius: 20, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panel, padding: 6 },
  micButton: { width: 43, height: 43, borderRadius: 15, backgroundColor: palette.panelRaised, alignItems: "center", justifyContent: "center" },
  micActive: { backgroundColor: "#9E3F52" },
  input: { color: palette.text, flex: 1, maxHeight: 110, minHeight: 42, paddingHorizontal: 3, paddingTop: 11, paddingBottom: 8, fontSize: 14, lineHeight: 19 },
  sendButton: { width: 43, height: 43, borderRadius: 15, backgroundColor: palette.mint, alignItems: "center", justifyContent: "center" },
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5, paddingTop: 7 },
  footerText: { color: palette.subtle, fontSize: 9, textAlign: "center" },
});
