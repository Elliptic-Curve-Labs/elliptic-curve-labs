/** Device-local draft encryption. Same-origin scripts can still use this key. */
export type EncryptedDraft = { version: 1; iv: Uint8Array<ArrayBuffer>; ciphertext: ArrayBuffer };
let database: Promise<IDBDatabase> | undefined;
const writes = new Map<string, Promise<unknown>>();

function openDatabase() {
  if (!globalThis.crypto?.subtle || !globalThis.indexedDB) throw new Error("Private storage unavailable");
  return database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("nitoai-private-drafts", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("keys");
      request.result.createObjectStore("drafts");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { database = undefined; reject(request.error); };
    request.onblocked = () => { database = undefined; reject(new Error("Private storage blocked")); };
  });
}

async function deviceKey(db: IDBDatabase): Promise<CryptoKey> {
  const candidate = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  // Read and install in one transaction so two tabs cannot replace each other's key.
  return new Promise((resolve, reject) => {
    const tx = db.transaction("keys", "readwrite");
    const store = tx.objectStore("keys");
    const request = store.get("device");
    let key: CryptoKey;
    request.onsuccess = () => { key = request.result ?? candidate; if (!request.result) store.put(key, "device"); };
    tx.oncomplete = () => resolve(key);
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error("Key unavailable"));
  });
}

export async function encryptDraft(key: CryptoKey, id: string, text: string): Promise<EncryptedDraft> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(id) }, key, new TextEncoder().encode(text));
  return { version: 1, iv, ciphertext };
}

export async function decryptDraft(key: CryptoKey, id: string, record: EncryptedDraft) {
  if (record.version !== 1) throw new Error("Unsupported draft format");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: record.iv, additionalData: new TextEncoder().encode(id) }, key, record.ciphertext));
}

export function draftPreview(record: EncryptedDraft) {
  return Array.from(new Uint8Array(record.ciphertext).slice(0, 24), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function loadDraft(id: string) {
  await writes.get(id);
  const db = await openDatabase();
  const record = await new Promise<EncryptedDraft | undefined>((resolve, reject) => {
    const request = db.transaction("drafts").objectStore("drafts").get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  if (!record) return null;
  return { text: await decryptDraft(await deviceKey(db), id, record), preview: draftPreview(record) };
}

export function saveDraft(id: string, text: string): Promise<string> {
  const job = (writes.get(id) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const db = await openDatabase();
    const record = text ? await encryptDraft(await deviceKey(db), id, text) : null;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("drafts", "readwrite");
      if (record) tx.objectStore("drafts").put(record, id);
      else tx.objectStore("drafts").delete(id);
      tx.oncomplete = () => resolve();
      tx.onabort = tx.onerror = () => reject(tx.error ?? new Error("Draft not saved"));
    });
    return record ? draftPreview(record) : "";
  });
  writes.set(id, job);
  void job.finally(() => { if (writes.get(id) === job) writes.delete(id); }).catch(() => {});
  return job;
}
