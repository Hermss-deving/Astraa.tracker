/** Reads and writes app preferences. */
import { getById, save } from '../db.js';

/** @param {string} id Name of the setting. */
export async function getSetting(id) {
  return (await getById('settings', id))?.value;
}

/** @param {string} id @param {unknown} value */
export async function setSetting(id, value) {
  await save('settings', { id, value });
}
