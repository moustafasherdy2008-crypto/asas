/* أساس — offline cache */
const CACHE = 'asas-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/style.css', 'css/fonts.css',
  'css/fonts/baloo-arabic.woff2', 'css/fonts/baloo-latin.woff2', 'css/fonts/baloo-latin-ext.woff2',
  'css/fonts/cairo-arabic.woff2', 'css/fonts/cairo-latin.woff2', 'css/fonts/cairo-latin-ext.woff2',
  'js/content.js', 'js/quiz.js', 'js/audio.js', 'js/app.js',
  'img/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/icon-maskable-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
