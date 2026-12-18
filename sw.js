/* Mika Tools service worker: cache app shell, runtime-cache tool pages. */
const CACHE = 'mika-tools-v3';
const SHELL = [
  './', 'index.html', 'qrcode.html', 'password.html', 'privacy.html', 'terms.html', '404.html',
  'favicon.svg', 'manifest.webmanifest',
  'assets/style.css', 'assets/icons.js', 'assets/icons.svg', 'assets/logo.svg', 'assets/core.js', 'assets/home.js', 'assets/tools-data.js',
  'assets/tools-image.js', 'assets/tools-text.js', 'assets/tools-calc.js',
  'assets/tools-dev.js', 'assets/tools-extra.js', 'assets/i18n.js',
  'assets/icon-192.png', 'assets/icon-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // never cache third-party (CDN libs, speed test)
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const network = fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit);
      return hit || network;
    })
  );
});
