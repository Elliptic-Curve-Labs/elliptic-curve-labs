import { describe, expect, it } from "vitest";
import { decryptDraft, encryptDraft } from "./private-drafts";

describe("encrypted drafts", () => {
  it("round trips Unicode with a non-exportable key and fresh IVs", async () => {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const text = "Private draft — नमस्ते 🌱";
    const a = await encryptDraft(key, "studio", text);
    const b = await encryptDraft(key, "studio", text);
    expect(key.extractable).toBe(false);
    expect(a.iv).not.toEqual(b.iv);
    expect(Array.from(new Uint8Array(a.ciphertext))).not.toEqual(Array.from(new Uint8Array(b.ciphertext)));
    expect(new TextDecoder().decode(a.ciphertext)).not.toContain(text);
    expect(await decryptDraft(key, "studio", a)).toBe(text);
  });
  it("rejects modified ciphertext and substitution between fields", async () => {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const record = await encryptDraft(key, "studio", "secret");
    await expect(decryptDraft(key, "search", record)).rejects.toThrow();
    new Uint8Array(record.ciphertext)[0] ^= 1;
    await expect(decryptDraft(key, "studio", record)).rejects.toThrow();
  });
});
