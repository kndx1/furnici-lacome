// Păstrează jocul pe telefon ca să meargă și fără internet.
// Arată imediat ce e salvat, apoi aduce în fundal versiunea nouă (dacă există).
const CACHE = 'furnici-v1.1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const saved = await cache.match(e.request, { ignoreSearch: true });
      const fresh = fetch(e.request)
        .then(r => { if (r && (r.ok || r.type === 'opaque')) cache.put(e.request, r.clone()); return r; })
        .catch(() => saved);
      return saved || fresh;
    })
  );
});
