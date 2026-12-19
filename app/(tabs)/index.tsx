import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { AppScreen, AppText, Eyebrow, Pill, SectionTitle, TutorAvatar } from "@/components/wanto-ui";
import { common, palette } from "@/lib/design";
import { readJson, STREAK_STORAGE_KEY } from "@/lib/local-store";
import { getDailyLesson } from "@shared/lessons";
import { trpc } from "@/lib/trpc";

type Streak = { count: number; lastDay: string };

export default function HomeScreen() {
  const router = useRouter();
  const [streak, setStreak] = useState<Streak>({ count: 0, lastDay: "" });
  const dailyQuery = trpc.lesson.daily.useQuery(undefined, { retry: 0, staleTime: 60_000 });
  const lesson = dailyQuery.data ?? getDailyLesson();

  useEffect(() => {
    void readJson<Streak>(STREAK_STORAGE_KEY, { count: 0, lastDay: "" }).then(setStreak);
  }, []);

  return (
    <AppScreen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topline}>
          <View style={styles.brandMark}><Ionicons name="chatbubble-ellipses" size={19} color={palette.bg} /></View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.brand}>WANTO <AppText style={{ color: palette.mint }}>ENGLISH</AppText></AppText>
            <AppText style={styles.brandSub}>PRACTICE THAT FEELS NATURAL</AppText>
          </View>
          <View style={styles.streakPill}><Ionicons name="flame" size={17} color={palette.gold} /><AppText style={styles.streakNumber}>{streak.count}</AppText></View>
        </View>

        <View style={styles.greeting}>
          <Eyebrow>RUANG LATIHAN LU</Eyebrow>
          <AppText style={common.heading}>Sedikit demi{`\n`}sedikit, makin pede.</AppText>
          <AppText style={[common.muted, { maxWidth: 310 }]}>Ngobrol santai, belajar yang kepake. Hari ini mau latihan apa?</AppText>
        </View>

        <Pressable onPress={() => router.push("/(tabs)/chat")} style={({ pressed }) => [styles.tutorCard, pressed && { opacity: 0.9 }]}>
          <View style={styles.tutorCardTop}>
            <View style={styles.avatarHalo}><TutorAvatar size={72} /></View>
            <View style={{ flex: 1, gap: 7 }}>
              <Pill icon="radio" color={palette.mint}>TUTOR ONLINE</Pill>
              <AppText style={styles.tutorName}>Wanto siap nemenin</AppText>
              <AppText style={common.muted}>Latihan ngobrol, bukan ujian.</AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={palette.muted} />
          </View>
          <View style={styles.callButton}><Ionicons name="call" size={18} color={palette.bg} /><AppText style={styles.callText}>Mulai ngobrol</AppText><AppText style={styles.callHint}>teks & suara</AppText></View>
          <View style={styles.waveRow}>
            {[12, 20, 9, 24, 15, 28, 12, 21, 10, 17, 25, 12, 19, 9].map((height, index) => <View key={index} style={[styles.wave, { height }]} />)}
            <AppText style={styles.waveLabel}>SANTAI AJA, SALAH ITU BAGIAN DARI BELAJAR</AppText>
          </View>
        </Pressable>

        <View style={styles.sectionRow}><SectionTitle title="Misi hari ini" action="3 MENIT" /></View>
        <Pressable onPress={() => router.push("/(tabs)/practice")} style={({ pressed }) => [common.card, styles.lessonCard, pressed && { opacity: 0.87 }]}>
          <View style={styles.lessonIcon}><Ionicons name="sparkles" size={20} color={palette.violet} /></View>
          <View style={{ flex: 1, gap: 5 }}>
            <AppText style={styles.lessonTitle}>{lesson.title}</AppText>
            <AppText style={common.muted} numberOfLines={3}>{lesson.prompt}</AppText>
            <View style={styles.lessonMeta}><Pill color={palette.violet}>{lesson.level}</Pill><AppText style={styles.metaText}><Ionicons name="time-outline" size={13} color={palette.muted} />  {lesson.durationMinutes} menit</AppText></View>
          </View>
          <Ionicons name="arrow-forward-circle" size={27} color={palette.mint} />
        </Pressable>

        <View style={styles.tipCard}>
          <Ionicons name="bulb" size={20} color={palette.gold} />
          <View style={{ flex: 1, gap: 4 }}>
            <AppText style={styles.tipTitle}>Tip kecil</AppText>
            <AppText style={common.muted}>Ucapkan satu kalimat baru hari ini. Konsisten lebih penting daripada sempurna.</AppText>
          </View>
        </View>
        <View style={{ height: 10 }} />
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30, gap: 19 },
  topline: { flexDirection: "row", alignItems: "center", gap: 11 },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: palette.mint, alignItems: "center", justifyContent: "center" },
  brand: { fontSize: 15, lineHeight: 18, fontWeight: "900", letterSpacing: 1.2 },
  brandSub: { color: palette.subtle, fontSize: 8, letterSpacing: 1.2, fontWeight: "700" },
  streakPill: { flexDirection: "row", gap: 5, alignItems: "center", borderRadius: 99, paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.panel },
  streakNumber: { color: palette.text, fontSize: 13, fontWeight: "800" },
  greeting: { gap: 8, paddingTop: 5 },
  tutorCard: { borderRadius: 25, padding: 17, backgroundColor: "#131B27", borderWidth: 1, borderColor: "#30434B", overflow: "hidden", gap: 16 },
  tutorCardTop: { flexDirection: "row", alignItems: "center", gap: 13 },
  avatarHalo: { borderRadius: 42, padding: 2, backgroundColor: "#193E3A" },
  tutorName: { fontSize: 17, fontWeight: "800", lineHeight: 21 },
  callButton: { minHeight: 49, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 15, backgroundColor: palette.mint },
  callText: { color: palette.bg, fontWeight: "900", fontSize: 15 },
  callHint: { color: "#17302D", fontSize: 11, fontWeight: "700", marginLeft: 1 },
  waveRow: { height: 27, flexDirection: "row", alignItems: "center", gap: 3, overflow: "hidden" },
  wave: { width: 3, borderRadius: 3, backgroundColor: "#316A64" },
  waveLabel: { marginLeft: 8, color: "#7F978F", fontSize: 8, fontWeight: "700", letterSpacing: 0.5, flexShrink: 1 },
  sectionRow: { marginTop: 1, marginBottom: -14 },
  lessonCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 15 },
  lessonIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: "#27233C", alignItems: "center", justifyContent: "center" },
  lessonTitle: { fontSize: 15, fontWeight: "800" },
  lessonMeta: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 3 },
  metaText: { color: palette.muted, fontSize: 11, fontWeight: "600" },
  tipCard: { flexDirection: "row", gap: 12, alignItems: "flex-start", padding: 15, borderRadius: 18, backgroundColor: "#171915", borderColor: "#3A3828", borderWidth: 1 },
  tipTitle: { fontSize: 13, fontWeight: "800" },
});
