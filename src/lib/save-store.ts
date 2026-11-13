/**
 * Explicit SRAM persistence bridge.
 *
 * EmulatorJS mounts an Emscripten IDBFS at `/data/saves`, but that mount can
 * race with a reload. We mirror the save file the engine gives us through its
 * `saveSaveFiles` event into a small local store, and write it back into the
 * engine's filesystem before the ROM boots. Still local-only; still the
 * engine's own save format.
 */

const DB_NAME = "emu-saves";
const DB_VERSION = 1;
const STORE = "sram";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open the save store."));
  });
  return dbPromise;
}

function done(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Save transaction failed."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Save transaction aborted."));
  });
}

export async function saveSram(
  engineKey: string,
  data: Uint8Array,
): Promise<void> {
  if (data.byteLength === 0) return;
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  const copy = data.slice().buffer;
  transaction.objectStore(STORE).put(copy, engineKey);
  await done(transaction);
}

export async function loadSram(
  engineKey: string,
): Promise<Uint8Array | undefined> {
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readonly");
  const result = await new Promise<unknown>((resolve, reject) => {
    const request = transaction.objectStore(STORE).get(engineKey);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Could not read the save."));
  });
  if (result instanceof ArrayBuffer) return new Uint8Array(result);
  if (result instanceof Uint8Array) return result;
  return undefined;
}

export async function deleteSram(engineKey: string): Promise<void> {
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).delete(engineKey);
  await done(transaction);
}

export async function clearSram(): Promise<void> {
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).clear();
  await done(transaction);
}
