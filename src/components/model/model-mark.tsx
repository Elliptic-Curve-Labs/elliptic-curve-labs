import { brandAssets } from "@/lib/brand-assets";
import { BrandImage } from "./brand-image";
import { Cpu } from "@phosphor-icons/react/dist/ssr";
import type { InferenceResource } from "@/lib/domain/types";

type BrandableModel = Pick<InferenceResource, "displayName" | "providerId" | "providerModelId">;

const dimensions = {
  sm: { frame: "h-7 w-7", pixels: 18 },
  md: { frame: "h-9 w-9", pixels: 23 },
  lg: { frame: "h-12 w-12", pixels: 30 },
} as const;

export function modelBrandPath(model: BrandableModel): string | null {
  const identity = `${model.providerModelId ?? ""} ${model.providerId} ${model.displayName}`.toLowerCase();

  if (identity.includes("openai") || /\bgpt[-\s]/.test(identity)) return "/brands/openai.svg";
  if (identity.includes("deepseek")) return "/brands/deepseek.svg";
  if (identity.includes("gemini")) return "/brands/gemini.svg";
  if (identity.includes("anthropic") || identity.includes("claude")) return "/brands/anthropic.svg";
  if (identity.includes("meta-llama") || identity.includes("llama")) return "/brands/meta.svg";
  if (identity.includes("mistral")) return "/brands/mistral.svg";
  if (identity.includes("qwen")) return "/brands/qwen.svg";
  if (identity.includes("x-ai") || identity.includes("grok")) return "/brands/xai.svg";
  if (identity.includes("nvidia")) return "/brands/nvidia.svg";
  if (identity.includes("google")) return "/brands/google.svg";

  const labAliases: [string, keyof typeof brandAssets][] = [
    ["moonshot", "moonshot"], ["kimi", "moonshot"], ["minimax", "minimax"],
    ["z-ai", "zai"], ["glm", "zai"], ["ai21", "ai21"], ["nous", "nous"],
    ["cohere", "cohere"], ["perplexity", "perplexity"], ["sambanova", "sambanova"],
  ];
  for (const [alias, brand] of labAliases) if (identity.includes(alias)) return brandAssets[brand].src;
  // Unknown model labs inherit the actual routing provider's mark.
  if (model.providerId === "openrouter") return brandAssets.openrouter.src;

  return null;
}

export function ModelMark({ model, size = "md" }: { model: BrandableModel; size?: "sm" | "md" | "lg" }) {
  const brandPath = modelBrandPath(model);
  const { frame, pixels } = dimensions[size];

  return (
    <div
      aria-hidden="true"
      className={`${frame} grid shrink-0 place-items-center rounded-lg bg-[var(--surface-raised)]`}
    >
      {brandPath ? (
        <BrandImage key={brandPath} src={brandPath} pixels={pixels} />
      ) : (
        <Cpu size={pixels} weight="duotone" className="text-[var(--accent)]" />
      )}
    </div>
  );
}

