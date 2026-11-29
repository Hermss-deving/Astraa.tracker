import { h } from '../../ui/dom.js';
import { title, emptyState } from '../../ui/components.js';

/** Exercises screen. CUSTOMIZE: edit the words between the quotes. */
export function exercisesScreen() {
  return h('section', {},
    title('Exercises'),
    emptyState('Your library is empty', 'Seems Hermess is being really lazy lol'));
}
