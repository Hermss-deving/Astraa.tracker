import { h } from '../../ui/dom.js';
import { button, confirmDialog } from '../../ui/components.js';
import { page, infoCard, linkCard, buttonRow, run } from '../../ui/page.js';
import { go, replace } from '../../ui/nav.js';
import { getPlan, getCycle, listCycles, listSessions, saveSession, deleteCycle } from '../../data/repositories/plans.js';
import { LEVELS_OF_CYCLE } from '../../domain/options.js';
import { addCycle, editCycle, copyCycle, cycleList, cycleSummary } from './cycle-actions.js';

/** One row per day of a microcycle: open the training or turn a rest day into one. */
function dayList(cycle, plan, sessions) {
  return Array.from({ length: cycle.duration }, (_, index) => {
    const day = index + 1;
    const session = sessions.find((item) => item.day === day);
    if (session) {
      return linkCard(`plans/session/${session.id}`, `Day ${day}: ${session.name}`, `${session.items.length} exercise(s)`);
    }
    return h('div', { class: 'card line' },
      h('p', { class: 'muted' }, `Day ${day}: Rest`),
      button('Train', () => run(async () => {
        const created = { id: crypto.randomUUID(), planId: plan.id, cycleId: cycle.id, athleteId: plan.athleteId, day, name: 'Training', notes: '', items: [] };
        if ((await listSessions(cycle.id)).some((item) => item.day === day)) return;
        await saveSession(created);
        go(`plans/session/${created.id}`);
      }), { secondary: true }));
  });
}

/** A macrocycle, mesocycle or microcycle. */
export async function cyclePage(id) {
  const cycle = await getCycle(id);
  if (!cycle) throw new Error('This cycle no longer exists.');
  const [plan, all] = await Promise.all([getPlan(cycle.planId), listCycles(cycle.planId)]);
  const parent = all.find((item) => item.id === cycle.parentId);
  const back = parent ? [`plans/cycle/${parent.id}`, parent.name] : [`plans/${plan.id}`, plan.name];
  const childLevel = LEVELS_OF_CYCLE[cycle.level].child;
  const children = all.filter((item) => item.parentId === id);

  const content = childLevel
    ? (children.length ? cycleList(children) : [h('p', { class: 'muted' }, `No ${LEVELS_OF_CYCLE[childLevel].label.toLowerCase()}s yet.`)])
    : dayList(cycle, plan, await listSessions(id));

  return page({
    heading: cycle.name, back,
    action: childLevel && [`Add ${LEVELS_OF_CYCLE[childLevel].label.toLowerCase()}`, () => addCycle(plan.id, id, childLevel, children.length)]
  },
  h('p', { class: 'muted' }, cycleSummary(cycle)),
  (cycle.goal || cycle.notes) && infoCard('Focus', [['Objective', cycle.goal], ['Notes', cycle.notes]]),
  buttonRow(['Edit', () => editCycle(cycle)], ['Duplicate', () => copyCycle(cycle, back[0])], ['Delete', async () => {
    const confirmed = await confirmDialog({ heading: 'Delete cycle?', message: `"${cycle.name}" and everything inside will be removed.`, confirmLabel: 'Delete' });
    if (!confirmed) return;
    await deleteCycle(cycle);
    replace(back[0]);
  }]),
  h('h2', {}, childLevel ? `${LEVELS_OF_CYCLE[childLevel].label}s` : 'Training days'),
  ...content);
}
