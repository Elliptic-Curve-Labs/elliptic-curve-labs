import { z } from "zod";

export const studioModes = ["image", "video", "voice", "text"] as const;
export type StudioMode = typeof studioModes[number];
export const studioCatalog = {
  image: { label: "Image", title: "Give your idea a shape.", description: "Create an original image from a text description.", spec: "1 image · 1024 × 1024", price: 0.02, limit: 4000, sample: "A sculptural glass sphere on a pale stone pedestal, soft morning light, editorial product photography, no text." },
  video: { label: "Video", title: "Set your idea in motion.", description: "Create a short cinematic clip from a text description.", spec: "4 seconds · 720p · silent", price: 0.20, limit: 2000, sample: "A paper boat drifting across a still blue lake, gentle ripples, slow cinematic tracking shot at sunrise." },
  voice: { label: "Voice", title: "Make your words heard.", description: "Turn your script into downloadable AI-generated speech.", spec: "Text to speech · MP3", price: 0.06, limit: 2000, sample: "An idea starts with a spark. Give it a voice, a shape, and a place in the world." },
  text: { label: "Text", title: "Find the words that work.", description: "Draft, explain, rewrite, and explore in one focused workspace.", spec: "Text generation · up to 512 output tokens", price: 0.003, limit: 4000, sample: "Write three concise launch headlines for a creative inference studio. Keep them clear, confident, and free of jargon." },
} as const;
export const studioInput = z.object({
  prompt: z.string().trim().min(1).max(4000),
  aspect: z.enum(["16:9", "9:16"]).default("16:9"),
  voice: z.enum(["neutral", "warm", "deep"]).default("neutral"),
}).strict();
export type StudioInput = z.infer<typeof studioInput>;
export function parseStudioInput(mode: StudioMode, value: unknown): StudioInput {
  const input = studioInput.parse(value);
  if (input.prompt.length > studioCatalog[mode].limit) throw new Error("Input exceeds the mode limit");
  return input;
}
export interface StudioOutput { kind: StudioMode; text?: string; base64?: string; mime?: string }
