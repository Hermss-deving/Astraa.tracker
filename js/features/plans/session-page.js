import { h } from '../../ui/dom.js';
import { button, confirmDialog, toast } from '../../ui/components.js';
import { page, buttonRow, run } from '../../ui/page.js';
import { openDialog } from '../../ui/dialogs.js';
import { go, replace } from '../../ui/nav.js';
import { getSession, getCycle, saveSession, deleteSession } from '../../data/repositories/plans.js';
import { listExercises } from '../../data/repositories/exercises.js';

// CUSTOMIZE: the values planned for each exercise. [stored name, label, type]
const VALUES = [
  ['sets', 'Sets', 'number'], ['reps', 'Reps', 'number'], ['holdSec', 'Hold (s)', 'number'],
  ['loadKg', 'Load (kg)', 'number'], ['percent1rm', '% 1RM', 'number'], ['rpe', 'RPE', 'number'],
  ['rir', 'RIR', 'number'], ['tempo', 'Tempo', 'text'], ['restSec', 'Rest (s)', 'number'],
  ['superset', 'Superset', 'text'], ['notes', 'Notes', 'text']
];
const LIMITS = { rpe: 10, percent1rm: 150 };

/** Planning one training day. Every change is saved automatically. */
export async function sessionPage(id) {
  const session = await getSession(id);
  if (!session) throw new Error('This training no longer exists.');
  const [cycle, exercises] = await Promise.all([getCycle(session.cycleId), listExercises()]);
  const persist = () => run(() => saveSession(session));
  const list = h('div', { class: 'stack' });

  /** An input that writes its value into "target[key]". */
  const input = (target, key, label, type) => {
    const element = h('input', {
      type, value: target[key] ?? null, min: type === 'number' ? 0 : null,
      max: LIMITS[key], step: type === 'number' ? 'any' : null,
      inputmode: type === 'number' ? 'decimal' : null, maxlength: type === 'text' ? 300 : null,
      onChange: () => {
        if (type !== 'number') target[key] = element.value.trim();
        else if (element.value === '') target[key] = null;
        else {
          const value = Number(element.value);
          if (value < 0 || value > (LIMITS[key] ?? 100000)) {
            toast(`Check "${label}".`);
            element.value = target[key] ?? '';
            return;
          }
          target[key] = value;
        }
        persist();
      }
    });
    return h('label', { class: 'field' }, h('span', {}, label), element);
  };

  const move = (index, step) => {
    const [item] = session.items.splice(index, 1);
    session.items.splice(index + step, 0, item);
    draw();
    persist();
  };

  function draw() {
    list.replaceChildren(...session.items.map((item, index) => {
      const exercise = exercises.find((entry) => entry.id === item.exerciseId);
      const hidden = exercise?.tracking === 'hold' ? 'reps' : 'holdSec';
      const arrow = (label, step) => h('button', {
        type: 'button', class: 'button button--secondary',
        disabled: !session.items[index + step], onClick: () => move(index, step)
      }, label);
      return h('div', { class: 'card' },
        h('h2', {}, `${index + 1}. ${exercise?.name ?? 'Missing exercise'}`),
        h('div', { class: 'grid' }, ...VALUES.filter(([key]) => key !== hidden)
          .map(([key, label, type]) => input(item, key, label, type))),
        h('div', { class: 'row' }, arrow('Up', -1), arrow('Down', 1),
          button('Remove', () => run(async () => {
            if (!await confirmDialog({ heading: 'Remove exercise?', message: exercise?.name ?? '', confirmLabel: 'Remove' })) return;
            session.items.splice(session.items.indexOf(item), 1);
            draw();
            await saveSession(session);
          }), { secondary: true })));
    }));
    if (!session.items.length) list.append(h('p', { class: 'muted' }, 'No exercises yet.'));
  }

  const pickExercise = () => {
    if (!exercises.length) { toast('Create an exercise first.'); go('exercises/new'); return undefined; }
    return openDialog('Add exercise', (close) => {
      const results = h('div', { class: 'stack' });
      const search = h('input', { type: 'search', placeholder: 'Search by name', 'aria-label': 'Search by name', onInput: () => show() });
      const show = () => results.replaceChildren(...exercises
        .filter((entry) => entry.name.toLowerCase().includes(search.value.toLowerCase()))
        .map((entry) => button(entry.name, () => {
          const hold = entry.tracking === 'hold';
          session.items.push({ exerciseId: entry.id, sets: 3, reps: hold ? null : 8, holdSec: hold ? 20 : null,
            loadKg: null, percent1rm: null, rpe: null, rir: null, tempo: '', restSec: 90, superset: '', notes: '' });
          close();
          draw();
          persist();
        }, { secondary: true })));
      show();
      return h('div', { class: 'stack' }, search, results);
    });
  };

  draw();
  const back = [`plans/cycle/${cycle.id}`, cycle.name];
  return page({ heading: `Day ${session.day}`, back, action: ['Add exercise', pickExercise] },
    h('p', { class: 'muted' }, 'Changes are saved automatically.'),
    input(session, 'name', 'Training name', 'text'),
    input(session, 'notes', 'Notes for this day', 'text'),
    list,
    buttonRow(['Delete training', async () => {
      const confirmed = await confirmDialog({ heading: 'Delete training?', message: `Day ${session.day} becomes a rest day.`, confirmLabel: 'Delete' });
      if (!confirmed) return;
      await deleteSession(id);
      replace(back[0]);
    }]));
}
