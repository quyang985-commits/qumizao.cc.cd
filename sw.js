const CACHE = 'mizao-english-v3';
const ASSETS = [
  './', './index.html', './app.js', './style.css', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png'
];
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    url.search = '';
    if (url.href === new URL('./index.html', self.registration.scope).href) {
      url.pathname = new URL(self.registration.scope).pathname;
    }
  }
  if (!urls.has(url.href)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected && !new URL(request.url).search) {
        const cache = await caches.open(CACHE);
        await cache.put(url.href, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const saved = await caches.match(url.href, { cacheName: CACHE });
      if (saved) return saved;
      throw error;
    }
  })());
});
