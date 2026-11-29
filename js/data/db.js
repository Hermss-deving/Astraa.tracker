/** Access to IndexedDB, the database stored on the phone. */
import { DB_NAME, DB_VERSION, STORES } from './schema.js';

let connection = null;

/** @returns {Promise<IDBDatabase>} */
function open() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const [storeName, indexes] of Object.entries(STORES)) {
        const store = db.objectStoreNames.contains(storeName)
          ? request.transaction.objectStore(storeName)
          : db.createObjectStore(storeName, { keyPath: 'id' });
        for (const index of indexes) {
          const [field, multiEntry] = Array.isArray(index) ? index : [index, false];
          if (!store.indexNames.contains(field)) store.createIndex(field, field, { multiEntry });
        }
      }
    };

    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      connection = null;
      reject(new Error('Close other Astrac tabs and try again.'));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => { db.close(); connection = null; };
      db.onclose = () => { connection = null; };
      resolve(db);
    };
    request.onerror = () => {
      connection = null;
      reject(new Error(`The database could not open: ${request.error?.message}`));
    };
  });
  return connection;
}

/**
 * Runs several database operations as one unit: all succeed or none are saved.
 * "work" must only start database requests (no waiting inside it).
 * It returns a function that reads the results once everything has finished.
 *
 * @template T
 * @param {string[]} storeNames
 * @param {IDBTransactionMode} mode
 * @param {(tx: IDBTransaction) => (() => T) | void} work
 * @returns {Promise<T|undefined>}
 */
export async function transaction(storeNames, mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeNames, mode);
    let readResult;
    tx.oncomplete = () => resolve(readResult?.());
    tx.onabort = () => reject(tx.error ?? new Error('The change was not saved.'));
    try {
      readResult = work(tx) ?? undefined;
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}

const single = (storeName, mode, operation) =>
  transaction([storeName], mode, (tx) => {
    const request = operation(tx.objectStore(storeName));
    return () => request.result;
  });

export const getAll = (store) => single(store, 'readonly', (s) => s.getAll());
export const getById = (store, id) => single(store, 'readonly', (s) => s.get(id));
export const save = (store, record) => single(store, 'readwrite', (s) => s.put(record));
export const remove = (store, id) => single(store, 'readwrite', (s) => s.delete(id));

/** All records whose indexed field equals the value. */
export const getAllByIndex = (store, index, value) =>
  single(store, 'readonly', (s) => s.index(index).getAll(value));
