// Tiny IndexedDB wrapper (no dependency). localStorage is too small for photos.
// - "draft":   photos of the unfinished capture form, keyed per user
// - "pending": compressed photos whose upload failed, keyed by finding id

const DB_NAME = "egenba";
const STORES = ["draft", "pending"] as const;
type Store = (typeof STORES)[number];

export type StoredPhoto = { id: string; blob: Blob };

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      for (const s of STORES) {
        if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(store: Store, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest) {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(store, mode).objectStore(store));
      req.onsuccess = () => resolve(req.result as T);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

// All helpers swallow errors: storage can be unavailable (private mode, quota),
// and losing a draft must never block saving a finding.
export async function getPhotos(store: Store, key: string): Promise<StoredPhoto[]> {
  try {
    return (await run<StoredPhoto[] | undefined>(store, "readonly", (s) => s.get(key))) ?? [];
  } catch {
    return [];
  }
}

export async function setPhotos(store: Store, key: string, photos: StoredPhoto[]) {
  try {
    if (photos.length === 0) await run(store, "readwrite", (s) => s.delete(key));
    else await run(store, "readwrite", (s) => s.put(photos, key));
  } catch {
    // ignore
  }
}
