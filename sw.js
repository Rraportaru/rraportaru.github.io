const CACHE_NAME = 'ai-governance-practice-v8';
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './questions.js',
  './document-questions.js',
  './governance-questions.js',
  './achievements.js',
  './app.js',
  './manifest.webmanifest',
  './app-icon.svg',
  './apple-touch-icon.png',
  './app-icon-192.png',
  './app-icon-512.png',
  './trophies/rabbit.svg',
  './trophies/chocolate-bar.svg',
  './trophies/tiramisu.svg',
  './trophies/chocolate-strawberry.svg',
  './trophies/runner-trophy.svg',
  './trophies/rose-plant.svg',
  './trophies/sunflower.svg',
  './trophies/santa.svg',
  './trophies/beach-sun.svg',
  './trophies/rocket.svg',
  './trophies/hummingbird.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('ai-governance-practice-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
