/** Building blocks shared by the screens. */
import { h } from './dom.js';
import { title, button, toast } from './components.js';

/** Runs an action and shows its error message if it fails. */
export async function run(action) {
  try {
    await action();
  } catch (error) {
    console.error(error);
    toast(error.message || 'Something went wrong.');
  }
}

/**
 * A screen with a title, an optional back link and an optional main button.
 * @param {{heading: string, back?: [string, string], action?: [string, () => unknown]}} options
 * @param {...(Node|null|false)} children
 */
export function page({ heading, back, action }, ...children) {
  return h('section', { class: action ? 'stack has-bottom-action' : 'stack' },
    back && h('a', { class: 'back', href: `#/${back[0]}` }, `‹ ${back[1]}`),
    title(heading),
    ...children,
    action && h('div', { class: 'bottom-action' }, button(action[0], () => run(action[1]))));
}

/** Tappable row that opens another screen. */
export function linkCard(path, heading, details, imageUrl) {
  return h('a', { class: 'card link-card', href: `#/${path}` },
    imageUrl && h('img', { class: 'link-card__image', src: imageUrl, alt: '' }),
    h('div', { class: 'link-card__text' },
      h('h2', {}, heading),
      details && h('p', { class: 'muted' }, details)));
}

/** Card listing "label: value" lines. Empty values are skipped. */
export function infoCard(heading, rows) {
  const filled = rows.filter(([, value]) => value !== null && value !== undefined && value !== '');
  return h('div', { class: 'card' },
    h('h2', {}, heading),
    filled.length
      ? h('dl', { class: 'info' }, ...filled.flatMap(([label, value]) =>
        [h('dt', {}, label), h('dd', {}, String(value))]))
      : h('p', { class: 'muted' }, 'Nothing added yet.'));
}

/** Row of smaller buttons. @param {...[string, () => unknown]} actions */
export function buttonRow(...actions) {
  return h('div', { class: 'row' },
    ...actions.map(([label, action]) => button(label, () => run(action), { secondary: true })));
}
