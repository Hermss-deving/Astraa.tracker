/**
 * Small helper to build HTML elements from JavaScript.
 * Text is always inserted as plain text, so typed content can never run as code.
 *
 * Example: h('p', { class: 'muted' }, 'Hello')
 *
 * @param {string} tag
 * @param {Record<string, unknown>} [attributes] Names starting with "on" add event listeners.
 * @param {...(Node|string|null|undefined|false)} children
 * @returns {HTMLElement}
 */
export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (name.startsWith('on') && typeof value === 'function') {
      element.addEventListener(name.slice(2).toLowerCase(), value);
    } else {
      element.setAttribute(name, value === true ? '' : String(value));
    }
  }
  element.append(...children.filter((child) => child || child === ''));
  return element;
}
