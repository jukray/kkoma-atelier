// IndexedDB 저장소 — 그림/펫/동화책/메타데이터를 오프라인에서도 보관한다.
const DB_NAME = 'kkoma-atelier';
const DB_VERSION = 1;

export type StoreName = 'drawings' | 'pets' | 'books' | 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('drawings')) db.createObjectStore('drawings', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('pets')) db.createObjectStore('pets', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
  });
  return dbPromise;
}

async function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
  });
}

export async function dbGetAll<T>(store: StoreName): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve((req.result ?? []) as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function dbGet<T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function dbPut<T>(store: StoreName, value: T, key?: IDBValidKey): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, 'readwrite');
  if (key !== undefined) tx.objectStore(store).put(value, key);
  else tx.objectStore(store).put(value);
  await txDone(tx);
}

export async function dbDelete(store: StoreName, key: IDBValidKey): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, 'readwrite');
  tx.objectStore(store).delete(key);
  await txDone(tx);
}

export async function dbClear(store: StoreName): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, 'readwrite');
  tx.objectStore(store).clear();
  await txDone(tx);
}

export async function dbReplaceMany<T>(store: StoreName, values: T[]): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, 'readwrite');
  const os = tx.objectStore(store);
  os.clear();
  for (const v of values) os.put(v);
  await txDone(tx);
}

/** 백업 복원 등에서 여러 스토어를 한 번에 비운다. */
export async function dbClearAll(): Promise<void> {
  const stores: StoreName[] = ['drawings', 'pets', 'books', 'meta'];
  for (const s of stores) await dbClear(s);
}

/**
 * 모든 스토어를 하나의 트랜잭션으로 교체한다.
 * 중간에 실패하면 트랜잭션이 롤백되어 기존 데이터가 통째로 날아가지 않는다.
 */
export async function dbReplaceAllStores(data: {
  drawings: unknown[];
  pets: unknown[];
  books: unknown[];
  meta: unknown;
}): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(['drawings', 'pets', 'books', 'meta'], 'readwrite');
  const putAll = (name: StoreName, values: unknown[]) => {
    const os = tx.objectStore(name);
    os.clear();
    for (const v of values) os.put(v);
  };
  putAll('drawings', data.drawings);
  putAll('pets', data.pets);
  putAll('books', data.books);
  const metaStore = tx.objectStore('meta');
  metaStore.clear();
  metaStore.put(data.meta, 'app');
  await txDone(tx);
}
