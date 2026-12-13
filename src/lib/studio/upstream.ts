import { AGENT402_BASE_URL } from "@/lib/constants";
import type { StudioInput, StudioMode, StudioOutput } from "./catalog";

const paths = { image: "/v1/images/fast", video: "/v1/videos/generations", voice: "/v1/audio/speech", text: "/v1/nano/chat/completions" };
export function studioUpstream(mode: StudioMode, input: StudioInput) {
  const body = mode === "image" ? { prompt: input.prompt }
    : mode === "video" ? { prompt: input.prompt, aspect_ratio: input.aspect }
    : mode === "voice" ? { input: input.prompt, voice: { neutral: "alloy", warm: "nova", deep: "onyx" }[input.voice], response_format: "mp3" }
    : { messages: [{ role: "user", content: input.prompt }], max_tokens: 512, stream: false };
  return { url: `${AGENT402_BASE_URL}${paths[mode]}`, body };
}
export function normalizeStudioOutput(mode: StudioMode, body: unknown): StudioOutput {
  if (mode === "text") {
    const choices = (body as { choices?: Array<{ message?: { content?: unknown }; text?: unknown }> })?.choices;
    const text = Array.isArray(choices) ? choices[0]?.message?.content ?? choices[0]?.text : null;
    if (typeof text !== "string" || !text.trim()) throw new Error("Missing text output");
    return { kind: mode, text };
  }
  const item = (body as { data?: Array<{ b64_json?: unknown; media_type?: unknown }> })?.data?.[0];
  if (!item || typeof item.b64_json !== "string" || !item.b64_json.length || !/^[A-Za-z0-9+/=\r\n]+$/.test(item.b64_json)) throw new Error("Missing media output");
  const mime = item.media_type;
  const allowed = mode === "image" ? ["image/png", "image/jpeg", "image/webp"] : ["video/mp4"];
  if (typeof mime !== "string" || !allowed.includes(mime)) throw new Error("Unsupported media output");
  return { kind: mode, base64: item.b64_json, mime };
}
