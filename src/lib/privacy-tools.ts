const ITERATIONS = 600_000;
const MAX_NOTE = 20_000;
export const MAX_VAULT_FILE = 130_000;
const encode = (bytes: Uint8Array) => btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
const decode = (text: string) => Uint8Array.from(atob(text), c => c.charCodeAt(0));
function webCrypto() {
  if (!globalThis.crypto?.subtle) throw new Error('Use a secure HTTPS connection to unlock browser encryption.');
  return globalThis.crypto;
}
async function derive(password: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage) {
  const c = webCrypto();
  const material = await c.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, [usage]);
}
export async function sealNote(note: string, password: string) {
  if (!note.trim() || note.length > MAX_NOTE) throw new Error('Enter a note of up to 20,000 characters.');
  if (password.length < 12 || password.length > 256) throw new Error('Use a passphrase between 12 and 256 characters.');
  const c = webCrypto(), salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt, 'encrypt');
  const ciphertext = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(note));
  return JSON.stringify({ format: 'nitoai-note', version: 1, kdf: 'PBKDF2-SHA256', iterations: ITERATIONS, cipher: 'AES-256-GCM', salt: encode(salt), iv: encode(iv), ciphertext: encode(new Uint8Array(ciphertext)) }, null, 2);
}
export async function openNote(file: string, password: string) {
  if (file.length > MAX_VAULT_FILE || password.length > 256) throw new Error('This file or passphrase is too large.');
  let salt: Uint8Array<ArrayBuffer>, iv: Uint8Array<ArrayBuffer>, ciphertext: Uint8Array<ArrayBuffer>;
  try {
    const p = JSON.parse(file);
    if (p.format !== 'nitoai-note' || p.version !== 1 || p.kdf !== 'PBKDF2-SHA256' || p.iterations !== ITERATIONS || p.cipher !== 'AES-256-GCM') throw new Error();
    if (![p.salt, p.iv, p.ciphertext].every(v => typeof v === 'string' && /^[A-Za-z0-9+/]*={0,2}$/.test(v))) throw new Error();
    salt = decode(p.salt); iv = decode(p.iv); ciphertext = decode(p.ciphertext);
    if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16 || ciphertext.length > MAX_NOTE * 4 + 16) throw new Error();
  } catch { throw new Error('Choose a valid Elliptic Curve Labs encrypted note file.'); }
  const key = await derive(password, salt, 'decrypt');
  try { return new TextDecoder().decode(await webCrypto().subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)); }
  catch { throw new Error('Cannot unlock this note. Check the passphrase; the file may also be damaged.'); }
}
export function redactText(text: string) {
  let count = 0;
  const replace = (pattern: RegExp, label: string) => { text = text.replace(pattern, () => { count++; return '[' + label + ']'; }); };
  replace(/\b(?:sk|pk)[-_](?:[A-Za-z0-9]+[-_])*[A-Za-z0-9]{16,}\b/g, 'API KEY');
  replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, 'EMAIL');
  replace(/\b0x[a-f0-9]{40}\b/gi, 'WALLET');
  replace(/(?<!\w)\+?\d[\d ().-]{7,}\d(?!\w)/g, 'PHONE / NUMBER');
  return { text, count };
}
// A 128-bit random secret, grouped for easier copying. No word-list bias.
export function generateSecret() {
  const bytes = webCrypto().getRandomValues(new Uint8Array(16));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('').match(/.{8}/g)!.join('-');
}
