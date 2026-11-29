/** Saving and reading plans, cycles, training days and phases. */
import { getAll, getById, getAllByIndex, save, remove, transaction } from '../db.js';
import { byName } from '../../domain/format.js';
import { DEFAULT_PHASES, LEVELS_OF_CYCLE } from '../../domain/options.js';
import { progressItem } from '../../domain/progression.js';

export const listPlans = async () => (await getAll('plans')).sort(byName);
export const getPlan = (id) => getById('plans', id);
export const getCycle = (id) => getById('cycles', id);
export const getSession = (id) => getById('sessions', id);
export const saveCycle = (cycle) => save('cycles', cycle);
export const saveSession = (session) => save('sessions', session);
export const deleteSession = (id) => remove('sessions', id);
export const listSessions = (cycleId) => getAllByIndex('sessions', 'cycleId', cycleId);
export const listCycles = async (planId) =>
  (await getAllByIndex('cycles', 'planId', planId)).sort((a, b) => a.order - b.order);

/** Saves a plan. Its training days follow the plan's athlete. */
export async function savePlan(plan) {
  const sessions = await getAllByIndex('sessions', 'planId', plan.id);
  await transaction(['plans', 'sessions'], 'readwrite', (tx) => {
    tx.objectStore('plans').put(plan);
    sessions.forEach((session) => tx.objectStore('sessions').put({ ...session, athleteId: plan.athleteId }));
  });
}

export async function deletePlan(planId) {
  const cycles = await listCycles(planId);
  const sessions = await getAllByIndex('sessions', 'planId', planId);
  await transaction(['plans', 'cycles', 'sessions'], 'readwrite', (tx) => {
    sessions.forEach((item) => tx.objectStore('sessions').delete(item.id));
    cycles.forEach((item) => tx.objectStore('cycles').delete(item.id));
    tx.objectStore('plans').delete(planId);
  });
}

export async function listPhases() {
  const custom = (await getAll('phases')).map((phase) => phase.name);
  return [...new Set([...DEFAULT_PHASES, ...custom])];
}

export async function addPhase(name) {
  const exists = (await listPhases()).some((item) => item.toLowerCase() === name.toLowerCase());
  if (!exists) await save('phases', { id: crypto.randomUUID(), name });
}

/** Creates a cycle and, for a mesocycle, optionally one microcycle per week. */
export async function createCycle(data, { weekly = false } = {}) {
  const siblings = (await listCycles(data.planId)).filter((item) => item.parentId === data.parentId);
  const cycle = { ...data, id: crypto.randomUUID(), order: Math.max(0, ...siblings.map((s) => s.order)) + 1 };
  await transaction(['cycles'], 'readwrite', (tx) => {
    const store = tx.objectStore('cycles');
    store.put(cycle);
    if (!weekly || cycle.level !== 'meso') return;
    for (let week = 1; week <= cycle.duration; week += 1) {
      store.put({
        id: crypto.randomUUID(), planId: cycle.planId, parentId: cycle.id, level: 'micro', order: week,
        name: `Week ${week}`, phase: cycle.phase, duration: LEVELS_OF_CYCLE.micro.duration, goal: '', notes: ''
      });
    }
  });
}

/** The cycle plus everything inside it. */
function family(cycle, all) {
  return [cycle, ...all.filter((item) => item.parentId === cycle.id).flatMap((child) => family(child, all))];
}

export async function deleteCycle(cycle) {
  const members = family(cycle, await listCycles(cycle.planId));
  const sessions = (await Promise.all(members.map((item) => listSessions(item.id)))).flat();
  await transaction(['cycles', 'sessions'], 'readwrite', (tx) => {
    sessions.forEach((item) => tx.objectStore('sessions').delete(item.id));
    members.forEach((item) => tx.objectStore('cycles').delete(item.id));
  });
}

/** Copies a cycle with its contents, placing it right after the original. */
export async function duplicateCycle(cycle, rule) {
  const all = await listCycles(cycle.planId);
  const members = family(cycle, all);
  const newIds = new Map(members.map((item) => [item.id, crypto.randomUUID()]));
  const sessions = (await Promise.all(members.map((item) => listSessions(item.id)))).flat();
  const later = all.filter((item) => item.parentId === cycle.parentId && item.order > cycle.order);
  await transaction(['cycles', 'sessions'], 'readwrite', (tx) => {
    const cycles = tx.objectStore('cycles');
    later.forEach((item) => cycles.put({ ...item, order: item.order + 1 }));
    members.forEach((item) => cycles.put({
      ...item,
      id: newIds.get(item.id),
      parentId: item.id === cycle.id ? item.parentId : newIds.get(item.parentId),
      order: item.id === cycle.id ? item.order + 1 : item.order,
      name: item.id === cycle.id ? `${item.name} (copy)` : item.name
    }));
    sessions.forEach((session) => tx.objectStore('sessions').put({
      ...session,
      id: crypto.randomUUID(),
      cycleId: newIds.get(session.cycleId),
      items: session.items.map((item) => progressItem(item, rule))
    }));
  });
}
