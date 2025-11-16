const CACHE_NAME = 'revela-ai-cache-v1';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/index.tsx',
  '/favicon.svg',
  '/icon-512.svg',
  '/manifest.json',
  '/App.tsx',
  '/types.ts',
  '/contexts/ThemeContext.tsx',
  '/contexts/AuthContext.tsx',
  '/services/geminiService.ts',
  '/services/api.ts',
  '/components/Layout.tsx',
  '/components/Header.tsx',
  '/components/ProtectedRoute.tsx',
  '/components/AdminRoute.tsx',
  '/components/Icons.tsx',
  '/pages/HomePage.tsx',
  '/pages/LoginPage.tsx',
  '/pages/SignupPage.tsx',
  '/pages/PurchaseCreditsPage.tsx',
  '/pages/PaymentHistoryPage.tsx',
  '/pages/ImageHistoryPage.tsx',
  '/pages/ContactPage.tsx',
  '/pages/admin/AdminLayout.tsx',
  '/pages/admin/AdminDashboardPage.tsx',
  '/pages/admin/AdminUsersPage.tsx',
  '/pages/admin/AdminPaymentsPage.tsx'
];

// On install, precache all static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()) // Activate worker immediately
  );
});

// On activate, delete old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Take control of all pages
  );
});

// On fetch, use a cache-first strategy for app assets
self.addEventListener('fetch', event => {
  // We only want to handle GET requests
  if (event.request.method !== 'GET') {
      return;
  }
  
  // For requests to the CDN, use a network-first strategy to keep them updated, but fall back to cache
  const isCdnUrl = event.request.url.startsWith('https://aistudiocdn.com');
  if (isCdnUrl) {
    event.respondWith(
        fetch(event.request).then(networkResponse => {
            // Cache the new response
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => {
                cache.put(event.request, responseToCache);
            });
            return networkResponse;
        }).catch(() => {
            // If network fails, try to get it from the cache
            return caches.match(event.request);
        })
    );
    return;
  }

  // For all other requests, use cache-first
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Return from cache if available
        if (cachedResponse) {
          return cachedResponse;
        }

        // Otherwise, fetch from network, cache, and return
        return fetch(event.request).then(networkResponse => {
          // Check for valid response before caching
          if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then(cache => {
                  cache.put(event.request, responseToCache);
              });
          }
          return networkResponse;
        });
      })
  );
});
