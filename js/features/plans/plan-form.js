import { toast } from '../../ui/components.js';
import { page } from '../../ui/page.js';
import { buildForm } from '../../ui/forms.js';
import { replace } from '../../ui/nav.js';
import { getPlan, savePlan } from '../../data/repositories/plans.js';
import { listAthletes } from '../../data/repositories/athletes.js';
import { today } from '../../domain/format.js';

const text = (name, label) => ({ name, label, type: 'textarea' });

/** The plan's blueprint: create ("new") or edit. */
export async function planForm(id) {
  const athletes = await listAthletes();
  const plan = id === 'new' ? { startDate: today(), durationMonths: 3 } : await getPlan(id);
  if (!plan) throw new Error('This plan no longer exists.');
  const form = buildForm([
    { name: 'name', label: 'Plan name', required: true },
    { name: 'athleteId', label: 'Athlete', type: 'select', required: true, options: athletes.map((a) => [a.id, a.name]) },
    { name: 'startDate', label: 'Start date', type: 'date' },
    { name: 'durationMonths', label: 'Duration (months)', type: 'number', min: 0, required: true },
    { type: 'heading', label: 'Blueprint' },
    { ...text('objective', 'Main objective'), required: true },
    text('goals', 'Goals'),
    text('injuries', 'Injuries to correct'),
    text('considerations', 'Things to keep in mind'),
    text('notes', 'Notes')
  ], plan, {
    submitLabel: 'Save plan',
    onSubmit: async (values) => {
      if (values.durationMonths <= 0 || values.durationMonths > 60) throw new Error('Duration must be between 1 and 60 months.');
      const saved = { ...plan, ...values, type: 'season', id: plan.id ?? crypto.randomUUID() };
      await savePlan(saved);
      toast('Plan saved.');
      replace(`plans/${saved.id}`);
    }
  });
  form.noValidate = true;
  return page({
    heading: plan.id ? 'Edit blueprint' : 'New season plan',
    back: plan.id ? [`plans/${plan.id}`, plan.name] : ['plans', 'Plans']
  }, form);
}
