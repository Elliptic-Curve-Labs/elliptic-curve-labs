import type { DiscoveryReport, InferenceResource } from "@/lib/domain/types";
export async function discoverModels(): Promise<DiscoveryReport> {
  const checkedAt = new Date().toISOString();
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Catalog unavailable");
    const data = await response.json();
    const models: InferenceResource[] = data.data
      .filter((m: { architecture?: { output_modalities?: string[] } }) =>
        m.architecture?.output_modalities?.includes("text"),
      )
      .map(
        (m: {
          id: string;
          name: string;
          description: string;
          context_length: number;
          pricing: { prompt: string; completion: string };
          architecture: { input_modalities: string[] };
          top_provider?: { max_completion_tokens: number };
        }) => ({
          id: m.id,
          slug: m.id.replace(/[^a-zA-Z0-9-]/g, "-"),
          displayName: m.name,
          providerModelId: m.id,
          providerName: "OpenRouter",
          providerId: "openrouter",
          resourceId: m.id,
          endpoint: "https://openrouter.ai/api/v1/chat/completions",
          endpointType: "model",
          category: "chat",
          capabilities: [
            "chat",
            "coding",
            "reasoning",
            ...(m.architecture.input_modalities.includes("image")
              ? ["vision"]
              : []),
          ],
          contextWindow: m.context_length,
          contextWindowSource: "https://openrouter.ai/api/v1/models",
          inputPricePerMillion: Number(m.pricing.prompt) * 1e6,
          outputPricePerMillion: Number(m.pricing.completion) * 1e6,
          fixedCallPriceUsdg: null,
          pricingType: "token",
          pricingSource: "https://openrouter.ai/models",
          paymentNetwork: null,
          paymentAsset: null,
          paymentValidation: "catalog",
          payableNow: false,
          averageLatencyMs: null,
          observedLatencyMs: null,
          latencySource: null,
          uptimeState: "available",
          scores: {},
          benchmarkUpdatedAt: null,
          x402Version: null,
          directlyCallable: true,
          streamingSupported: null,
          source: "provider-catalog",
          description: m.description,
          maxInputChars: 24000,
          maxOutputTokens: m.top_provider?.max_completion_tokens ?? null,
          discoveredAt: checkedAt,
        }),
      );
    return {
      models,
      sources: [
        {
          id: "openrouter",
          name: "OpenRouter",
          status: "available",
          resourceCount: models.length,
          message:
            "Live provider catalog · inference uses your OpenRouter API key. Solana wallet connection is independent of provider billing.",
          checkedAt,
        },
      ],
    };
  } catch {
    return {
      models: [],
      sources: [
        {
          id: "openrouter",
          name: "OpenRouter",
          status: "unavailable",
          resourceCount: 0,
          message: "Could not refresh the provider catalog. Try again shortly.",
          checkedAt,
        },
      ],
    };
  }
}

