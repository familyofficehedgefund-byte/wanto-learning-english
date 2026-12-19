import { describe, expect, it } from "vitest";
import { buildTutorMessages } from "../lib/openrouter";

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
