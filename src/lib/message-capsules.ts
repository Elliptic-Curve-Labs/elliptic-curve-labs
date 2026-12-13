/** Versioned, browser-only encrypted text; no transport or persistence. */
const PREFIX = 'ENCRYPTIUM-MSG1.';
const MAGIC = new TextEncoder().encode('EMSG0001');
const ITERATIONS = 600_000;
const HEADER_SIZE = 40;
export const MAX_MESSAGE_BYTES = 16_384;
export const MAX_CAPSULE_LENGTH = 22_000;
const encoder = new TextEncoder();
async function keyFromPassword(password: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS}, key, {name: 'AES-GCM', length: 256}, false, [usage]);
}
export async function encryptMessage(message: string, password: string): Promise<string> {
  const plaintext = encoder.encode(message);
  if (!plaintext.length || plaintext.length > MAX_MESSAGE_BYTES) throw new Error('Enter a message up to 16 KiB.');
  if (password.length < 12) throw new Error('Use a password of at least 12 characters.');
  const header = new Uint8Array(HEADER_SIZE);
  header.set(MAGIC);
  new DataView(header.buffer).setUint32(8, ITERATIONS);
  header.set(crypto.getRandomValues(new Uint8Array(16)), 12);
  header.set(crypto.getRandomValues(new Uint8Array(12)), 28);
  try {
    const key = await keyFromPassword(password, header.slice(12, 28), 'encrypt');
    const encrypted = await crypto.subtle.encrypt({name: 'AES-GCM', iv: header.slice(28), additionalData: header}, key, plaintext);
    const bytes = new Uint8Array(HEADER_SIZE + encrypted.byteLength);
    bytes.set(header); bytes.set(new Uint8Array(encrypted), HEADER_SIZE);
    return PREFIX + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  } finally { plaintext.fill(0); }
}
export async function decryptMessage(capsule: string, password: string): Promise<string> {
  if (capsule.length > MAX_CAPSULE_LENGTH) throw new Error('Capsule exceeds the 16 KiB message limit.');
  const clean = capsule.trim();
  if (!clean.startsWith(PREFIX)) throw new Error('Paste an Elliptic Curve Labs message capsule beginning ENCRYPTIUM-MSG1.');
  const encoded = clean.slice(PREFIX.length);
  if (!/^[A-Za-z0-9_-]+$/.test(encoded) || encoded.length % 4 === 1) throw new Error('Invalid capsule encoding.');
  let bytes: Uint8Array<ArrayBuffer>;
  try { bytes = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), character => character.charCodeAt(0)); }
  catch { throw new Error('Invalid capsule encoding.'); }
  if (bytes.length <= HEADER_SIZE + 16 || bytes.length > HEADER_SIZE + 16 + MAX_MESSAGE_BYTES) throw new Error('Invalid capsule size.');
  const header = bytes.slice(0, HEADER_SIZE);
  if (!MAGIC.every((byte, index) => header[index] === byte) || new DataView(header.buffer).getUint32(8) !== ITERATIONS) throw new Error('Unsupported capsule version.');
  let plaintext: ArrayBuffer;
  try {
    const key = await keyFromPassword(password, header.slice(12, 28), 'decrypt');
    plaintext = await crypto.subtle.decrypt({name: 'AES-GCM', iv: header.slice(28), additionalData: header}, key, bytes.slice(HEADER_SIZE));
  } catch { throw new Error('Unable to unlock: incorrect password or altered capsule.'); }
  const data = new Uint8Array(plaintext);
  try { return new TextDecoder('utf-8', {fatal: true}).decode(data); }
  finally { data.fill(0); }
}
