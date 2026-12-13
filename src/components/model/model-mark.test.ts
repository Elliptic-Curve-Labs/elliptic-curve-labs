import { describe, expect, it } from "vitest";
import { modelBrandPath } from "./model-mark";

const model = (providerModelId: string | null, providerId = "agent402", displayName = "Model") => ({
  providerModelId,
  providerId,
  displayName,
});

describe("modelBrandPath", () => {
  it.each([
    ["openai/gpt-5-nano", "/brands/openai.svg"],
    ["deepseek/deepseek-chat", "/brands/deepseek.svg"],
    ["google/gemini-2.5-flash-lite", "/brands/gemini.svg"],
    ["anthropic/claude-sonnet", "/brands/anthropic.svg"],
    ["meta-llama/llama-4", "/brands/meta.svg"],
    ["mistralai/mistral-small", "/brands/mistral.svg"],
    ["qwen/qwen3", "/brands/qwen.svg"],
    ["x-ai/grok-4", "/brands/xai.svg"],
    ["nvidia/nemotron", "/brands/nvidia.svg"],
  ])("maps %s to its provider mark", (providerModelId, expected) => {
    expect(modelBrandPath(model(providerModelId))).toBe(expected);
  });

  it("uses the router mark when a catalog model has no verified lab icon", () => {
    expect(modelBrandPath(model("recursive/flint-v1", "openrouter"))).toBe("/brands/openrouter.png");
  });
  it("recognizes Kimi and MiniMax model families", () => {
    expect(modelBrandPath(model("moonshotai/kimi-k3"))).toBe("/brands/moonshot.ico");
    expect(modelBrandPath(model("minimax/minimax-m3"))).toBe("/brands/minimax.ico");
  });

  it("uses the neutral AI fallback for unknown upstreams", () => {
    expect(modelBrandPath(model("poolside/research"))).toBeNull();
  });
});

