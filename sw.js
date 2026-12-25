const CACHE_NAME = 'personal-hub-v30';
const KEEP_CACHE_PREFIXES = ['ph-dict-ext-'];
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './hub-v48.js',
  './manifest.json',
  './icon.png',
  './wiki-db.json',
  './dict-core.json',
  './dict-40k.json'
];

self.addEventListener('install', (event) => {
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

  // Cache-First with background update for same-origin static assets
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
