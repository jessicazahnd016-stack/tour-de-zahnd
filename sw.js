// Offline support: the whole app is cached so it works on rides without signal.
// Bump VERSION whenever you change any file, so phones pick up the update.
const VERSION = 'tdz-v1';
const ASSETS = [
  './', 'index.html', 'styles.css', 'app.js', 'cards.js', 'config.js', 'db.js', 'manifest.webmanifest',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...Array.from({ length: 11 }, (_, i) => `img/card${String(i + 1).padStart(2, '0')}.jpg`),
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).catch(() =>
      req.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});
