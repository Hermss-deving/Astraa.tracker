import { h } from '../../ui/dom.js';
import { title, button } from '../../ui/components.js';

/** Plans screen. CUSTOMIZE: edit the words between the quotes. */
export function plansScreen() {
  return h('section', { class: 'has-bottom-action' },
    title('Training Plans'),
    h('div', { class: 'plans-message' },
      h('h2', {}, "No plans yet"),
      h('p', {}, "Seems Hermess is being lazy")),
    h('div', { class: 'bottom-action' },
      button('Add plan', () => {})));
}
