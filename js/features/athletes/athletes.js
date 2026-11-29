import { h } from '../../ui/dom.js';
import { title, emptyState } from '../../ui/components.js';

/** Athletes screen. CUSTOMIZE: edit the words between the quotes. */
export function athletesScreen() {
  return h('section', {},
    title('Athletes'),
    emptyState('No profiles yet', 'Athlete profiles arrive after the exercise library.'));
}
