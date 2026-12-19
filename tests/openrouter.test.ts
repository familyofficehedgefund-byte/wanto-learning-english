import { afterEach, describe, expect, it, vi } from "vitest";
import { askTutor, buildTutorMessages } from "../lib/openrouter";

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
    const body = JSON.parse(String(init?.body)) as { model: string; messages: Array<{ role: string; content: string }> };
    expect(body.model).toBe("openrouter/free");
    expect(body.messages.at(-1)).toEqual({ role: "user", content: "Hello" });
  });

  it("returns an actionable message when the free endpoint is rate-limited", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response("{}", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(askTutor("sk-or-test-not-real", "openrouter/free", [], "Hello"))
      .rejects.toThrow("Lagi ramai atau batas model gratis tercapai");
  });
});
