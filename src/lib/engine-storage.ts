/**
 * Cleanup helpers for the storage EmulatorJS owns.
 *
 * We deliberately let the engine persist SRAM (Emscripten IDBFS at
 * `/data/saves`) and save states (`EmulatorJS-states`). When a game is removed
 * from the resume list we delete only that game's keys, leaving the shared core
 * cache and every other game untouched.
 */

import { clearSram, deleteSram } from "./save-store";

const STATES_DB = "EmulatorJS-states";
const STATES_STORE = "states";
const SAVES_DB = "/data/saves";
const SAVES_STORE = "FILE_DATA";

type CursorAction = (key: IDBValidKey) => "delete" | "keep";

function mutateStore(
  dbName: string,
  storeName: string,
  action: CursorAction,
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve();
      return;
    }

    let created = false;
    const request = indexedDB.open(dbName);
    request.onupgradeneeded = () => {
      created = true;
    };
    request.onerror = () => resolve();
    request.onsuccess = () => {
      const db = request.result;
      if (created) {
        db.close();
        indexedDB.deleteDatabase(dbName);
        resolve();
        return;
      }
      if (!db.objectStoreNames.contains(storeName)) {
        db.close();
        resolve();
        return;
      }

      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      const cursorRequest = store.openCursor();
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;
        if (!cursor) return;
        if (action(cursor.key) === "delete") cursor.delete();
        cursor.continue();
      };
      transaction.oncomplete = () => {
        db.close();
        resolve();
      };
      transaction.onerror = () => {
        db.close();
        resolve();
      };
      transaction.onabort = () => {
        db.close();
        resolve();
      };
    };
  });
}

function keyMatches(key: IDBValidKey, keys: readonly string[]): boolean {
  return typeof key === "string" && keys.some((value) => key.includes(value));
}

export async function hasSaveState(engineKey: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve(false);
      return;
    }
    const request = indexedDB.open(STATES_DB);
    request.onerror = () => resolve(false);
    request.onsuccess = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STATES_STORE)) {
        db.close();
        resolve(false);
        return;
      }
      const transaction = db.transaction(STATES_STORE, "readonly");
      const get = transaction.objectStore(STATES_STORE).get(`${engineKey}.state`);
      get.onsuccess = () => {
        resolve(Boolean(get.result));
        db.close();
      };
      get.onerror = () => {
        resolve(false);
        db.close();
      };
    };
  });
}

export async function deleteEngineSaves(
  engineKey: string,
  extraKeys: readonly string[] = [],
): Promise<void> {
  const keys = [engineKey, ...extraKeys.filter(Boolean)];
  await mutateStore(STATES_DB, STATES_STORE, (key) =>
    keyMatches(key, keys) ? "delete" : "keep",
  );
  await mutateStore(SAVES_DB, SAVES_STORE, (key) =>
    keyMatches(key, keys) ? "delete" : "keep",
  );
  await deleteSram(engineKey);

  if (typeof localStorage !== "undefined") {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("ejs-") && key.includes(engineKey)) {
        localStorage.removeItem(key);
      }
    }
  }
}

/** Clears every save the engine owns. Used by the "clear local data" action. */
export async function clearEngineSaves(): Promise<void> {
  await mutateStore(STATES_DB, STATES_STORE, () => "delete");
  await mutateStore(SAVES_DB, SAVES_STORE, () => "delete");
  await clearSram();
  if (typeof localStorage !== "undefined") {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("ejs-")) localStorage.removeItem(key);
    }
  }
}
