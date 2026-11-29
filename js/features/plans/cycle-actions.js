/** Pop-ups to add, edit and duplicate cycles, and the list of cycles. */
import { toast } from '../../ui/components.js';
import { linkCard } from '../../ui/page.js';
import { formDialog } from '../../ui/dialogs.js';
import { go, refresh } from '../../ui/nav.js';
import { createCycle, saveCycle, duplicateCycle, listPhases, addPhase, listSessions } from '../../data/repositories/plans.js';
import { getSetting, setSetting } from '../../data/repositories/settings.js';
import { LEVELS_OF_CYCLE } from '../../domain/options.js';
import { join } from '../../domain/format.js';

export const cycleSummary = (cycle) => join(
  LEVELS_OF_CYCLE[cycle.level].label, cycle.phase,
  `${cycle.duration} ${LEVELS_OF_CYCLE[cycle.level].unit}`);

export const cycleList = (cycles) =>
  cycles.map((cycle) => linkCard(`plans/cycle/${cycle.id}`, cycle.name, join(cycleSummary(cycle), cycle.goal)));

async function cycleFields(level) {
  const { unit } = LEVELS_OF_CYCLE[level];
  return [
    { name: 'name', label: 'Name', required: true },
    { name: 'phase', label: 'Phase', type: 'select', options: await listPhases() },
    { name: 'newPhase', label: 'Or create a new phase' },
    { name: 'duration', label: `Duration (${unit})`, type: 'number', min: 1, required: true },
    { name: 'goal', label: 'Main objective', type: 'textarea' },
    { name: 'notes', label: 'Notes, injuries, adjustments', type: 'textarea' }
  ];
}

/** Checks the answers and stores a custom phase if one was written. */
async function prepare({ newPhase, weekly, ...values }, level) {
  const limit = level === 'micro' ? 31 : 104;
  if (!Number.isInteger(values.duration) || values.duration < 1 || values.duration > limit) {
    throw new Error(`Duration must be a whole number from 1 to ${limit}.`);
  }
  if (newPhase) await addPhase(newPhase);
  return { ...values, phase: newPhase || values.phase };
}

export async function addCycle(planId, parentId, level, count) {
  const { label, duration } = LEVELS_OF_CYCLE[level];
  const fields = await cycleFields(level);
  if (level === 'meso') {
    fields.splice(4, 0, { name: 'weekly', label: 'Create weekly microcycles', type: 'select', options: ['Yes', 'No'] });
  }
  await formDialog(`Add ${label.toLowerCase()}`, fields,
    { name: `${label} ${count + 1}`, duration, weekly: 'Yes' }, 'Save', async (values) => {
      const data = await prepare(values, level);
      await createCycle({ ...data, planId, parentId, level }, { weekly: values.weekly === 'Yes' });
      refresh();
    });
}

export async function editCycle(cycle) {
  await formDialog('Edit cycle', await cycleFields(cycle.level), cycle, 'Save', async (values) => {
    const data = await prepare(values, cycle.level);
    if (cycle.level === 'micro') {
      const last = Math.max(0, ...(await listSessions(cycle.id)).map((session) => session.day));
      if (data.duration < last) throw new Error(`Remove the training on day ${last} first.`);
    }
    await saveCycle({ ...cycle, ...data });
    refresh();
  });
}

export async function copyCycle(cycle, parentPath) {
  const remembered = (await getSetting('progression')) ?? { addSets: 0, addReps: 0, addLoadKg: 0, addHoldSec: 0 };
  const field = (name, label) => ({ name, label, type: 'number', min: -1000 });
  await formDialog('Duplicate with progression', [
    { type: 'heading', label: 'Added to every exercise (0 = exact copy)' },
    field('addSets', 'Sets'), field('addReps', 'Repetitions'),
    field('addLoadKg', 'Load (kg)'), field('addHoldSec', 'Hold (seconds)')
  ], remembered, 'Duplicate', async (rule) => {
    if (rule.addSets && !Number.isInteger(rule.addSets)) throw new Error('Sets must be a whole number.');
    await duplicateCycle(cycle, rule);
    await setSetting('progression', rule);
    toast('Copy created. You can edit it manually.');
    go(parentPath); // The list that now contains the copy.
  });
}
