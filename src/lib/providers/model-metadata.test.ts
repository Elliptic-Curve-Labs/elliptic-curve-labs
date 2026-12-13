import { describe, expect, it } from "vitest";
import { verifiedModelMetadata } from "@/lib/providers/model-metadata";

describe("verifiedModelMetadata", () => {
  it("returns official context metadata for the featured paid models", () => {
    expect(verifiedModelMetadata("deepseek/deepseek-chat")?.contextWindow).toBe(64_000);
    expect(verifiedModelMetadata("google/gemini-2.5-flash-lite")?.contextWindow).toBe(1_048_576);
    expect(verifiedModelMetadata("openai/gpt-4.1-nano")?.contextWindow).toBe(1_047_576);
    expect(verifiedModelMetadata("openai/gpt-5-nano")?.contextWindow).toBe(400_000);
    expect(verifiedModelMetadata("openai/gpt-5.6-luna")?.contextWindow).toBe(1_050_000);
  });

  it("does not invent metadata for an unverified ID", () => {
    expect(verifiedModelMetadata("unknown/model")).toBeNull();
  });
});
