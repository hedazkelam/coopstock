const CACHE_NAME = 'coopstock-pwa-v8.10.10';
const APP_SHELL = [
  './',
  './index.html',
  './landing.html',
  './privacy.html',
  './manifest.json',
  './robots.txt',
  './sitemap.xml',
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Google Fonts: Cache-First with network fallback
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

  // Navigation (HTML): Network-First with separate cache keys for landing.html vs index.html
  if (req.mode === 'navigate') {
    const navKey = url.pathname.endsWith('landing.html')
      ? './landing.html'
      : (url.pathname.endsWith('privacy.html') ? './privacy.html' : './index.html');
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(navKey, copy));
          }
          return res;
        })
        .catch(() => caches.match(navKey, { ignoreSearch: true }).then((c) => c || caches.match('./index.html', { ignoreSearch: true })))
    );
    return;
  }

  // Same-origin JS/CSS/JSON/HTML: Network-First to prevent mixed-version script errors (e.g. renderSettings)
  if (url.origin === self.location.origin) {
    const isCodeOrDoc = /\.(html|js|css|json|xml|txt)(\?.*)?$/i.test(url.pathname) || url.pathname.endsWith('/');
    if (isCodeOrDoc) {
      event.respondWith(
        fetch(req, { cache: 'no-cache' })
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => caches.match(req, { ignoreSearch: true }))
      );
      return;
    }

    // Static icons & SVGs: Cache-First with background refresh
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
