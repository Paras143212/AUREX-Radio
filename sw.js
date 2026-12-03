const CACHE_NAME = 'pax-radio-v9'; // Bumped to v9 for PAX rebrand and new image
const urlsToCache = [
  './index.html',
  './App%20image.png'
];

// 1. Install Service Worker and Cache Files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting(); // Force the new update to apply immediately
});

// 2. Activate Service Worker and Delete Old Caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Deleting old cache version:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim(); // Take control of open pages immediately
});

// 3. Fetch Data (Serve from Cache if available, otherwise use Network)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached response if found, otherwise fetch from the internet
        return response || fetch(event.request);
      })
  );
});
