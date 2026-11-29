import { h } from '../../ui/dom.js';
import { button, confirmDialog } from '../../ui/components.js';
import { page, linkCard, run } from '../../ui/page.js';
import { openDialog } from '../../ui/dialogs.js';
import { go } from '../../ui/nav.js';
import { listPlans } from '../../data/repositories/plans.js';
import { listAthletes } from '../../data/repositories/athletes.js';
import { join, formatDay } from '../../domain/format.js';
import { planForm } from './plan-form.js';
import { planPage } from './plan-page.js';
import { cyclePage } from './cycle-page.js';
import { sessionPage } from './session-page.js';

/** Plans screen and everything inside it. */
export function plansScreen([first, second] = []) {
  if (first === 'new') return planForm(first);
  if (first === 'cycle') return cyclePage(second);
  if (first === 'session') return sessionPage(second);
  if (first) return second === 'edit' ? planForm(first) : planPage(first);
  return planList();
}

/** Pop-up with the two kinds of plan. */
function choosePlanType() {
  return openDialog('Create new plan', (close) => h('div', { class: 'stack' },
    button('Season plan', () => run(async () => {
      close();
      if ((await listAthletes()).length) { go('plans/new'); return; }
      const create = await confirmDialog({ heading: 'Profile needed', message: 'A plan belongs to an athlete. Create a profile first.', confirmLabel: 'Create profile' });
      if (create) go('athletes/new');
    })),
    h('p', { class: 'muted' }, 'Macrocycles, mesocycles and microcycles.'),
    h('button', { type: 'button', class: 'button', disabled: true }, 'On demand'),
    h('p', { class: 'muted' }, 'Daily workouts based on your history. Available after workout logging is built.')));
}

async function planList() {
  const [plans, athletes] = await Promise.all([listPlans(), listAthletes()]);
  const content = plans.length
    ? plans.map((plan) => linkCard(`plans/${plan.id}`, plan.name, join(
      athletes.find((item) => item.id === plan.athleteId)?.name,
      'Season', formatDay(plan.startDate))))
    // CUSTOMIZE: the message shown when there are no plans.
    : [h('div', { class: 'plans-message' },
      h('h2', {}, "No plans yet"),
      h('p', {}, "Seems Hermess is being lazy"))];

  // CUSTOMIZE: screen title and button text.
  return page({ heading: 'Training Plans', action: ['Add plan', choosePlanType] }, ...content);
}
