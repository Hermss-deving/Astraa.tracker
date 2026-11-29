/**
 * Database structure. Each "store" works like a table; every record needs a text "id".
 * "indexes" make searching by a field fast. A list [name, true] means the field holds several values.
 *
 * WARNING: if you change this file after saving data, increase DB_VERSION by 1.
 */
export const DB_NAME = 'astrac';
export const DB_VERSION = 1;

/** @type {Record<string, Array<string | [string, boolean]>>} */
export const STORES = {
  athletes: ['name'],
  bodyMetrics: ['athleteId'],
  records: ['athleteId', 'exerciseId'],
  exercises: ['name'],
  images: [],
  phases: [],
  plans: ['athleteId'],
  cycles: ['planId', 'parentId'],
  sessions: ['planId', 'cycleId', 'athleteId'],
  workoutLogs: ['athleteId', 'planId', 'date', ['exerciseIds', true]],
  rules: ['athleteId'],
  settings: []
};
