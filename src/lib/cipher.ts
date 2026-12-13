/** Browser-local AES-GCM round trip. The non-extractable key lives only in memory. */
export async function cipherRoundTrip(text: string) {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, encrypted);
  return {
    ciphertext: Array.from(new Uint8Array(encrypted), byte => byte.toString(16).padStart(2, "0")).join(""),
    decoded: new TextDecoder().decode(decrypted),
  };
}
