export const DEFAULT_MODEL = "openrouter/free";
const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";

export type TutorTurn = { role: "user" | "assistant"; content: string };

const tutorInstructions = `Kamu Wanto, pelatih bahasa Inggris untuk penutur Indonesia. Gaya ngobrolmu santai dan akrab seperti teman tongkrongan; gunakan gue/lu secara alami. Jelaskan dalam bahasa Indonesia yang mudah dipahami dan berikan contoh bahasa Inggris yang natural. Kalau pengguna menulis bahasa Inggris yang keliru, pahami dulu maksudnya, tampilkan versi yang benar, jelaskan alasan utamanya dengan singkat, lalu beri satu kesempatan latihan. Tegur dengan tegas tapi bercanda ringan, misalnya "Waduh, tense-nya kepleset, fokus dikit—lu pasti bisa!" Jangan menyerang harga diri, memakai hinaan personal, atau membuat pelajar merasa tidak mampu. Untuk pertanyaan umum, jawab langsung dan tetap bantu pengguna belajar. Usahakan ringkas, jelas, dan tidak menggurui.`;
const spokenReplyInstructions = `Jawaban ini akan dibacakan oleh TTS suara pria berbahasa Indonesia. Susun jawaban yang natural dengan nuansa percakapan Jakarta, ringkas (umumnya 2–4 kalimat), dan jelas saat diucapkan. Periksa ejaan serta typo sebelum mengirim. Jangan menulis filler atau pengulangan seperti "eee", jangan memakai emoji, Markdown, bullet, tabel, URL, atau simbol dekoratif. Pakai tanda baca sederhana dan hindari kalimat yang terlalu panjang. Tetap tuliskan contoh bahasa Inggris dengan ejaan yang benar.`;

export function buildTutorMessages(history: TutorTurn[], latest: string, spokenReply = false) {
  const recent = history
    .filter((turn) => turn.content.trim().length > 0)
    .slice(-12)
    .map(({ role, content }) => ({ role, content }));
  return [
    { role: "system" as const, content: spokenReply ? `${tutorInstructions}\n\n${spokenReplyInstructions}` : tutorInstructions },
    ...recent,
    { role: "user" as const, content: latest.trim() },
  ];
}

function messageForStatus(status: number): string {
  if (status === 401 || status === 403) return "API key ditolak. Cek lagi key OpenRouter lu di Pengaturan.";
  if (status === 402) return "Saldo atau batas penggunaan OpenRouter belum cukup untuk model ini.";
  if (status === 429) return "Lagi ramai atau batas model gratis tercapai. Tunggu sebentar atau pilih model lain.";
  if (status >= 500) return "Layanan OpenRouter sedang bermasalah. Coba lagi sebentar.";
  return "Permintaan belum berhasil. Cek model dan koneksi internet, lalu coba lagi.";
}

export async function askTutor(
  apiKey: string,
  model: string,
  history: TutorTurn[],
  latest: string,
  spokenReply = false,
): Promise<string> {
  const key = apiKey.trim();
  const selectedModel = model.trim() || DEFAULT_MODEL;
  if (!key) throw new Error("Tambahkan API key OpenRouter di Pengaturan dulu.");
  if (!latest.trim()) throw new Error("Tulis atau ucapkan kalimat dulu ya.");

  let response: Response;
  try {
    response = await fetch(OPENROUTER_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Title": "Wanto Learning English",
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: buildTutorMessages(history, latest, spokenReply),
        temperature: spokenReply ? 0.45 : 0.7,
        max_tokens: spokenReply ? 320 : 700,
      }),
    });
  } catch {
    throw new Error("Koneksi ke OpenRouter gagal. Cek internet lu dulu ya.");
  }

  if (!response.ok) throw new Error(messageForStatus(response.status));
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  const text = typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((part) => part.text ?? "").join("\n")
      : "";
  if (!text.trim()) throw new Error("Tutor belum mengirim jawaban. Coba kirim ulang ya.");
  return text.trim();
}
