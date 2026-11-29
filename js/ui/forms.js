/** Builds forms from a simple list of fields. */
import { h } from './dom.js';

/**
 * @typedef {object} Field
 * @property {string} [name] Where the answer is stored.
 * @property {string} label Text shown to the user.
 * @property {'heading'|'text'|'number'|'date'|'url'|'textarea'|'select'|'multi'} [type]
 * @property {Array<string | [string, string]>} [options] For "select" and "multi".
 * @property {boolean} [required]
 * @property {number} [min]
 * @property {number} [max]
 */

const pair = (option) => (Array.isArray(option) ? option : [option, option]);

/** Creates one field and returns its element plus a way to read its value. */
function createField(field, value) {
  const { type = 'text', label, name, required, min, max, options = [] } = field;
  if (type === 'heading') return { element: h('h2', { class: 'form__heading' }, label) };

  if (type === 'multi') {
    const boxes = options.map(pair).map(([key, text]) => {
      const input = h('input', { type: 'checkbox', value: key, checked: value?.includes(key) });
      return { input, element: h('label', { class: 'chip' }, input, h('span', {}, text)) };
    });
    return {
      element: h('fieldset', { class: 'field' }, h('legend', {}, label),
        h('div', { class: 'chips' }, ...boxes.map((box) => box.element))),
      read: () => boxes.filter((box) => box.input.checked).map((box) => box.input.value)
    };
  }

  let input;
  if (type === 'textarea') {
    input = h('textarea', { name, rows: 3, required, maxlength: 4000 }, value ?? '');
  } else if (type === 'select') {
    input = h('select', { name, required },
      h('option', { value: '' }, '—'),
      ...options.map(pair).map(([key, text]) => h('option', { value: key }, text)));
    input.value = value ?? '';
  } else {
    input = h('input', {
      name, type, required, min, max,
      step: type === 'number' ? 'any' : null,
      inputmode: type === 'number' && !(min < 0) ? 'decimal' : null,
      maxlength: type === 'text' || type === 'url' ? 300 : null,
      value: value ?? null
    });
  }
  return {
    element: h('label', { class: 'field' }, h('span', {}, required ? `${label} *` : label), input),
    read: () => {
      if (type === 'number') return input.value === '' ? null : Number(input.value);
      return input.value.trim();
    }
  };
}

/**
 * @param {Field[]} fields
 * @param {Record<string, any>} values Starting values.
 * @param {{submitLabel: string, onSubmit: (values: any) => unknown, extra?: Node[]}} options
 */
export function buildForm(fields, values, { submitLabel, onSubmit, extra = [] }) {
  const created = fields.map((field) => ({ field, ...createField(field, values[field.name]) }));
  const submit = h('button', { type: 'submit', class: 'button' }, submitLabel);
  // Shown inside the form, so it is also visible inside pop-ups.
  const error = h('p', { class: 'form__error', role: 'alert' });
  return h('form', {
    class: 'stack',
    onSubmit: async (event) => {
      event.preventDefault();
      const result = Object.fromEntries(
        created.filter((item) => item.read).map((item) => [item.field.name, item.read()]));
      error.textContent = '';
      submit.disabled = true; // Stops double taps from saving twice.
      try {
        const empty = fields.find((field) => field.required && (result[field.name] === '' || result[field.name] === null));
        if (empty) throw new Error(`Please fill in "${empty.label}".`);
        await onSubmit(result);
      } catch (problem) {
        console.warn(problem);
        error.textContent = problem.message || 'Something went wrong.';
        error.scrollIntoView({ block: 'nearest' });
      } finally {
        submit.disabled = false;
      }
    }
  }, ...created.map((item) => item.element), ...extra, error, submit);
}
