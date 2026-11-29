import { h } from '../../ui/dom.js';
import { title, emptyState, button } from '../../ui/components.js';

/** Athletes screen. CUSTOMIZE: edit the words between the quotes. */
export function athletesScreen() {
  return h('section', { class: 'has-bottom-action' },
    title('Athletes'),
    emptyState('No profiles yet', 'Athlete profiles arrive after the exercise library.'),
    h('div', { class: 'bottom-action' },
      button('Add profile', () => {})));
}
