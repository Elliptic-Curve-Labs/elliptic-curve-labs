import { describe, expect, it } from "vitest";
import type { RouteRequest, InferenceResource } from "@/lib/domain/types";
import { calculateCompositeScore, filterCandidates, inferTask, routeModels } from "@/lib/router";

function model(overrides: Partial<InferenceResource> = {}): InferenceResource {
  return {
    id: "provider:model-a", slug: "provider-model-a", displayName: "model-a", providerModelId: "provider/model-a",
    providerName: "Provider", providerId: "provider", resourceId: "standard", endpoint: "https://provider.example/chat",
    endpointType: "model", category: "chat", capabilities: ["chat", "text"], contextWindow: 32_000,
    contextWindowSource: "provider docs", inputPricePerMillion: null, outputPricePerMillion: null,
    fixedCallPriceUsdg: 0.005, pricingType: "fixed", pricingSource: "catalog", paymentNetwork: null,
    paymentAsset: "USDG", paymentValidation: "catalog", payableNow: false, averageLatencyMs: null,
    observedLatencyMs: 1_000, latencySource: "local observation", uptimeState: "available",
    scores: { chat: { score: 80, source: "test benchmark", updatedAt: "2026-01-01", method: "fixture" } },
    benchmarkUpdatedAt: "2026-01-01", x402Version: null, directlyCallable: true, streamingSupported: null,
    source: "provider-catalog", description: "Fixture", maxInputChars: 8_000, maxOutputTokens: 1_024,
    discoveredAt: "2026-01-01", ...overrides,
  };
}

const request: RouteRequest = { prompt: "hello", task: "auto", budgetUsdg: 0.02, mode: "cheapest", requiredContext: null, requiredCapabilities: [] };

describe("routing", () => {
  it("infers tasks and selects the lowest verified in-budget price", () => {
    expect(inferTask("debug this TypeScript function")).toBe("coding");
    const result = routeModels([model({ id: "expensive", fixedCallPriceUsdg: 0.03 }), model({ id: "cheap", fixedCallPriceUsdg: 0.005 })], request);
    expect(result.selected?.id).toBe("cheap");
    expect(result.excluded).toContainEqual({ id: "expensive", reason: "outside budget or price unknown" });
  });

  it("filters unavailable, unknown context, and missing capabilities", () => {
    const filtered = filterCandidates([
      model({ id: "down", uptimeState: "unavailable" }),
      model({ id: "unknown-context", contextWindow: null }),
      model({ id: "no-vision" }),
    ], { ...request, task: "vision", requiredContext: 10_000, requiredCapabilities: ["vision"] });
    expect(filtered.candidates).toHaveLength(0);
    expect(filtered.excluded).toHaveLength(3);
  });

  it("uses the documented composite formula and fails closed on missing inputs", () => {
    expect(calculateCompositeScore(model(), "chat")).toBe(86.5);
    expect(calculateCompositeScore(model({ observedLatencyMs: null }), "chat")).toBeNull();
    expect(calculateCompositeScore(model({ scores: {} }), "chat")).toBeNull();
  });

  it("falls back to cheapest when best lacks benchmark evidence", () => {
    const result = routeModels([model({ scores: {}, id: "a" })], { ...request, mode: "best" });
    expect(result.selected?.id).toBe("a");
    expect(result.reason).toMatch(/needs verified/i);
  });
});
