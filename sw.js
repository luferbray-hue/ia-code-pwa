// Service Worker — cachea el "app shell" para instalar y funcionar offline.
// Las llamadas a las APIs de IA NUNCA se cachean (network-only): siempre van a la red.
const CACHE = 'multiai-code-v8';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './sync.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Solo manejamos GET del mismo origen (el app shell).
  // Cualquier petición a APIs externas (Gemini, OpenRouter, etc.) pasa directo a la red.
  if (req.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // Estrategia: cache-first con actualización en segundo plano (stale-while-revalidate).
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
