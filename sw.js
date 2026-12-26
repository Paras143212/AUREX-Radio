const CACHE_NAME = 'pax-radio-v16';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './App%20image.png'
];

// 1. Install Service Worker and Cache Core Files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

// 2. Activate Service Worker and Delete Old Caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(
        cacheNames
          .filter(cache => cache !== CACHE_NAME)
          .map(cache => {
            console.log('Deleting old cache version:', cache);
            return caches.delete(cache);
          })
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch Strategy (Network-First for HTML, Cache-First for local static assets)
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // External APIs (Radio Browser & financebot-vijb.onrender.com/signals) bypass cache
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req))
  );
});
