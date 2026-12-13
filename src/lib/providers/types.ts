import type { InferenceResource } from "@/lib/domain/types";

export interface AdapterDiscoveryResult {
  models: InferenceResource[];
  status: "available" | "degraded" | "unavailable" | "unknown";
  message: string;
}

export interface ProviderAdapter {
  id: string;
  name: string;
  discover(): Promise<AdapterDiscoveryResult>;
}
