import { h } from '../../ui/dom.js';
import { confirmDialog } from '../../ui/components.js';
import { page, infoCard, linkCard, buttonRow } from '../../ui/page.js';
import { go, replace } from '../../ui/nav.js';
import { getPlan, listCycles, deletePlan } from '../../data/repositories/plans.js';
import { getAthlete } from '../../data/repositories/athletes.js';
import { formatDay, ageFrom, join } from '../../domain/format.js';
import { addCycle, cycleList } from './cycle-actions.js';

/** Overview of one plan: athlete, blueprint and macrocycles. */
export async function planPage(id) {
  const plan = await getPlan(id);
  if (!plan) throw new Error('This plan no longer exists.');
  const athlete = await getAthlete(plan.athleteId);
  const macros = (await listCycles(id)).filter((cycle) => cycle.level === 'macro');

  return page({
    heading: plan.name, back: ['plans', 'Plans'],
    action: ['Add macrocycle', () => addCycle(id, null, 'macro', macros.length)]
  },
  athlete && linkCard(`athletes/${athlete.id}`, athlete.name, join(
    athlete.experience,
    ageFrom(athlete.birthDate) != null && `${ageFrom(athlete.birthDate)} years`,
    athlete.heightCm != null && `${athlete.heightCm} cm`,
    athlete.weightKg != null && `${athlete.weightKg} kg`)),
  infoCard('Blueprint', [
    ['Start', formatDay(plan.startDate)], ['Months', plan.durationMonths],
    ['Objective', plan.objective], ['Goals', plan.goals], ['Injuries', plan.injuries],
    ['Keep in mind', plan.considerations], ['Notes', plan.notes]]),
  buttonRow(['Edit blueprint', () => go(`plans/${id}/edit`)], ['Delete plan', async () => {
    const confirmed = await confirmDialog({ heading: 'Delete plan?', message: `"${plan.name}" and all its cycles will be removed.`, confirmLabel: 'Delete' });
    if (!confirmed) return;
    await deletePlan(id);
    replace('plans');
  }]),
  h('h2', {}, 'Roadmap'),
  ...(macros.length ? cycleList(macros) : [h('p', { class: 'muted' }, 'Add your first macrocycle.')]));
}
