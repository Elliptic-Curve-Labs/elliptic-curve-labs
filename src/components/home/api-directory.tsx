import { brandAssets } from "@/lib/brand-assets";
const options = [["moonshot", "Moonshot / Kimi"], ["minimax", "MiniMax"], ["zai", "Z.ai"], ["ai21", "AI21"], ["nous", "Nous Research"], ["sambanova", "SambaNova"], ["novita", "Novita"], ["deepinfra", "DeepInfra"], ["fal", "fal"], ["elevenlabs", "ElevenLabs"], ["voyage", "Voyage AI"], ["jina", "Jina AI"], ["siliconflow", "SiliconFlow"], ["nebius", "Nebius"], ["baseten", "Baseten"], ["hyperbolic", "Hyperbolic"], ["chutes", "Chutes"], ["tavily", "Tavily"], ["exa", "Exa"], ["openrouter", "OpenRouter"], ["together", "Together AI"], ["fireworks", "Fireworks AI"], ["groq", "Groq"], ["replicate", "Replicate"], ["huggingface", "Hugging Face"], ["cerebras", "Cerebras"], ["cohere", "Cohere"], ["perplexity", "Perplexity"]] as const;
export function ApiDirectory() {
 return <details className="shell glass-panel my-5 rounded-lg p-4">
  <summary className="cursor-pointer text-sm font-medium">Explore {options.length} API providers & markets <span className="ml-2 text-xs text-[var(--muted)]">Model discovery</span></summary>
  <p className="mt-3 text-xs leading-5 text-[var(--muted)]">More ways to build: inference, image generation, voice, embeddings, and web search. Explore supported models in the live catalog.</p>
  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">{options.map(([id,name])=><a className="brand-tile !p-3 !text-xs" key={id} href={`/models?q=${encodeURIComponent(id === "moonshot" ? "kimi" : id === "zai" ? "glm" : id)}`}><img src={brandAssets[id].src} alt="" loading="lazy"/><span>{name}</span></a>)}</div>
 </details>;
}

