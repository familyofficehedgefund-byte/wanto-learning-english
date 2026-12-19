import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import * as Speech from "expo-speech";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { AppScreen, AppText, Eyebrow, Pill, TutorAvatar } from "@/components/wanto-ui";
import { common, palette } from "@/lib/design";
import { CHAT_STORAGE_KEY, loadApiKey, MODEL_STORAGE_KEY, readJson, writeJson } from "@/lib/local-store";
import { DEFAULT_MODEL, askTutor, type TutorTurn } from "@/lib/openrouter";
import { cleanForSpeech, selectIndonesianVoice } from "@/lib/speech-voice";

type ChatItem = TutorTurn & { id: string };
const hello: ChatItem = { id: "hello", role: "assistant", content: "Hai, gue Wanto. Mau latihan kalimat apa hari ini? Ketik aja atau tekan mic buat mulai ngomong." };
const WAVE_HEIGHTS = [10, 18, 26, 15, 32, 20, 38, 23, 13, 30, 18, 35, 16, 27, 12, 22, 9];

export default function ChatScreen() {
  const router = useRouter();
  const [items, setItems] = useState<ChatItem[]>([hello]);
  const [draft, setDraft] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [voiceOnly, setVoiceOnly] = useState(true);
  const [callActive, setCallActive] = useState(false);
  const [status, setStatus] = useState("");
  const [voiceId, setVoiceId] = useState<string | undefined>();
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const voiceOnlyRef = useRef(true);
  const callActiveRef = useRef(false);
  const voiceSentRef = useRef(false);
  const loadingRef = useRef(false);
  const voiceHistoryRef = useRef<TutorTurn[]>([]);
  const voiceSessionRef = useRef(0);
  const sendRef = useRef<(text?: string, fromVoice?: boolean) => Promise<void>>(async () => undefined);

  useEffect(() => {
    void Promise.all([loadApiKey(), readJson(MODEL_STORAGE_KEY, DEFAULT_MODEL), readJson<ChatItem[]>(CHAT_STORAGE_KEY, [])]).then(([key, savedModel, history]) => {
      setApiKey(key);
      setModel(savedModel);
      if (history.length) setItems([hello, ...history.slice(-24)]);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    void Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (mounted) setVoiceId(selectIndonesianVoice(voices));
      })
      .catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  const startRecognition = useCallback(() => {
    if (voiceOnlyRef.current && !callActiveRef.current) return;
    voiceSentRef.current = false;
    try {
      ExpoSpeechRecognitionModule.start({ lang: "en-US", interimResults: true, continuous: false, addsPunctuation: true });
    } catch {
      setStatus("Fitur suara belum tersedia. Coba gunakan build Android atau mode teks.");
      callActiveRef.current = false;
      setCallActive(false);
      voiceSessionRef.current += 1;
      voiceHistoryRef.current = [];
      setVoiceOnly(false);
      voiceOnlyRef.current = false;
    }
  }, []);

  const endVoiceCall = useCallback(() => {
    callActiveRef.current = false;
    voiceSessionRef.current += 1;
    setCallActive(false);
    setListening(false);
    setSpeaking(false);
    voiceHistoryRef.current = [];
    voiceSentRef.current = false;
    ExpoSpeechRecognitionModule.stop();
    void Speech.stop();
  }, []);

  const speakReply = useCallback((text: string, listenAgain: boolean) => {
    const spokenText = cleanForSpeech(text);
    if (!spokenText) {
      setSpeaking(false);
      if (listenAgain && callActiveRef.current) setTimeout(startRecognition, 350);
      return;
    }
    setSpeaking(true);
    Speech.speak(spokenText, {
      language: "id-ID",
      voice: voiceId,
      rate: 0.9,
      pitch: 0.88,
      onDone: () => {
        setSpeaking(false);
        if (listenAgain && callActiveRef.current) setTimeout(startRecognition, 350);
      },
      onStopped: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        if (listenAgain && callActiveRef.current) setTimeout(startRecognition, 350);
      },
    });
  }, [startRecognition, voiceId]);

  const send = useCallback(async (text = draft, fromVoice = false) => {
    const message = text.trim();
    if (!message || loadingRef.current) return;
    if (!apiKey) {
      setStatus("Tambahkan API key OpenRouter dulu lewat tab Pengaturan.");
      if (fromVoice) {
        endVoiceCall();
        setVoiceOnly(false);
        voiceOnlyRef.current = false;
      }
      return;
    }

    const history: TutorTurn[] = fromVoice
      ? voiceHistoryRef.current
      : items.filter((item) => item.id !== "hello").map(({ role, content }): TutorTurn => ({ role, content }));
    const voiceSession = voiceSessionRef.current;
    const userItem: ChatItem = { id: `${Date.now()}-u`, role: "user", content: message };
    const nextItems = [...items, userItem];
    if (!fromVoice) {
      setItems(nextItems);
      setDraft("");
      void writeJson(CHAT_STORAGE_KEY, nextItems.filter((item) => item.id !== "hello").slice(-24)).catch(() => undefined);
    }
    loadingRef.current = true;
    setLoading(true);
    setStatus("");

    try {
      const reply = await askTutor(apiKey, model, history, message, fromVoice);
      if (fromVoice) {
        if (callActiveRef.current && voiceSessionRef.current === voiceSession) {
          voiceHistoryRef.current = [...history, { role: "user" as const, content: message }, { role: "assistant" as const, content: reply }].slice(-12);
          speakReply(reply, true);
        }
      } else {
        const assistantItem: ChatItem = { id: `${Date.now()}-a`, role: "assistant", content: reply };
        const complete = [...nextItems, assistantItem];
        setItems(complete);
        void writeJson(CHAT_STORAGE_KEY, complete.filter((item) => item.id !== "hello").slice(-24)).catch(() => undefined);
        if (voiceReplies) speakReply(reply, false);
      }
    } catch (error) {
      const currentVoiceCall = fromVoice && callActiveRef.current && voiceSessionRef.current === voiceSession;
      if (!fromVoice || currentVoiceCall) setStatus(error instanceof Error ? error.message : "Tutor belum bisa menjawab. Coba lagi.");
      if (currentVoiceCall) {
        endVoiceCall();
        setVoiceOnly(false);
        voiceOnlyRef.current = false;
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
      if (!voiceOnlyRef.current) setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    }
  }, [apiKey, draft, endVoiceCall, items, model, speakReply, voiceReplies]);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  useSpeechRecognitionEvent("start", () => {
    setListening(true);
    voiceSentRef.current = false;
  });
  useSpeechRecognitionEvent("end", () => setListening(false));
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results?.[0]?.transcript?.trim();
    if (!transcript) return;
    if (voiceOnlyRef.current && callActiveRef.current && event.isFinal) {
      if (voiceSentRef.current) return;
      voiceSentRef.current = true;
      void sendRef.current(transcript, true);
      return;
    }
    setDraft(transcript);
    if (event.isFinal) setStatus("Transkrip siap. Baca sebentar, lalu kirim kalau udah pas.");
  });
  useSpeechRecognitionEvent("error", (event) => {
    setListening(false);
    if (voiceOnlyRef.current) {
      callActiveRef.current = false;
      voiceSessionRef.current += 1;
      setCallActive(false);
      voiceHistoryRef.current = [];
      voiceSentRef.current = false;
      setVoiceOnly(false);
      voiceOnlyRef.current = false;
    }
    setStatus(event.error === "not-allowed" ? "Izin mikrofon belum aktif. Cek izin aplikasi di pengaturan perangkat." : "Suara belum kebaca. Coba lagi atau ketik kalimatnya ya.");
  });

  const startVoiceCall = async () => {
    if (!apiKey) {
      router.push("/(tabs)/settings");
      return;
    }
    setVoiceOnly(true);
    voiceOnlyRef.current = true;
    voiceSessionRef.current += 1;
    voiceHistoryRef.current = [];
    voiceSentRef.current = false;
    setDraft("");
    setStatus("");
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setStatus("Izin mikrofon dan pengenalan suara diperlukan buat fitur ngobrol.");
        setVoiceOnly(false);
        voiceOnlyRef.current = false;
        return;
      }
      callActiveRef.current = true;
      setCallActive(true);
      startRecognition();
    } catch {
      setStatus("Fitur suara belum tersedia di sesi ini. Coba build Android atau mode teks.");
      setVoiceOnly(false);
      voiceOnlyRef.current = false;
    }
  };

  const switchToText = () => {
    if (callActiveRef.current) endVoiceCall();
    voiceSessionRef.current += 1;
    voiceHistoryRef.current = [];
    voiceOnlyRef.current = false;
    setVoiceOnly(false);
    setStatus("");
  };

  const switchToVoice = () => {
    if (listening) ExpoSpeechRecognitionModule.stop();
    void Speech.stop();
    voiceSessionRef.current += 1;
    voiceHistoryRef.current = [];
    voiceOnlyRef.current = true;
    setVoiceOnly(true);
    setStatus("");
  };

  return (
    <AppScreen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}>
        {voiceOnly ? (
          <View style={styles.voiceScreen}>
            <View style={styles.voiceTop}>
              <Pressable onPress={() => router.push("/(tabs)/settings")} style={styles.voiceIconButton} accessibilityLabel="Pengaturan API key">
                <Ionicons name={apiKey ? "key-outline" : "key"} size={19} color={apiKey ? palette.mint : palette.gold} />
              </Pressable>
              <View style={styles.voiceTopRight}>
                <Pressable onPress={switchToText} style={styles.voiceIconButton} accessibilityLabel="Beralih ke mode teks">
                  <Ionicons name="chatbubble-ellipses-outline" size={19} color={palette.muted} />
                </Pressable>
              </View>
            </View>

            <View style={styles.voiceStage}>
              <View style={[styles.orbitOuter, (listening || speaking) && styles.orbitActive, loading && styles.orbitThinking]}>
                <View style={styles.orbitInner}>
                  <TutorAvatar size={154} />
                </View>
              </View>
              <View style={styles.waveVisual} accessibilityLabel={listening ? "Mikrofon aktif" : speaking ? "Tutor sedang berbicara" : loading ? "Tutor sedang berpikir" : "Siap memulai percakapan suara"}>
                {WAVE_HEIGHTS.map((height, index) => (
                  <View key={index} style={[styles.waveBar, { height: listening || speaking ? height : Math.max(6, Math.round(height * 0.38)), opacity: listening || speaking ? 1 : 0.42 }]} />
                ))}
              </View>
              {loading ? <ActivityIndicator size="small" color={palette.mint} style={{ marginTop: 4 }} /> : <View style={{ height: 20 }} />}
            </View>

            <View style={styles.voiceControls}>
              <Pressable
                onPress={() => callActive ? endVoiceCall() : void startVoiceCall()}
                style={[styles.callButton, callActive ? styles.callButtonActive : undefined]}
                accessibilityLabel={callActive ? "Akhiri panggilan suara" : "Mulai panggilan suara"}
              >
                <Ionicons name={callActive ? "call" : "mic"} size={28} color={callActive ? "#FFFFFF" : palette.bg} />
              </Pressable>
              <Pressable onPress={() => router.push("/(tabs)/settings")} style={styles.voiceSettingsButton} accessibilityLabel="Buka pengaturan">
                <Ionicons name="settings-outline" size={20} color={palette.muted} />
              </Pressable>
              <View style={styles.voicePrivacy} accessibilityLabel="Transkrip panggilan tidak disimpan">
                <Ionicons name="shield-checkmark-outline" size={16} color={palette.subtle} />
              </View>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <View style={{ flex: 1 }}><Eyebrow>RUANG NGOBROL</Eyebrow><AppText style={styles.headerTitle}>Latihan bareng Wanto</AppText></View>
              <Pressable onPress={switchToVoice} style={styles.soundToggle} accessibilityLabel="Beralih ke panggilan suara tanpa transkrip"><Ionicons name="call-outline" size={18} color={palette.mint} /></Pressable>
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
                    {item.role === "assistant" && item.id !== "hello" ? <Pressable onPress={() => Speech.speak(cleanForSpeech(item.content), { language: "id-ID", voice: voiceId, rate: 0.9, pitch: 0.88 })} style={styles.listenAgain}><Ionicons name="volume-medium-outline" size={15} color={palette.mint} /><AppText style={styles.listenText}>Dengerin lagi</AppText></Pressable> : null}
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
                <Pressable onPress={() => {
                  if (listening) { ExpoSpeechRecognitionModule.stop(); return; }
                  void ExpoSpeechRecognitionModule.requestPermissionsAsync().then((permission) => {
                    if (permission.granted) {
                      voiceOnlyRef.current = false;
                      startRecognition();
                    } else setStatus("Izin mikrofon dan pengenalan suara diperlukan buat fitur ngobrol.");
                  }).catch(() => setStatus("Fitur suara belum tersedia di sesi ini. Coba build Android atau ketik kalimatnya dulu."));
                }} style={[styles.micButton, listening && styles.micActive]} accessibilityLabel={listening ? "Berhenti mendengarkan" : "Mulai input suara"}><Ionicons name={listening ? "stop" : "mic"} size={19} color={listening ? palette.text : palette.mint} /></Pressable>
                <TextInput value={draft} onChangeText={setDraft} placeholder={listening ? "Lagi dengerin…" : "Tulis kalimat bahasa Inggris…"} placeholderTextColor={palette.subtle} multiline maxLength={1200} style={styles.input} accessibilityLabel="Pesan untuk tutor" onSubmitEditing={() => void send()} />
                <Pressable onPress={() => void send()} disabled={!draft.trim() || loading} style={({ pressed }) => [styles.sendButton, (!draft.trim() || loading) && { opacity: 0.45 }, pressed && { opacity: 0.8 }]} accessibilityLabel="Kirim pesan"><Ionicons name="arrow-up" size={20} color={palette.bg} /></Pressable>
              </View>
              <View style={styles.footer}><Ionicons name="shield-checkmark-outline" size={12} color={palette.subtle} /><AppText style={styles.footerText}>Key & obrolan disimpan di perangkat, request AI langsung ke OpenRouter.</AppText></View>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  voiceScreen: { flex: 1, paddingHorizontal: 22, paddingTop: 10, paddingBottom: 12, justifyContent: "space-between", backgroundColor: palette.bg },
  voiceTop: { minHeight: 46, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  voiceTopRight: { flexDirection: "row", gap: 10 },
  voiceIconButton: { width: 42, height: 42, borderRadius: 15, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panel, alignItems: "center", justifyContent: "center" },
  voiceStage: { flex: 1, alignItems: "center", justifyContent: "center", gap: 18 },
  orbitOuter: { width: 244, height: 244, borderRadius: 122, borderWidth: 1, borderColor: "#29413F", backgroundColor: "#0F191C", alignItems: "center", justifyContent: "center" },
  orbitActive: { borderColor: palette.mint, backgroundColor: "#102321", shadowColor: palette.mint, shadowOpacity: 0.28, shadowRadius: 28, elevation: 8 },
  orbitThinking: { borderColor: palette.violet, backgroundColor: "#171626" },
  orbitInner: { width: 196, height: 196, borderRadius: 98, borderWidth: 2, borderColor: "#326760", backgroundColor: palette.panel, alignItems: "center", justifyContent: "center" },
  waveVisual: { height: 46, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  waveBar: { width: 4, borderRadius: 4, backgroundColor: palette.mint },
  voiceControls: { minHeight: 92, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 22 },
  callButton: { width: 76, height: 76, borderRadius: 38, backgroundColor: palette.mint, alignItems: "center", justifyContent: "center", shadowColor: palette.mint, shadowOpacity: 0.23, shadowRadius: 16, elevation: 5 },
  callButtonActive: { backgroundColor: palette.rose, transform: [{ rotate: "135deg" }] },
  voiceSettingsButton: { position: "absolute", right: 2, width: 46, height: 46, borderRadius: 23, backgroundColor: palette.panel, borderWidth: 1, borderColor: palette.border, alignItems: "center", justifyContent: "center" },
  voicePrivacy: { position: "absolute", left: 12, width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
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
