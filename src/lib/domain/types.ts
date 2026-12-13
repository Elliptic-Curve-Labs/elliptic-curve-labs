export type ModelStatus = "available" | "degraded" | "unavailable" | "unknown";
export type EndpointType = "model" | "agent";
export type PricingType = "fixed" | "upto" | "token" | "unknown";
export type PaymentValidation = "challenge" | "catalog" | "docs" | "unavailable";
export type ModelSource = "direct-x402" | "provider-catalog" | "provider-docs";
export type Task = "coding" | "reasoning" | "research" | "vision" | "chat";
export type RoutingMode = "auto" | "cheapest" | "fastest" | "best" | "balanced";

export interface BenchmarkScore {
  score: number;
  source: string;
  sourceUrl?: string;
  updatedAt: string;
  method: string;
}

export interface ModelScores {
  coding?: BenchmarkScore;
  reasoning?: BenchmarkScore;
  research?: BenchmarkScore;
  vision?: BenchmarkScore;
  chat?: BenchmarkScore;
}

export interface InferenceResource {
  id: string;
  slug: string;
  displayName: string;
  providerModelId: string | null;
  providerName: string;
  providerId: string;
  resourceId: string;
  endpoint: string;
  endpointType: EndpointType;
  category: Task | "agent";
  capabilities: string[];
  contextWindow: number | null;
  contextWindowSource: string | null;
  inputPricePerMillion: number | null;
  outputPricePerMillion: number | null;
  fixedCallPriceUsdg: number | null;
  pricingType: PricingType;
  pricingSource: string | null;
  paymentNetwork: string | null;
  paymentAsset: string | null;
  paymentValidation: PaymentValidation;
  payableNow: boolean;
  averageLatencyMs: number | null;
  observedLatencyMs: number | null;
  latencySource: string | null;
  uptimeState: ModelStatus;
  scores: ModelScores;
  benchmarkUpdatedAt: string | null;
  x402Version: number | null;
  directlyCallable: boolean;
  streamingSupported: boolean | null;
  source: ModelSource;
  description: string;
  maxInputChars: number | null;
  maxOutputTokens: number | null;
  discoveredAt: string;
}

export interface DiscoveryReport {
  models: InferenceResource[];
  sources: Array<{
    id: string;
    name: string;
    status: ModelStatus;
    resourceCount: number;
    message: string;
    checkedAt: string;
  }>;
}

export interface RouteRequest {
  prompt: string;
  task: Task | "auto";
  budgetUsdg: number | null;
  mode: RoutingMode;
  requiredContext: number | null;
  requiredCapabilities: string[];
}

export interface RouteResult {
  selected: InferenceResource | null;
  alternatives: InferenceResource[];
  inferredTask: Task;
  reason: string;
  excluded: Array<{ id: string; reason: string }>;
}
