import type { DiscoveryReport, RouteRequest, RouteResult, InferenceResource } from "@/lib/domain/types";

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed with HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchModels(): Promise<DiscoveryReport> {
  return readJson<DiscoveryReport>(await fetch("/api/models"));
}

export async function fetchModel(slug: string): Promise<InferenceResource> {
  const result = await readJson<{ model: InferenceResource }>(await fetch(`/api/models/${slug}`));
  return result.model;
}

export async function calculateRoute(request: RouteRequest): Promise<RouteResult> {
  return readJson<RouteResult>(
    await fetch("/api/router", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
    }),
  );
}
