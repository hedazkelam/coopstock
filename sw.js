const CACHE_NAME = 'coopstock-pwa-v8.3.0';
const APP_SHELL = [
  './',
  './index.html',
  './landing.html',
  './privacy.html',
  './manifest.json',
  './css/themes.css',
  './css/base.css',
  './css/layout-responsive.css',
  './css/modules.css',
  './js/01-core-db.js',
  './js/02-ui-boot.js',
  './js/03-entry-media.js',
  './js/04-warehouse-fifo.js',
  './js/05-history-crm.js',
  './js/06-reports-canvas.js',
  './js/07-workers-module.js',
  './js/08-cloud-auth-pro.js',
  './js/09-i18n-smart-tools.js',
  './js/10-multiselect-pwa.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './icon-monochrome-192.png',
  './icon-monochrome-512.png',
  './icon-monochrome.svg',
  './coopstock-logo-vector.svg',
  './apple-touch-icon.png',
  './logo.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => cached || new Response('', { status: 200 }));
      })
    );
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html', { ignoreSearch: true }).then((cached) => {
        const bgFetch = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
            }
            return res;
          })
          .catch(() => cached || caches.match('./', { ignoreSearch: true }));
        return cached || bgFetch;
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const networkFetch = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
