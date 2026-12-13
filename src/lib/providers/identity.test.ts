import { describe, expect, it } from "vitest";
import type { InferenceResource } from "@/lib/domain/types";
import { dedupeValidModels, validateModelIdentity } from "@/lib/providers/identity";

const exact = {
  id: "firmbrain:openai/gpt-4o-mini", slug: "firmbrain-openai-gpt-4o-mini", displayName: "gpt-4o-mini",
  providerModelId: "openai/gpt-4o-mini", endpointType: "model", source: "provider-catalog", directlyCallable: true,
} as InferenceResource;

describe("model identity", () => {
  it("accepts an explicit provider model identifier", () => expect(validateModelIdentity(exact)).toBeNull());
  it("rejects family-only labels and direct catalog models without provider IDs", () => {
    expect(validateModelIdentity({ ...exact, displayName: "OpenAI" })).toMatch(/family/i);
    expect(validateModelIdentity({ ...exact, providerModelId: null })).toMatch(/explicit/i);
  });
  it("deduplicates both stable IDs and slugs", () => {
    expect(dedupeValidModels([exact, { ...exact }, { ...exact, id: "other" }])).toEqual([exact]);
  });
});
