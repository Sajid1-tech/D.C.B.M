const CACHE_NAME = 'drilling-cb-v3';
const APP_SCOPE = self.registration.scope;
const APP_URL = new URL(APP_SCOPE);
const INDEX_URL = new URL('index.html', APP_URL).href;

const CORE_FILES = [
  APP_URL.href,
  INDEX_URL,
  new URL('manifest.webmanifest', APP_URL).href
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith('drilling-cb-') &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (
    url.origin !== APP_URL.origin ||
    !url.pathname.startsWith(APP_URL.pathname)
  ) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }

        return response;
      } catch (_) {
        return (
          await caches.match(request) ||
          await caches.match(INDEX_URL) ||
          new Response('Offline page unavailable', {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8'
            }
          })
        );
      }
    })());

    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);

    if (cached) return cached;

    try {
      const response = await fetch(request);

      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }

      return response;
    } catch (_) {
      return new Response('', {
        status: 504,
        statusText: 'Offline'
      });
    }
  })());
});
