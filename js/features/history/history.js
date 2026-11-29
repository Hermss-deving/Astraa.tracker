import { h } from '../../ui/dom.js';
import { title, emptyState } from '../../ui/components.js';

/** History screen. CUSTOMIZE: edit the words between the quotes. */
export function historyScreen() {
  return h('section', {},
    title('History'),
    emptyState('No workouts yet', 'Your logged sessions will appear here.'));
}
