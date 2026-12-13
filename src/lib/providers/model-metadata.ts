interface VerifiedModelMetadata {
  contextWindow: number;
  contextWindowSource: string;
  capabilities?: string[];
}

const VERIFIED_MODEL_METADATA: Record<string, VerifiedModelMetadata> = {
  "deepseek/deepseek-chat": {
    contextWindow: 64_000,
    contextWindowSource: "https://api-docs.deepseek.com/quick_start/pricing-details-usd",
    capabilities: ["chat", "text", "coding"],
  },
  "google/gemini-2.5-flash": {
    contextWindow: 1_048_576,
    contextWindowSource: "https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash",
    capabilities: ["chat", "text", "reasoning", "multimodal"],
  },
  "google/gemini-2.5-flash-lite": {
    contextWindow: 1_048_576,
    contextWindowSource: "https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-lite",
    capabilities: ["chat", "text", "reasoning", "multimodal"],
  },
  "google/gemini-2.5-pro": {
    contextWindow: 1_048_576,
    contextWindowSource: "https://ai.google.dev/gemini-api/docs/models/gemini-2.5-pro",
    capabilities: ["chat", "text", "reasoning", "coding", "multimodal"],
  },
  "openai/gpt-4.1": {
    contextWindow: 1_047_576,
    contextWindowSource: "https://developers.openai.com/api/docs/models/gpt-4.1",
    capabilities: ["chat", "text", "coding", "vision", "tool-use"],
  },
  "openai/gpt-4.1-mini": {
    contextWindow: 1_047_576,
    contextWindowSource: "https://developers.openai.com/api/docs/models/gpt-4.1-mini",
    capabilities: ["chat", "text", "coding", "vision", "tool-use"],
  },
  "openai/gpt-4.1-nano": {
    contextWindow: 1_047_576,
    contextWindowSource: "https://developers.openai.com/api/docs/models/gpt-4.1-nano",
    capabilities: ["chat", "text", "coding", "vision", "tool-use"],
  },
  "openai/gpt-5": {
    contextWindow: 400_000,
    contextWindowSource: "https://developers.openai.com/api/docs/models/gpt-5",
    capabilities: ["chat", "text", "reasoning", "coding", "vision", "tool-use"],
  },
  "openai/gpt-5-nano": {
    contextWindow: 400_000,
    contextWindowSource: "https://developers.openai.com/api/docs/models/gpt-5-nano",
    capabilities: ["chat", "text", "reasoning", "vision", "tool-use"],
  },
  "openai/gpt-5.6-luna": {
    contextWindow: 1_050_000,
    contextWindowSource: "https://developers.openai.com/api/docs/models",
    capabilities: ["chat", "text", "reasoning", "coding", "vision", "tool-use"],
  },
  "openai/gpt-5.6-sol": {
    contextWindow: 1_050_000,
    contextWindowSource: "https://developers.openai.com/api/docs/models",
    capabilities: ["chat", "text", "reasoning", "coding", "vision", "tool-use"],
  },
};

export function verifiedModelMetadata(modelId: string): VerifiedModelMetadata | null {
  return VERIFIED_MODEL_METADATA[modelId] ?? null;
}
