import { h } from '../../ui/dom.js';
import { emptyState } from '../../ui/components.js';
import { page, linkCard } from '../../ui/page.js';
import { go } from '../../ui/nav.js';
import { listExercises, getImage } from '../../data/repositories/exercises.js';
import { imageUrl } from '../../data/images.js';
import { join } from '../../domain/format.js';
import { MUSCLES, PATTERNS, EQUIPMENT, LEVELS } from '../../domain/options.js';
import { exerciseForm } from './exercise-form.js';

// Remembered while the app is open.
const filters = { search: '', order: 'az', muscle: '', pattern: '', equipment: '', level: '' };

/** Exercises screen. CUSTOMIZE: edit the words between the quotes. */
export function exercisesScreen([id] = []) {
  return id ? exerciseForm(id) : exerciseList();
}

async function exerciseList() {
  const exercises = await listExercises();
  const pictures = new Map(await Promise.all(exercises.map(async (item) => {
    const blob = await getImage(item.imageId);
    return [item.id, blob && imageUrl(blob)];
  })));
  const results = h('div', { class: 'stack' });

  const draw = () => {
    const text = filters.search.toLowerCase();
    const found = exercises.filter((item) =>
      item.name.toLowerCase().includes(text)
      && (!filters.muscle || item.muscles.includes(filters.muscle))
      && (!filters.pattern || item.pattern === filters.pattern)
      && (!filters.equipment || item.equipment.includes(filters.equipment))
      && (!filters.level || item.level === filters.level));
    if (filters.order === 'za') found.reverse();
    results.replaceChildren(
      h('p', { class: 'muted' }, `${found.length} of ${exercises.length} exercises`),
      ...found.map((item) => linkCard(`exercises/${item.id}`, item.name,
        join(item.muscles.join(', '), item.pattern, item.level), pictures.get(item.id))));
  };

  const select = (key, label, options) => {
    const element = h('select', {
      'aria-label': label,
      onChange: () => { filters[key] = element.value; draw(); }
    }, ...options.map(([value, text]) => h('option', { value }, text)));
    element.value = filters[key];
    return element;
  };
  const filterBy = (key, label, list) =>
    select(key, label, [['', `${label}: all`], ...list.map((value) => [value, value])]);

  const search = h('input', {
    type: 'search', placeholder: 'Search by name', 'aria-label': 'Search by name', value: filters.search,
    onInput: () => { filters.search = search.value; draw(); }
  });

  const content = exercises.length
    ? [search,
      select('order', 'Order', [['az', 'Name A–Z'], ['za', 'Name Z–A']]),
      h('details', {}, h('summary', {}, 'Filters'), h('div', { class: 'stack' },
        filterBy('muscle', 'Muscle', MUSCLES),
        filterBy('pattern', 'Pattern', PATTERNS),
        filterBy('equipment', 'Equipment', EQUIPMENT),
        filterBy('level', 'Level', LEVELS))),
      results]
    : [emptyState('Your library is empty', 'Seems Hermess is being really lazy lol')];
  if (exercises.length) draw();

  return page({ heading: 'Exercises', action: ['Add exercise', () => go('exercises/new')] }, ...content);
}
