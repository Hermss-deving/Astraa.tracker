import { h } from '../../ui/dom.js';
import { title } from '../../ui/components.js';

/** Plans screen. CUSTOMIZE: edit the words between the quotes. */
export function plansScreen() {
  return h('section', {},
    title('Training Plans'),
    h('div', { class: 'plans-message' },
      h('h2', {}, "No plans yet"),
      h('p', {}, "Seems Hermess is being lazy")));
}
