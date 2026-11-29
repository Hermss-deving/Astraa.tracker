/** Saving and reading exercises and their cover pictures. */
import { getAll, getById, getAllByIndex, transaction } from '../db.js';
import { byName } from '../../domain/format.js';

export const listExercises = async () => (await getAll('exercises')).sort(byName);
export const getExercise = (id) => getById('exercises', id);
export const getImage = async (id) => (id ? (await getById('images', id))?.blob : undefined);

/** Throws if choosing "easierId" would make a progression point back to itself. */
function checkProgression(exercise, all) {
  const seen = new Set([exercise.id]);
  let next = exercise.easierId;
  while (next) {
    if (seen.has(next)) throw new Error('That progression would form a loop. Choose another easier version.');
    seen.add(next);
    next = all.find((item) => item.id === next)?.easierId;
  }
}

/**
 * @param {object} exercise
 * @param {{newImage?: Blob, removeImage?: boolean}} [picture]
 */
export async function saveExercise(exercise, { newImage, removeImage } = {}) {
  const all = await listExercises();
  const name = exercise.name.toLowerCase();
  if (all.some((item) => item.id !== exercise.id && item.name.toLowerCase() === name)) {
    throw new Error('An exercise with this name already exists.');
  }
  checkProgression(exercise, all);
  const record = { ...exercise };
  const oldImage = record.imageId;
  if (newImage || removeImage) record.imageId = newImage ? crypto.randomUUID() : null;
  await transaction(['exercises', 'images'], 'readwrite', (tx) => {
    const images = tx.objectStore('images');
    if (newImage) images.put({ id: record.imageId, blob: newImage });
    if (oldImage && oldImage !== record.imageId) images.delete(oldImage);
    tx.objectStore('exercises').put(record);
  });
}

/** An exercise used in a session or a mark cannot be deleted. */
export async function deleteExercise(exercise) {
  const sessions = await getAll('sessions');
  const used = sessions.filter((s) => s.items.some((item) => item.exerciseId === exercise.id)).length;
  const marks = (await getAllByIndex('records', 'exerciseId', exercise.id)).length;
  if (used || marks) {
    throw new Error(`Cannot delete: used in ${used} session(s) and ${marks} mark(s).`);
  }
  const dependants = (await listExercises()).filter((item) => item.easierId === exercise.id);
  await transaction(['exercises', 'images'], 'readwrite', (tx) => {
    const store = tx.objectStore('exercises');
    dependants.forEach((item) => store.put({ ...item, easierId: '' }));
    store.delete(exercise.id);
    if (exercise.imageId) tx.objectStore('images').delete(exercise.imageId);
  });
}
