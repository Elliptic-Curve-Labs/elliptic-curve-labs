import type { InferenceResource } from "@/lib/domain/types";

const FAMILY_ONLY = /^(openai|anthropic|google|meta|mistral|deepseek|llama|gpt|claude|gemini)$/i;

export function validateModelIdentity(model: InferenceResource): string | null {
  if (!model.id.trim() || !model.slug.trim() || !model.displayName.trim()) return "identity fields are required";
  if (model.endpointType === "model" && model.source === "provider-catalog" && model.directlyCallable && !model.providerModelId) {
    return "direct catalog model needs an explicit provider model ID";
  }
  if (model.endpointType === "model" && FAMILY_ONLY.test(model.displayName.trim())) {
    return "model family names are not exact model identities";
  }
  return null;
}

export function dedupeValidModels(models: InferenceResource[]): InferenceResource[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  return models.filter(model => {
    if (validateModelIdentity(model)) return false;
    if (seenIds.has(model.id) || seenSlugs.has(model.slug)) return false;
    seenIds.add(model.id);
    seenSlugs.add(model.slug);
    return true;
  });
}
