export type DailyLesson = {
  id: string;
  title: string;
  level: string;
  prompt: string;
  hint: string;
  sampleAnswer: string;
  targetWords: string[];
  durationMinutes: number;
};

const lessons: DailyLesson[] = [
  {
    id: "after-dinner-routine",
    title: "Cerita rutinitas malam",
    level: "Pemula",
    prompt: "Terjemahkan ke bahasa Inggris: Aku biasanya berlatih bahasa Inggris setelah makan malam.",
    hint: "Mulai dengan “I usually…” lalu sebut kegiatan dan waktunya.",
    sampleAnswer: "I usually practice English after dinner.",
    targetWords: ["usually", "practice", "after"],
    durationMinutes: 3,
  },
  {
    id: "weekend-plan",
    title: "Rencana akhir pekan",
    level: "Dasar",
    prompt: "Ceritakan dalam bahasa Inggris: Akhir pekan ini aku ingin mengunjungi teman.",
    hint: "Pakai “This weekend, I want to…”",
    sampleAnswer: "This weekend, I want to visit a friend.",
    targetWords: ["weekend", "want", "visit"],
    durationMinutes: 4,
  },
  {
    id: "kind-request",
    title: "Minta bantuan dengan sopan",
    level: "Menengah",
    prompt: "Ucapkan dalam bahasa Inggris: Bisakah kamu menjelaskan bagian ini sekali lagi?",
    hint: "Coba mulai dengan “Could you…”",
    sampleAnswer: "Could you explain this part one more time?",
    targetWords: ["could", "explain", "part"],
    durationMinutes: 4,
  },
];

export function getDailyLesson(dayKey = new Date().toISOString().slice(0, 10)): DailyLesson {
  const seed = [...dayKey].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return lessons[seed % lessons.length];
}

export function getAllLessons(): DailyLesson[] {
  return lessons;
}
