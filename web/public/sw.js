const CACHE_NAME = 'asgari-home-shell-v3';
const APP_BASE = self.registration.scope;
const INDEX_URL = new URL('index.html', APP_BASE).toString();
const MANIFEST_URL = new URL('manifest.webmanifest', APP_BASE).toString();
const APP_SHELL = [APP_BASE, INDEX_URL, MANIFEST_URL];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok && event.request.mode === 'navigate') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(INDEX_URL, copy));
      }
      return response;
    }).catch(() =>
      caches.match(event.request).then(hit => hit || caches.match(INDEX_URL))
    )
  );
});
