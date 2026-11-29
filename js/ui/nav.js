/** Moving between screens. */
export const go = (path) => { location.hash = `#/${path}`; };

/** Like go, but the Back button will not return to the current screen. */
export const replace = (path) => location.replace(`#/${path}`);

/** Draws the current screen again. */
export const refresh = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
