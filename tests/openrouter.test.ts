import { afterEach, describe, expect, it, vi } from "vitest";
import { askTutor, buildTutorMessages } from "../lib/openrouter";
import { cleanForSpeech, selectIndonesianVoice } from "../lib/speech-voice";

describe("buildTutorMessages", () => {
  it("keeps the tutor playful but respectful and gives useful correction guidance", () => {
    const messages = buildTutorMessages([], "She go to school every day");
    const system = messages[0].content;
    expect(system).toContain("penutur Indonesia");
    expect(system).toContain("tampilkan versi yang benar");
    expect(system).toContain("Tegur dengan tegas tapi bercanda ringan");
    expect(system).toContain("Jangan menyerang harga diri");
    expect(messages.at(-1)).toEqual({ role: "user", content: "She go to school every day" });
  });

  it("adds concise, typo-conscious speech guidance for voice-only replies", () => {
    const messages = buildTutorMessages([], "Explain this", true);
    expect(messages[0].content).toContain("suara pria berbahasa Indonesia");
    expect(messages[0].content).toContain("nuansa percakapan Jakarta");
    expect(messages[0].content).toContain("Periksa ejaan serta typo");
    expect(messages[0].content).toContain("Jangan menulis filler");
  });

  it("limits conversation context to the latest twelve non-empty turns", () => {
    const history = Array.from({ length: 14 }, (_, index) => ({
      role: index % 2 ? "assistant" as const : "user" as const,
      content: `turn-${index}`,
    }));
    const messages = buildTutorMessages(history, "latest");
    expect(messages).toHaveLength(14);
    expect(messages[1].content).toBe("turn-2");
  });
});

describe("speech voice helpers", () => {
  it("prefers an installed male Jakarta Indonesian voice when one is available", () => {
    const selected = selectIndonesianVoice([
      { identifier: "english", name: "English voice", language: "en-US" },
      { identifier: "id-default", name: "Indonesian", language: "id-ID" },
      { identifier: "id-jakarta-male", name: "Jakarta Male", language: "id-ID" },
    ]);
    expect(selected).toBe("id-jakarta-male");
  });

  it("falls back to a device-provided Indonesian voice and ignores other languages", () => {
    const selected = selectIndonesianVoice([
      { identifier: "female-id", name: "Indonesian voice", language: "id-ID" },
      { identifier: "english", name: "English male", language: "en-US" },
    ]);
    expect(selected).toBe("female-id");
    expect(selectIndonesianVoice([{ identifier: "en", name: "English", language: "en-US" }])).toBeUndefined();
  });

  it("removes common Markdown decoration before speech", () => {
    expect(cleanForSpeech("**Halo, bro!**\n- Kalimat *rapi*.")).toBe("Halo, bro! Kalimat rapi.");
  });
});

describe("askTutor", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the saved bearer key and learner message, then returns the AI reply", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({
      choices: [{ message: { content: "Good morning!" } }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(askTutor("sk-or-test-not-real", "openrouter/free", [], "Hello"))
      .resolves.toBe("Good morning!");

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer sk-or-test-not-real");
    const body = JSON.parse(String(init?.body)) as { model: string; messages: Array<{ role: string; content: string }>; temperature: number; max_tokens: number };
    expect(body.model).toBe("openrouter/free");
    expect(body.messages.at(-1)).toEqual({ role: "user", content: "Hello" });
  });

  it("uses the concise voice prompt and generation settings for a call turn", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({
      choices: [{ message: { content: "Halo, gue bantu." } }],
    }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await askTutor("sk-or-test-not-real", "openrouter/free", [], "Hello", true);

    const [, init] = fetchMock.mock.calls[0]!;
    const body = JSON.parse(String(init?.body)) as { messages: Array<{ role: string; content: string }>; temperature: number; max_tokens: number };
    expect(body.messages[0]?.content).toContain("suara pria berbahasa Indonesia");
    expect(body.temperature).toBe(0.45);
    expect(body.max_tokens).toBe(320);
  });

  it("returns an actionable message when the free endpoint is rate-limited", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response("{}", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(askTutor("sk-or-test-not-real", "openrouter/free", [], "Hello"))
      .rejects.toThrow("Lagi ramai atau batas model gratis tercapai");
  });
});
