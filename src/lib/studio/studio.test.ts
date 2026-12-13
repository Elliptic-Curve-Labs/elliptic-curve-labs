import { describe, it, expect } from "vitest";
import { parseStudioInput } from "./catalog";
import { studioUpstream, normalizeStudioOutput } from "./upstream";

describe("Studio adapters", () => {
  it("limits video and voice input and rejects extra controls", () => {
    expect(() => parseStudioInput("video", { prompt: "a".repeat(2001) })).toThrow();
    expect(() => parseStudioInput("voice", { prompt: "a".repeat(2001) })).toThrow();
    expect(() => parseStudioInput("text", { prompt: "Hello", endpoint: "https://evil.example" })).toThrow();
    expect(() => parseStudioInput("image", { prompt: " " })).toThrow();
  });
  it("builds fixed server-side destinations and neutral voice mappings", () => {
    const input = parseStudioInput("voice", { prompt: "Hello", voice: "warm" });
    expect(studioUpstream("voice", input).body).toEqual({ input: "Hello", voice: "nova", response_format: "mp3" });
    expect(studioUpstream("text", input).body).toMatchObject({ stream: false, max_tokens: 512 });
  });
  it("returns only safe image data without upstream identity", () => {
    expect(normalizeStudioOutput("image", { model: "private-model", provider: "private-provider", data: [{ b64_json: "YWJj", media_type: "image/png" }] })).toEqual({ kind: "image", base64: "YWJj", mime: "image/png" });
    expect(() => normalizeStudioOutput("image", { data: [{ b64_json: "YWJj", media_type: "image/svg+xml" }] })).toThrow();
    expect(() => normalizeStudioOutput("video", { data: [{ url: "https://untrusted.example" }] })).toThrow();
  });
  it("extracts text without model and provider metadata", () => {
    expect(() => normalizeStudioOutput("text", { model: "private-model", choices: [] })).toThrow();
    expect(normalizeStudioOutput("text", { model: "private-model", choices: [{ message: { content: "Hello" } }] })).toEqual({ kind: "text", text: "Hello" });
  });
});
