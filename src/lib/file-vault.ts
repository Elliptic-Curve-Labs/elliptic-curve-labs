/** Elliptic Curve Labs vault v1: authenticated binary envelope, no network or persistence. */
const MAGIC = new TextEncoder().encode('ENCRYPTIUM01');
const HEADER = 44; // magic(12), iterations(4), salt(16), nonce(12)
const ITERATIONS = 600_000;
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
const encoder = new TextEncoder();
async function derive(password: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, material, { name: 'AES-GCM', length: 256 }, false, [usage]);
}
export async function encryptFile(file: File, password: string): Promise<Blob> {
  if (file.size > MAX_FILE_BYTES) throw new Error('Choose a file up to 25 MiB.');
  if (password.length < 12) throw new Error('Use a password with at least 12 characters.');
  const header = new Uint8Array(HEADER);
  header.set(MAGIC);
  new DataView(header.buffer).setUint32(12, ITERATIONS);
  header.set(crypto.getRandomValues(new Uint8Array(16)), 16);
  header.set(crypto.getRandomValues(new Uint8Array(12)), 32);
  const metadata = encoder.encode(JSON.stringify({ name: file.name }));
  if (metadata.length > 4096) throw new Error('File name is too long.');
  const payload = new Uint8Array(4 + metadata.length + file.size);
  new DataView(payload.buffer).setUint32(0, metadata.length);
  payload.set(metadata, 4);
  payload.set(new Uint8Array(await file.arrayBuffer()), 4 + metadata.length);
  try {
    const key = await derive(password, header.slice(16, 32), 'encrypt');
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: header.slice(32), additionalData: header, tagLength: 128 }, key, payload);
    return new Blob([header, ciphertext], { type: 'application/octet-stream' });
  } finally { payload.fill(0); }
}
export async function decryptFile(file: File, password: string): Promise<{ blob: Blob; name: string }> {
  if (file.size < HEADER + 20 || file.size > MAX_FILE_BYTES + HEADER + 4116) throw new Error('Invalid vault file or file exceeds 25 MiB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const header = bytes.slice(0, HEADER);
  if (!MAGIC.every((byte, i) => header[i] === byte) || new DataView(header.buffer).getUint32(12) !== ITERATIONS) throw new Error('Unsupported Elliptic Curve Labs vault file.');
  let plaintext: ArrayBuffer;
  try {
    const key = await derive(password, header.slice(16, 32), 'decrypt');
    plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: header.slice(32), additionalData: header, tagLength: 128 }, key, bytes.slice(HEADER));
  } catch { throw new Error('Unable to unlock: incorrect password or altered file.'); }
  const data = new Uint8Array(plaintext);
  try {
    const length = new DataView(plaintext).getUint32(0);
    if (length > 4096 || length + 4 > data.length) throw new Error('Invalid encrypted file metadata.');
    const metadata = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + length)));
    if (typeof metadata.name !== 'string') throw new Error('Invalid encrypted file name.');
    const name = metadata.name.replace(/[\\/\u0000-\u001f\u007f]/g, '_').slice(0, 240) || 'decrypted-file';
    return { blob: new Blob([data.slice(4 + length)], { type: 'application/octet-stream' }), name };
  } finally { data.fill(0); }
}
