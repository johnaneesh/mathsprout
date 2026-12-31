const CACHE = 'mathsprout-v11.1.0';
const ASSETS = [
  './', './index.html', './styles.css', './app.js',
  './phase2.css', './phase2.js',
  './phase3.css', './phase3.js',
  './phase4.css?v=16', './phase4.js?v=16',
  './install.css?v=17', './install.js?v=17',
  './funzone.css?v=18', './funzone.js?v=18',
  './manifest.json', './icons/icon-192.svg', './icons/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => response)
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503 });
        });
    })
  );
});
