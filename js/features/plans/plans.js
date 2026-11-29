import { h } from '../../ui/dom.js';
import { title, emptyState } from '../../ui/components.js';

/** Plans screen. CUSTOMIZE: edit the words between the quotes. */
export function plansScreen() {
  return h('section', {},
    title('Training plans'),
    emptyState('No plans yet', 'Season and on demand planning will be added after the exercise library and profiles.'));
}
