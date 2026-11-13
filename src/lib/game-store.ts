import type { SystemId } from "./systems";
import { baseNameOf, extensionOf } from "./systems";
import { deleteEngineSaves } from "./engine-storage";

/**
 * Local-only game library. Bytes live in IndexedDB and never leave the device.
 * The engine's own save data is namespaced by `engineKey`.
 */

export type StoredGame = {
  id: string;
  /** Display name, including extension. */
  name: string;
  system: SystemId;
  /** Stable, filesystem-safe key used for engine saves. */
  engineKey: string;
  size: number;
  createdAt: number;
  lastPlayed: number;
  /** Paths the engine reported for this game's SRAM, used for cleanup. */
  savePaths?: string[];
  data: ArrayBuffer;
};

export type NewGame = {
  name: string;
  system: SystemId;
  data: ArrayBuffer;
  engineKey?: string;
};

const DB_NAME = "emu-games";
const DB_VERSION = 1;
const STORE = "games";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("This browser does not support IndexedDB."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open the game library."));
  });
  return dbPromise;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed."));
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted."));
  });
}

function fnv1a(bytes: Uint8Array): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < bytes.length; index += 1) {
    hash ^= bytes[index]!;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "game";
}

export function makeEngineKey(system: SystemId, name: string, data: ArrayBuffer): string {
  const hash = fnv1a(new Uint8Array(data));
  const extension = extensionOf(name);
  // The engine loads the ROM under `gameName`; some cores (notably prboom)
  // need the original extension to recognise the content.
  return `${system}-${slugify(baseNameOf(name))}-${hash}${
    extension ? `.${extension}` : ""
  }`;
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function putGame(input: NewGame): Promise<StoredGame> {
  const now = Date.now();
  const game: StoredGame = {
    id: makeId(),
    name: input.name,
    system: input.system,
    engineKey: input.engineKey ?? makeEngineKey(input.system, input.name, input.data),
    size: input.data.byteLength,
    createdAt: now,
    lastPlayed: now,
    data: input.data,
  };

  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).put(game);
  await transactionDone(transaction);
  return game;
}

export async function getGame(id: string): Promise<StoredGame | undefined> {
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readonly");
  const result = await requestToPromise(transaction.objectStore(STORE).get(id));
  return result as StoredGame | undefined;
}

export async function listGames(): Promise<StoredGame[]> {
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readonly");
  const result = await requestToPromise(transaction.objectStore(STORE).getAll());
  return (result as StoredGame[]).sort((a, b) => b.lastPlayed - a.lastPlayed);
}

export async function touchGame(id: string): Promise<void> {
  const game = await getGame(id);
  if (!game) return;
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).put({ ...game, lastPlayed: Date.now() });
  await transactionDone(transaction);
}

export async function updateGameSavePaths(
  id: string,
  paths: string[],
): Promise<void> {
  const game = await getGame(id);
  if (!game) return;
  const merged = Array.from(
    new Set([...(game.savePaths ?? []), ...paths.filter(Boolean)]),
  );
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).put({ ...game, savePaths: merged });
  await transactionDone(transaction);
}

export async function deleteGame(id: string): Promise<void> {
  const game = await getGame(id);
  if (!game) return;
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).delete(id);
  await transactionDone(transaction);
  await deleteEngineSaves(game.engineKey, game.savePaths);
}

export async function clearGames(): Promise<void> {
  const games = await listGames();
  const db = await openDatabase();
  const transaction = db.transaction(STORE, "readwrite");
  transaction.objectStore(STORE).clear();
  await transactionDone(transaction);
  await Promise.all(
    games.map((game) => deleteEngineSaves(game.engineKey, game.savePaths)),
  );
}
