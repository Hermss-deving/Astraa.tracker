/** Automatic progression applied when a cycle is duplicated. */

/** Adds to a value only if it was already filled in. */
function add(value, increment, minimum = 0) {
  if (value === null || value === undefined || !increment) return value ?? null;
  return Math.max(minimum, Math.round((value + increment) * 100) / 100);
}

/**
 * @param {object} item One exercise of a session.
 * @param {{addSets?: number, addReps?: number, addLoadKg?: number, addHoldSec?: number}} rule
 */
export function progressItem(item, rule) {
  return {
    ...item,
    sets: add(item.sets, rule.addSets, 1),
    reps: add(item.reps, rule.addReps),
    loadKg: add(item.loadKg, rule.addLoadKg),
    holdSec: add(item.holdSec, rule.addHoldSec)
  };
}
