import type { StudioMode } from "./catalog";
export interface StudioCreation { id: string; kind: StudioMode; prompt: string; createdAt: number; blob: Blob; transaction?: string; paid?: number }
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("elysiumapi-studio", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("creations", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function operation<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("creations", mode);
    const request = action(tx.objectStore("creations"));
    tx.oncomplete = () => { db.close(); resolve(request.result); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Local storage unavailable")); };
  });
}
export const listCreations = () => operation("readonly", store => store.getAll()) as Promise<StudioCreation[]>;
export const saveCreation = (creation: StudioCreation) => operation("readwrite", store => store.put(creation));
export const deleteCreation = (id: string) => operation("readwrite", store => store.delete(id));

