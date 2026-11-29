import { h } from './dom.js';

/** Screen heading. @param {string} text */
export const title = (text) => h('h1', { class: 'title' }, text);

/** Box shown when a screen has no content. */
export function emptyState(heading, message) {
  return h('div', { class: 'card card--empty' },
    h('h2', {}, heading),
    h('p', { class: 'muted' }, message));
}

/**
 * @param {string} label
 * @param {(event: Event) => void} onClick
 * @param {{secondary?: boolean}} [options]
 */
export function button(label, onClick, { secondary = false } = {}) {
  return h('button', {
    type: 'button',
    class: secondary ? 'button button--secondary' : 'button',
    onClick
  }, label);
}

let toastTimer;

/** Short message at the bottom of the screen. @param {string} message */
export function toast(message) {
  const box = document.getElementById('toast');
  box.textContent = message;
  box.classList.add('toast--visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('toast--visible'), 4000);
}

/**
 * Asks the user to confirm an action.
 * @returns {Promise<boolean>} true only when the confirm button is pressed.
 */
export function confirmDialog({ heading, message, confirmLabel }) {
  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'dialog' });
    const close = (answer) => dialog.close(answer);
    dialog.append(h('div', { class: 'stack' },
      h('h2', {}, heading),
      h('p', {}, message),
      button(confirmLabel, () => close('yes')),
      button('Cancel', () => close('no'), { secondary: true })));
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
