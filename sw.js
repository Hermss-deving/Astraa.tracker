/**
 * Service worker: keeps a copy of the app so it opens without internet.
 * Strategy "network first": when online you always get your latest edits;
 * when offline you get the saved copy.
 */
const CACHE_PREFIX = 'astrac-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;

// IMPORTANT: when you add a new file to the app, add it to this list too.
const APP_FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'css/tokens.css',
  'css/base.css',
  'css/components.css',
  'js/app.js',
  'js/router.js',
  'js/data/schema.js',
  'js/data/db.js',
  'js/data/backup.js',
  'js/data/repositories/settings.js',
  'js/ui/dom.js',
  'js/ui/components.js',
  'js/ui/install.js',
  'js/features/plans/plans.js',
  'js/features/exercises/exercises.js',
  'js/features/history/history.js',
  'js/features/athletes/athletes.js',
  'js/features/settings/settings.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES.map((file) => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(networkFirst(request));
});

/** @param {Request} request */
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request.url, { cache: 'no-cache' });
    if (response.ok) {
      await cache.put(request, response.clone()).catch(() => {});
      return response;
    }
    return (await cache.match(request, { ignoreSearch: true })) ?? response;
  } catch (error) {
    const saved = await cache.match(request, { ignoreSearch: true })
      ?? (request.mode === 'navigate' ? await cache.match('index.html') : undefined);
    if (saved) return saved;
    throw error;
  }
}
