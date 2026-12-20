/* Sleepy 2048 - service worker (offline support + installability).
 * The build (scripts/build.mjs) replaces __VERSION__ and __ASSETS__ in dist/sw.js,
 * so every deploy gets a fresh cache and the full file list is cached for offline play.
 * Strategy: everything is cache-first from this version's own cache, so files of two versions never mix.
 * A new version downloads in the background and waits until the player taps "Refresh".
 */
const VERSION = '__VERSION__';
const CACHE = 'sleepy-2048-' + VERSION;
const ASSETS = __ASSETS__;

// cache: 'reload' skips the browser's HTTP cache, which may still hold files of the previous version.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sleepy-2048-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Opening the game always uses this version's own page, so the page, code and styles match.
  const path = new URL(req.url).pathname;
  const scope = new URL('./', self.location).pathname;
  const isGame = req.mode === 'navigate' && (path === scope || path === scope + 'index.html');

  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(isGame ? './index.html' : req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic' && req.mode !== 'navigate') cache.put(req, res.clone());
    return res;
  }));
});
