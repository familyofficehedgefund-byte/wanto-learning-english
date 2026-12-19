export type AvailableSpeechVoice = {
  identifier: string;
  name: string;
  language: string;
};

const maleVoiceLabel = /\b(male|masculine|man|pria|laki[- ]?laki)\b/i;
const jakartaVoiceLabel = /\bjakarta\b/i;

function scoreVoice(voice: AvailableSpeechVoice): number {
  const language = voice.language.toLowerCase().replaceAll("_", "-");
  if (language !== "id-id" && !language.startsWith("id-")) return Number.NEGATIVE_INFINITY;

  const label = `${voice.name} ${voice.identifier}`;
  return (language === "id-id" ? 100 : 70)
    + (jakartaVoiceLabel.test(label) ? 30 : 0)
    + (maleVoiceLabel.test(label) ? 20 : 0);
}

/** Choose only an installed Indonesian voice; never hardcode OS-specific voice IDs. */
export function selectIndonesianVoice(voices: AvailableSpeechVoice[]): string | undefined {
  return voices
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort((a, b) => b.score - a.score)[0]?.voice.identifier;
}

/** Remove common Markdown decoration so a system TTS engine does not read symbols aloud. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(?:[-*•]|\d+[.)])\s+/gm, "")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
