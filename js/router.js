import { h } from './ui/dom.js';
import { title, emptyState, button } from './ui/components.js';
import { releaseImageUrls } from './data/images.js';

/**
 * Shows the screen that matches the address. "#/exercises/abc" calls the
 * "exercises" screen with ['abc']. A screen returns an element (it may be async).
 *
 * @param {Record<string, (params: string[]) => (Node | Promise<Node>)>} routes
 * @param {string} fallback Route used when the address is unknown.
 */
export function startRouter(routes, fallback) {
  const screen = document.getElementById('screen');
  let latest = 0;
  let shownHash = null;

  async function render() {
    const [requested, ...params] = location.hash.replace(/^#\//, '').split('/');
    const known = Object.hasOwn(routes, requested);
    const name = known ? requested : fallback;
    const ticket = ++latest;
    const hash = location.hash;

    document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
    document.querySelectorAll('.nav__link').forEach((link) => {
      if (link.getAttribute('href') === `#/${name}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    releaseImageUrls();
    let content;
    try {
      content = await routes[name](known ? params : []);
    } catch (error) {
      console.error(error);
      content = h('div', { class: 'stack' },
        title('Something went wrong'),
        emptyState('This screen could not open', error.message),
        button('Try again', render));
    }
    if (ticket !== latest) return; // The user already moved to another screen.
    screen.replaceChildren(content);
    if (hash !== shownHash) { // Keep the scroll position when only refreshing.
      window.scrollTo(0, 0);
      screen.focus({ preventScroll: true });
    }
    shownHash = hash;
  }

  window.addEventListener('hashchange', render);
  render();
}
