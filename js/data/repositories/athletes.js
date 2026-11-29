/** Saving and reading athlete profiles, marks and body history. */
import { getAll, getById, getAllByIndex, save, remove, transaction } from '../db.js';
import { byName, today } from '../../domain/format.js';

export const BODY_FIELDS = ['weightKg', 'chestCm', 'waistCm', 'hipsCm', 'armCm', 'thighCm'];

export const listAthletes = async () => (await getAll('athletes')).sort(byName);
export const getAthlete = (id) => getById('athletes', id);

const newestFirst = (a, b) => b.date.localeCompare(a.date);
export const listRecords = async (athleteId) => (await getAllByIndex('records', 'athleteId', athleteId)).sort(newestFirst);
export const listBodyMetrics = async (athleteId) => (await getAllByIndex('bodyMetrics', 'athleteId', athleteId)).sort(newestFirst);
export const saveRecord = (record) => save('records', record);
export const deleteRecord = (id) => remove('records', id);

/** Saves the profile and adds a body history entry when a measurement changes. */
export async function saveAthlete(athlete) {
  const previous = await getAthlete(athlete.id);
  const changed = BODY_FIELDS.some((field) => (athlete[field] ?? null) !== (previous?.[field] ?? null));
  const hasData = BODY_FIELDS.some((field) => athlete[field] != null);
  const sameDay = (await listBodyMetrics(athlete.id)).find((entry) => entry.date === today());
  await transaction(['athletes', 'bodyMetrics'], 'readwrite', (tx) => {
    tx.objectStore('athletes').put(athlete);
    if (!changed || !hasData) return;
    tx.objectStore('bodyMetrics').put({
      id: sameDay?.id ?? crypto.randomUUID(),
      athleteId: athlete.id,
      date: today(),
      ...Object.fromEntries(BODY_FIELDS.map((field) => [field, athlete[field] ?? null]))
    });
  });
}

/** Deletes the profile and everything that belongs to it. */
export async function deleteAthlete(id) {
  const related = ['bodyMetrics', 'records', 'plans', 'sessions', 'workoutLogs', 'rules'];
  const plans = await getAllByIndex('plans', 'athleteId', id);
  const cycles = (await Promise.all(plans.map((plan) => getAllByIndex('cycles', 'planId', plan.id)))).flat();
  await transaction(['athletes', 'cycles', ...related], 'readwrite', (tx) => {
    for (const name of related) {
      const store = tx.objectStore(name);
      const request = store.index('athleteId').getAllKeys(id);
      request.onsuccess = () => request.result.forEach((key) => store.delete(key));
    }
    cycles.forEach((cycle) => tx.objectStore('cycles').delete(cycle.id));
    tx.objectStore('athletes').delete(id);
  });
}
