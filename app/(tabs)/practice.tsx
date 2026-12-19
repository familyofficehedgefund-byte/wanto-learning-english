import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { AppScreen, AppText, Eyebrow, Pill, TutorAvatar } from "@/components/wanto-ui";
import { common, palette } from "@/lib/design";
import { readJson, STREAK_STORAGE_KEY, writeJson } from "@/lib/local-store";
import { getDailyLesson } from "@shared/lessons";
import { trpc } from "@/lib/trpc";

type Streak = { count: number; lastDay: string };
const today = () => new Date().toISOString().slice(0, 10);

export default function PracticeScreen() {
  const dailyQuery = trpc.lesson.daily.useQuery(undefined, { retry: 0, staleTime: 60_000 });
  const lesson = dailyQuery.data ?? getDailyLesson();
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [streak, setStreak] = useState<Streak>({ count: 0, lastDay: "" });
  const [doneToday, setDoneToday] = useState(false);

  useEffect(() => {
    void readJson<Streak>(STREAK_STORAGE_KEY, { count: 0, lastDay: "" }).then((value) => {
      setStreak(value);
      setDoneToday(value.lastDay === today());
    });
  }, []);

  const checkAnswer = async () => {
    const normalized = answer.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
    const matched = lesson.targetWords.every((word) => normalized.includes(word));
    setIsCorrect(matched);
    setChecked(true);
    if (!doneToday) {
      const nextCount = streak.lastDay && new Date(`${today()}T00:00:00`).getTime() - new Date(`${streak.lastDay}T00:00:00`).getTime() === 86_400_000
        ? streak.count + 1
        : streak.lastDay === today() ? streak.count : 1;
      const next = { count: nextCount, lastDay: today() };
      setStreak(next);
      setDoneToday(true);
      await writeJson(STREAK_STORAGE_KEY, next);
    }
  };

  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.header}><Eyebrow>LATIHAN HARIAN</Eyebrow><View style={styles.streak}><Ionicons name="flame" color={palette.gold} size={16} /><AppText style={{ fontWeight: "800" }}>{streak.count} hari</AppText></View></View>
        <AppText style={common.heading}>Misi kecil,{`\n`}progress besar.</AppText>
        <AppText style={common.muted}>Satu tantangan singkat buat bikin bahasa Inggris lu makin natural.</AppText>

        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: doneToday ? "100%" : "20%" }]} /></View>
        <View style={common.card}>
          <View style={styles.cardTop}><Pill icon="sparkles" color={palette.violet}>{lesson.level.toUpperCase()}</Pill><AppText style={styles.duration}><Ionicons name="time-outline" size={13} color={palette.muted} />  {lesson.durationMinutes} menit</AppText></View>
          <AppText style={styles.lessonTitle}>{lesson.title}</AppText>
          <View style={styles.promptBox}><AppText style={styles.prompt}>{lesson.prompt}</AppText></View>
          <View style={styles.hintRow}><Ionicons name="bulb-outline" size={17} color={palette.gold} /><AppText style={styles.hint}>{lesson.hint}</AppText></View>
          <AppText style={styles.inputLabel}>JAWABAN LU</AppText>
          <TextInput
            value={answer}
            onChangeText={(value) => { setAnswer(value); setChecked(false); }}
            placeholder="Tulis kalimat bahasa Inggris…"
            placeholderTextColor={palette.subtle}
            multiline
            textAlignVertical="top"
            style={styles.input}
            accessibilityLabel="Jawaban bahasa Inggris"
          />
          <Pressable onPress={checkAnswer} disabled={!answer.trim()} style={({ pressed }) => [styles.checkButton, !answer.trim() && { opacity: 0.45 }, pressed && { opacity: 0.8 }]}>
            <Ionicons name="checkmark-circle" size={19} color={palette.bg} /><AppText style={styles.checkText}>Cek jawaban</AppText>
          </Pressable>
        </View>

        {checked ? (
          <View style={[styles.feedback, isCorrect ? styles.feedbackGood : styles.feedbackHelp]}>
            <View style={styles.feedbackHead}><TutorAvatar size={38} /><View style={{ flex: 1 }}><AppText style={styles.feedbackTitle}>{isCorrect ? "Nice, udah dapet!" : "Hampir, kita rapihin."}</AppText><AppText style={common.muted}>{isCorrect ? "Coba ucapin sekali biar makin nempel." : "Santai, ini contoh yang lebih natural:"}</AppText></View><Ionicons name={isCorrect ? "sparkles" : "heart"} size={19} color={isCorrect ? palette.mint : palette.gold} /></View>
            {!isCorrect ? <AppText style={styles.sample}>{lesson.sampleAnswer}</AppText> : <AppText style={styles.sample}>“{answer.trim()}” — mantap, lanjut terus.</AppText>}
          </View>
        ) : null}

        <View style={styles.footerNote}><Ionicons name="shield-checkmark-outline" size={15} color={palette.muted} /><AppText style={styles.footerText}>Progress dan jawaban latihan tersimpan di perangkat lu.</AppText></View>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30, gap: 14 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  streak: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: palette.panel, borderColor: palette.border, borderWidth: 1, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 8 },
  progressTrack: { height: 5, borderRadius: 5, backgroundColor: palette.panelRaised, overflow: "hidden", marginTop: 4 },
  progressFill: { height: "100%", backgroundColor: palette.mint, borderRadius: 5 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  duration: { fontSize: 11, color: palette.muted, fontWeight: "600" },
  lessonTitle: { fontSize: 20, lineHeight: 26, fontWeight: "800", marginBottom: 14 },
  promptBox: { borderRadius: 16, padding: 15, backgroundColor: palette.panelRaised, borderLeftWidth: 3, borderLeftColor: palette.mint },
  prompt: { fontSize: 16, lineHeight: 24, fontWeight: "600" },
  hintRow: { flexDirection: "row", gap: 8, alignItems: "flex-start", marginTop: 14, marginBottom: 18 },
  hint: { flex: 1, color: palette.muted, fontSize: 13, lineHeight: 19 },
  inputLabel: { color: palette.subtle, fontSize: 10, letterSpacing: 1.3, fontWeight: "800", marginBottom: 8 },
  input: { minHeight: 92, borderRadius: 15, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panelSoft, padding: 14, color: palette.text, fontSize: 15, lineHeight: 22 },
  checkButton: { minHeight: 50, borderRadius: 15, backgroundColor: palette.mint, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 13 },
  checkText: { color: palette.bg, fontWeight: "900", fontSize: 14 },
  feedback: { padding: 16, borderRadius: 20, borderWidth: 1, gap: 12 },
  feedbackGood: { backgroundColor: "#11251F", borderColor: "#27534A" },
  feedbackHelp: { backgroundColor: "#211F18", borderColor: "#55492D" },
  feedbackHead: { flexDirection: "row", alignItems: "center", gap: 11 },
  feedbackTitle: { fontSize: 15, fontWeight: "800", marginBottom: 2 },
  sample: { color: palette.text, fontSize: 15, lineHeight: 23, fontWeight: "700", paddingLeft: 49 },
  footerNote: { flexDirection: "row", justifyContent: "center", gap: 7, alignItems: "center", marginTop: 2 },
  footerText: { color: palette.muted, fontSize: 11 },
});
