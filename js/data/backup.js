/** Saves all app data to one file, and restores it. */
import { transaction } from './db.js';
import { STORES, DB_VERSION } from './schema.js';

const FORMAT_VERSION = 1;
const STORE_NAMES = Object.keys(STORES);

/** Reads every store at the same moment, so the copy is consistent. */
function readEverything() {
  return transaction(STORE_NAMES, 'readonly', (tx) => {
    const requests = STORE_NAMES.map((name) => [name, tx.objectStore(name).getAll()]);
    return () => Object.fromEntries(requests.map(([name, request]) => [name, request.result]));
  });
}

/** Turns a file such as an image into text. */
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:([^,]*?);base64,(.*)$/s.exec(dataUrl);
  if (!match) throw new Error('The backup contains a damaged image.');
  const bytes = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: match[1] });
}

/** Walks through the data and converts every value that "matches". */
async function convert(value, matches, change) {
  if (matches(value)) return change(value);
  if (Array.isArray(value)) {
    const list = [];
    for (const item of value) list.push(await convert(item, matches, change));
    return list;
  }
  if (value && typeof value === 'object') {
    const copy = [];
    for (const [key, item] of Object.entries(value)) {
      copy.push([key, await convert(item, matches, change)]);
    }
    return Object.fromEntries(copy);
  }
  return value;
}

/** @returns {Promise<{fileName: string, blob: Blob}>} */
export async function createBackup() {
  const data = await convert(
    await readEverything(),
    (value) => value instanceof Blob,
    async (blob) => ({ $file: await blobToDataUrl(blob) }));

  const content = {
    app: 'astrac',
    formatVersion: FORMAT_VERSION,
    dbVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    data
  };
  const now = new Date();
  const pad = (number) => String(number).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    + `-${pad(now.getHours())}${pad(now.getMinutes())}`;
  return {
    fileName: `astrac-backup-${stamp}.json`,
    blob: new Blob([JSON.stringify(content)], { type: 'application/json' })
  };
}

/**
 * Checks a backup file completely before anything is changed.
 * @param {File} file
 */
export async function readBackup(file) {
  let content;
  try {
    content = JSON.parse(await file.text());
  } catch {
    throw new Error('This file is not a valid backup.');
  }
  if (content?.app !== 'astrac' || !content.data || typeof content.data !== 'object') {
    throw new Error('This file is not an Astrac backup.');
  }
  if (content.formatVersion !== FORMAT_VERSION || content.dbVersion > DB_VERSION) {
    throw new Error('This backup was made by a different version of Astrac.');
  }
  for (const name of STORE_NAMES) {
    const records = content.data[name];
    const valid = Array.isArray(records)
      && records.every((record) => record && typeof record.id === 'string');
    if (!valid) throw new Error(`The backup is incomplete or damaged (${name}).`);
  }
  const data = await convert(
    content.data,
    (value) => typeof value?.$file === 'string',
    async (value) => dataUrlToBlob(value.$file));

  return { exportedAt: new Date(content.exportedAt), data };
}

/** Replaces all current data. If anything fails, the current data stays as it was. */
export async function restoreBackup({ data }) {
  await transaction(STORE_NAMES, 'readwrite', (tx) => {
    for (const name of STORE_NAMES) {
      const store = tx.objectStore(name);
      store.clear();
      for (const record of data[name]) store.put(record);
    }
  });
}
