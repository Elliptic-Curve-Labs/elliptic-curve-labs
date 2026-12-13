import { expect, it } from "vitest";
import { cipherRoundTrip } from "./cipher";
it("round-trips Unicode and multiline text with authenticated encryption", async () => {
 const text = "Private idea 🔐\nनमस्ते Solana";
 const result = await cipherRoundTrip(text);
 expect(result.decoded).toBe(text);
 expect(result.ciphertext).toMatch(/^[a-f0-9]+$/);
 expect(result.ciphertext).not.toContain("Private");
});
it("produces different ciphertext for identical messages", async () => {
 const [a,b] = await Promise.all([cipherRoundTrip("hello"), cipherRoundTrip("hello")]);
 expect(a.ciphertext).not.toBe(b.ciphertext);
 expect(a.decoded).toBe(b.decoded);
});
