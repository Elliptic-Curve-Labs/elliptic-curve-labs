import { describe, expect, it } from "vitest";
import { normalizeInferenceResponse } from "@/lib/x402/response";

describe("inference response normalization", () => {
  it("normalizes an OpenAI-compatible chat response", () => {
    const result = normalizeInferenceResponse({
      id: "gen-123",
      model: "openai/gpt-4o-mini",
      choices: [{ message: { role: "assistant", content: "Ready" } }],
      usage: { prompt_tokens: 8, completion_tokens: 1 },
    });

    expect(result).toMatchObject({
      text: "Ready",
      model: "openai/gpt-4o-mini",
      requestId: "gen-123",
      promptTokens: 8,
      completionTokens: 1,
    });
  });
});
