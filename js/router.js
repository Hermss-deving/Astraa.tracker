import { h } from './ui/dom.js';
import { title, emptyState, button } from './ui/components.js';

/**
 * Shows the screen that matches the address, for example "#/exercises".
 * Each screen is a function that returns an element (it may be async).
 *
 * @param {Record<string, () => (Node | Promise<Node>)>} routes
 * @param {string} fallback Route used when the address is unknown.
 */
export function startRouter(routes, fallback) {
  const screen = document.getElementById('screen');
  let latest = 0;

  async function render() {
    const requested = location.hash.replace(/^#\//, '');
    const name = Object.hasOwn(routes, requested) ? requested : fallback;
    const ticket = ++latest;

    document.querySelectorAll('.nav__link').forEach((link) => {
      if (link.getAttribute('href') === `#/${name}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    let content;
    try {
      content = await routes[name]();
    } catch (error) {
      console.error(error);
      content = h('div', { class: 'stack' },
        title('Something went wrong'),
        emptyState('This screen could not open', error.message),
        button('Try again', render));
    }
    if (ticket !== latest) return; // The user already moved to another screen.
    screen.replaceChildren(content);
    window.scrollTo(0, 0);
    screen.focus({ preventScroll: true });
  }

  window.addEventListener('hashchange', render);
  render();
}
