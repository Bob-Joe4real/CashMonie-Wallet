const CACHE_NAME = 'aurora-v1';
const ASSETS = [
  './',
  './index.html',
  './home.html',
  './app.js',
  './manifest.json',
  './CM Logo.jpg',
  './receipt.html',
  './history.html',
  './airtime.html',
  './data.html',
  './transfer.html'
  './game.html'
];

// Install Service Worker
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log("Aurora Vault: Caching Core Assets");
        return cache.addAll(ASSETS);
      })
      .then(() => self.skipWaiting()) // Forces the new version to activate immediately
  );
});

// Activate: Cleans up old caches if you update the app
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
});

// Fetching: Serving from cache for speed
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request);
    })
  );
});
