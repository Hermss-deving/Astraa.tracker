/** Pop-up windows. */
import { h } from './dom.js';
import { button } from './components.js';
import { buildForm } from './forms.js';

/**
 * Opens a pop-up. "build" receives a close function and returns the content.
 * @returns {Promise<void>} Finishes when the pop-up closes.
 */
export function openDialog(heading, build) {
  return new Promise((resolve) => {
    const dialog = h('dialog', { class: 'dialog' });
    const close = () => dialog.close();
    dialog.append(h('div', { class: 'stack' },
      h('h2', {}, heading),
      build(close),
      button('Cancel', close, { secondary: true })));
    dialog.addEventListener('close', () => { dialog.remove(); resolve(); });
    document.body.append(dialog);
    dialog.showModal();
  });
}

/** A form inside a pop-up. It closes after saving succeeds. */
export function formDialog(heading, fields, values, submitLabel, onSubmit) {
  return openDialog(heading, (close) => buildForm(fields, values, {
    submitLabel,
    onSubmit: async (result) => { await onSubmit(result); close(); }
  }));
}
