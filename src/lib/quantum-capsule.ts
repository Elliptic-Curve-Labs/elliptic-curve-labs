import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
const enc = new TextEncoder();
const format = 'encryptium-quantum-v1';
export const quantumKeys = () => ml_kem768.keygen();
export function encode(bytes: Uint8Array) { return btoa(String.fromCharCode(...bytes)); }
function decode(text: unknown, length?: number) {
  if (typeof text !== 'string' || text.length > 40000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(text)) throw new Error('Invalid encoded package.');
  const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
  if (encode(bytes) !== text || (length !== undefined && bytes.length !== length)) throw new Error('Invalid key or ciphertext length.');
  return bytes;
}
export async function fingerprint(publicKey: Uint8Array) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(publicKey)));
  return Array.from(hash, b => b.toString(16).padStart(2, '0')).join('');
}
async function aes(shared: Uint8Array, kem: Uint8Array, recipient: string) {
  const material = await crypto.subtle.importKey('raw', new Uint8Array(shared), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(kem), info: enc.encode(`${format}:${recipient}`)}, material, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
}
export async function sealQuantum(publicText: string, message: string) {
  const bytes = enc.encode(message);
  if (!bytes.length || bytes.length > 16384) throw new Error('Enter a message up to 16 KiB.');
  const publicKey = decode(publicText.trim(), 1184);
  const recipient = await fingerprint(publicKey);
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
  try {
    const key = await aes(sharedSecret, cipherText, recipient);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: enc.encode(`${format}:${recipient}`)}, key, bytes);
    return JSON.stringify({format, recipient, kem: encode(cipherText), iv: encode(iv), encrypted: encode(new Uint8Array(encrypted))}, null, 2);
  } finally { sharedSecret.fill(0); bytes.fill(0); }
}
export async function openQuantum(packageText: string, keys: ReturnType<typeof quantumKeys>) {
  if (packageText.length > 30000) throw new Error('Capsule exceeds the size limit.');
  const p = JSON.parse(packageText);
  if (!p || p.format !== format || p.recipient !== await fingerprint(keys.publicKey)) throw new Error('Capsule does not match this recipient key or format.');
  const kem = decode(p.kem, 1088), iv = decode(p.iv, 12), encrypted = decode(p.encrypted);
  if (encrypted.length < 17 || encrypted.length > 16400) throw new Error('Invalid message size.');
  const shared = ml_kem768.decapsulate(kem, keys.secretKey);
  try {
    const key = await aes(shared, kem, p.recipient);
    const plain = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: enc.encode(`${format}:${p.recipient}`)}, key, encrypted));
    try { return new TextDecoder('utf-8', {fatal:true}).decode(plain); } finally { plain.fill(0); }
  } catch { throw new Error('Decryption failed. The capsule was altered or the key does not match.'); }
  finally { shared.fill(0); }
}
