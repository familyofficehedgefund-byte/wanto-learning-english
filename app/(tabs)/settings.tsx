import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { AppScreen, AppText, Eyebrow, Pill } from "@/components/wanto-ui";
import { common, palette } from "@/lib/design";
import { DEFAULT_MODEL, askTutor } from "@/lib/openrouter";
import { loadApiKey, MODEL_STORAGE_KEY, readJson, removeApiKey, saveApiKey, writeJson } from "@/lib/local-store";

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeGood, setNoticeGood] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    void Promise.all([loadApiKey(), readJson(MODEL_STORAGE_KEY, DEFAULT_MODEL)]).then(([key, savedModel]) => {
      setApiKey(key);
      setSaved(Boolean(key));
      setModel(savedModel);
    });
  }, []);

  const handleSave = async () => {
    const key = apiKey.trim();
    if (!key) {
      setNotice("Tempel API key OpenRouter dulu."); setNoticeGood(false); return;
    }
    try {
      await saveApiKey(key);
      await writeJson(MODEL_STORAGE_KEY, model.trim() || DEFAULT_MODEL);
      setApiKey(key);
      setSaved(true);
      setNotice("Tersimpan aman di perangkat ini."); setNoticeGood(true);
    } catch {
      setNotice("Penyimpanan lokal gagal. Coba lagi di perangkat lu."); setNoticeGood(false);
    }
  };

  const handleTest = async () => {
    setTesting(true); setNotice("");
    try {
      const response = await askTutor(apiKey, model, [], "Reply with a short friendly greeting in Indonesian.");
      setNotice(`Koneksi beres. Tutor menjawab: “${response.slice(0, 120)}”`); setNoticeGood(true);
      if (apiKey.trim()) { await saveApiKey(apiKey.trim()); setSaved(true); }
      await writeJson(MODEL_STORAGE_KEY, model.trim() || DEFAULT_MODEL);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Tes koneksi belum berhasil."); setNoticeGood(false);
    } finally {
      setTesting(false);
    }
  };

  const handleDelete = async () => {
    await removeApiKey();
    setApiKey(""); setSaved(false); setConfirmDelete(false);
    setNotice("API key sudah dihapus dari perangkat."); setNoticeGood(true);
  };

  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Eyebrow>PENGATURAN</Eyebrow>
        <AppText style={common.heading}>Koneksi AI{`\n`}punya lu.</AppText>
        <AppText style={common.muted}>Sambungkan OpenRouter supaya Wanto bisa ngobrol dan bantu koreksi kalimat.</AppText>

        <View style={common.card}>
          <View style={styles.cardHeader}><View style={styles.iconBox}><Ionicons name="key" size={19} color={palette.mint} /></View><View style={{ flex: 1 }}><AppText style={styles.cardTitle}>OpenRouter API key</AppText><AppText style={common.muted}>Disimpan lokal di perangkat lu</AppText></View><Pill color={saved ? palette.mint : palette.gold}>{saved ? "AKTIF" : "BELUM ADA"}</Pill></View>
          <View style={styles.inputWrap}>
            <TextInput value={apiKey} onChangeText={(value) => { setApiKey(value); setSaved(false); setNotice(""); }} placeholder="sk-or-…" placeholderTextColor={palette.subtle} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} style={styles.keyInput} accessibilityLabel="OpenRouter API key" />
            <Pressable onPress={() => setVisible((value) => !value)} hitSlop={10} accessibilityLabel={visible ? "Sembunyikan key" : "Tampilkan key"}><Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={19} color={palette.muted} /></Pressable>
          </View>
          <View style={styles.privacyNote}><Ionicons name="lock-closed" size={14} color={palette.mint} /><AppText style={styles.privacyText}>Key tidak dikirim ke server Wanto. Chat dikirim langsung dari aplikasi ke OpenRouter.</AppText></View>
          <Pressable onPress={handleSave} style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.82 }]}><Ionicons name="save-outline" size={17} color={palette.bg} /><AppText style={styles.primaryText}>Simpan di perangkat</AppText></Pressable>
          <Pressable onPress={handleTest} disabled={testing || !apiKey.trim()} style={({ pressed }) => [styles.secondaryButton, (testing || !apiKey.trim()) && { opacity: 0.55 }, pressed && { opacity: 0.8 }]}>
            {testing ? <ActivityIndicator size="small" color={palette.mint} /> : <Ionicons name="pulse-outline" size={18} color={palette.mint} />}
            <AppText style={styles.secondaryText}>{testing ? "Ngetes koneksi…" : "Tes koneksi OpenRouter"}</AppText>
          </Pressable>
          {saved ? <Pressable onPress={() => setConfirmDelete(true)} style={styles.removeButton}><Ionicons name="trash-outline" size={15} color={palette.rose} /><AppText style={styles.removeText}>Hapus API key dari perangkat</AppText></Pressable> : null}
          {notice ? <View style={[styles.notice, noticeGood ? styles.noticeGood : styles.noticeBad]}><Ionicons name={noticeGood ? "checkmark-circle" : "alert-circle"} size={17} color={noticeGood ? palette.mint : palette.rose} /><AppText style={styles.noticeText}>{notice}</AppText></View> : null}
        </View>

        <View style={common.card}>
          <View style={styles.cardHeader}><View style={[styles.iconBox, { backgroundColor: "#25213A" }]}><Ionicons name="hardware-chip-outline" size={19} color={palette.violet} /></View><View style={{ flex: 1 }}><AppText style={styles.cardTitle}>Model tutor</AppText><AppText style={common.muted}>Boleh isi model ID OpenRouter</AppText></View></View>
          <TextInput value={model} onChangeText={setModel} onBlur={() => void writeJson(MODEL_STORAGE_KEY, model.trim() || DEFAULT_MODEL)} placeholder={DEFAULT_MODEL} placeholderTextColor={palette.subtle} autoCapitalize="none" autoCorrect={false} style={styles.modelInput} accessibilityLabel="Model OpenRouter" />
          <View style={styles.freeNote}><Ionicons name="sparkles" size={14} color={palette.violet} /><AppText style={styles.freeText}>Default pakai openrouter/free. Ketersediaan gratis tergantung model dan batas OpenRouter.</AppText></View>
        </View>

        <View style={styles.footer}><Ionicons name="shield-checkmark-outline" size={16} color={palette.muted} /><AppText style={styles.footerText}>Riwayat chat dan progress latihan juga hanya disimpan lokal.</AppText></View>
      </ScrollView>

      <Modal visible={confirmDelete} transparent animationType="fade" onRequestClose={() => setConfirmDelete(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}><AppText style={styles.modalTitle}>Hapus API key?</AppText><AppText style={common.muted}>Wanto tidak bisa menghubungi OpenRouter sampai key dimasukkan lagi.</AppText><View style={styles.modalActions}><Pressable onPress={() => setConfirmDelete(false)} style={styles.cancelButton}><AppText style={{ fontWeight: "700" }}>Batal</AppText></Pressable><Pressable onPress={() => void handleDelete()} style={styles.deleteButton}><AppText style={{ color: "#fff", fontWeight: "800" }}>Hapus key</AppText></Pressable></View></View></View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36, gap: 15 },
  cardHeader: { flexDirection: "row", gap: 11, alignItems: "center", marginBottom: 17 },
  iconBox: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#142A29", alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 15, fontWeight: "800", marginBottom: 2 },
  inputWrap: { minHeight: 52, borderRadius: 15, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panelSoft, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  keyInput: { color: palette.text, fontSize: 14, flex: 1, paddingVertical: 13 },
  privacyNote: { flexDirection: "row", alignItems: "flex-start", gap: 7, marginVertical: 12 },
  privacyText: { color: palette.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  primaryButton: { minHeight: 49, backgroundColor: palette.mint, borderRadius: 15, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primaryText: { color: palette.bg, fontWeight: "900", fontSize: 14 },
  secondaryButton: { minHeight: 47, backgroundColor: palette.panelRaised, borderRadius: 15, borderWidth: 1, borderColor: palette.border, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 9 },
  secondaryText: { color: palette.text, fontSize: 13, fontWeight: "800" },
  removeButton: { alignSelf: "center", flexDirection: "row", gap: 6, alignItems: "center", paddingVertical: 13 },
  removeText: { color: palette.rose, fontSize: 12, fontWeight: "700" },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 11, borderRadius: 13, marginTop: 7 },
  noticeGood: { backgroundColor: "#11251F" },
  noticeBad: { backgroundColor: "#2A1B20" },
  noticeText: { color: palette.text, fontSize: 12, lineHeight: 17, flex: 1 },
  modelInput: { minHeight: 49, borderRadius: 14, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panelSoft, color: palette.text, paddingHorizontal: 13, fontSize: 14 },
  freeNote: { flexDirection: "row", gap: 7, alignItems: "flex-start", marginTop: 12 },
  freeText: { flex: 1, color: palette.muted, fontSize: 11, lineHeight: 16 },
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "flex-start", gap: 7, paddingHorizontal: 8 },
  footerText: { color: palette.muted, fontSize: 11, lineHeight: 16, flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: "#000A", padding: 24, alignItems: "center", justifyContent: "center" },
  modalCard: { width: "100%", maxWidth: 400, borderRadius: 22, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panel, padding: 21, gap: 11 },
  modalTitle: { fontSize: 19, fontWeight: "900" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 9 },
  cancelButton: { minHeight: 42, justifyContent: "center", paddingHorizontal: 15, borderRadius: 12, backgroundColor: palette.panelRaised },
  deleteButton: { minHeight: 42, justifyContent: "center", paddingHorizontal: 15, borderRadius: 12, backgroundColor: "#9E3F52" },
});
