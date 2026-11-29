/** Remembers Chrome's install offer so the Settings screen can show a button. */
let installOffer = null;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installOffer = event;
  notify();
});

window.addEventListener('appinstalled', () => {
  installOffer = null;
  notify();
});

export const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches;
export const canInstall = () => installOffer !== null;

/** Calls the listener when the install state changes. Returns a function that stops it. */
export function onInstallChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function install() {
  if (!installOffer) return;
  const offer = installOffer;
  installOffer = null; // Chrome allows each offer to be used once.
  try {
    await offer.prompt();
  } finally {
    notify();
  }
}
