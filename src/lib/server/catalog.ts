import { unstable_cache } from "next/cache";
import { discoverModels } from "@/lib/providers/discovery";
import type { DiscoveryReport, InferenceResource } from "@/lib/domain/types";

export const getCatalog = unstable_cache(discoverModels, ["elysiumapi-tool-catalog-v6"], {
  revalidate: 180,
  tags: ["elysiumapi-tool-catalog"],
});

export async function getCatalogModel(slug: string): Promise<{
  model: InferenceResource | null;
  sources: DiscoveryReport["sources"];
}> {
  const cachedReport = await getCatalog();
  const cachedModel = cachedReport.models.find(model => model.slug === slug);
  if (cachedModel) return { model: cachedModel, sources: cachedReport.sources };

  console.warn("[catalog] cached model lookup missed; refreshing discovery", {
    slug,
    cachedResourceCount: cachedReport.models.length,
  });

  const freshReport = await discoverModels();
  const freshModel = freshReport.models.find(model => model.slug === slug) ?? null;

  if (!freshModel) {
    console.error("[catalog] model lookup failed after fresh discovery", {
      slug,
      freshResourceCount: freshReport.models.length,
    });
  }

  return { model: freshModel, sources: freshReport.sources };
}

export async function findCatalogModel(slug: string): Promise<InferenceResource | null> {
  return (await getCatalogModel(slug)).model;
}

