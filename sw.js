const CACHE_NAME = 'personal-hub-v33';
const KEEP_CACHE_PREFIXES = ['ph-dict-ext-'];
const IMMUTABLE_DATA = ['/wiki-db.json', '/dict-core.json', '/data/wiki-extra.json', '/data/leisure-db.json', '/data/cheats.json'];
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './hub-v48.js',
  './hub-v49.js',
  './hub-v50.js',
  './manifest.json',
  './icon.png',
  './apple-touch-icon.png',
  './wiki-db.json',
  './dict-core.json',
  './data/wiki-extra.json',
  './data/leisure-db.json',
  './data/cheats.json',
  './modules/sandbox3d.js',
  './modules/games.js',
  './modules/leisure.js',
  './modules/pcb3d.js',
  './modules/maps-metro.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && !KEEP_CACHE_PREFIXES.some((p) => key.startsWith(p)))
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Instant offline-first navigation with background refresh (Stale-While-Revalidate)
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = (await cache.match('./index.html', { ignoreSearch: true })) ||
                       (await cache.match('./', { ignoreSearch: true }));
        const netPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put('./index.html', response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(netPromise);
          return cached;
        }
        const netResp = await netPromise;
        return netResp || new Response('Офлайн-кэш ещё не готов. Открой приложение один раз с интернетом.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Pure Cache-First for heavy immutable JSON databases (refreshed on CACHE_NAME bump)
  if (IMMUTABLE_DATA.some((p) => url.pathname.endsWith(p))) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const netResp = await fetch(request).catch(() => null);
        if (netResp && netResp.ok) cache.put(request, netResp.clone());
        return netResp || Response.error();
      })
    );
    return;
  }

  // Cache-First with background update for same-origin static assets & lazy modules
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const netPromise = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(netPromise);
        return cached;
      }
      return (await netPromise) || Response.error();
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
