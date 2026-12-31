const CACHE = 'mathsprout-v11.6.0';
const CACHE = 'mathsprout-v20';
const ASSETS = [
  './', './index.html', './styles.css', './app.js',
  './phase2.css', './phase2.js',
  './phase3.css', './phase3.js',
  './phase4.css', './phase4.js',
  './install.css', './install.js',
  './funzone.css', './funzone.js',
  './funzone2.css', './funzone2.js',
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
