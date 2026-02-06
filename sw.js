const CACHE_VERSION = 'v1.2.0';
const CACHE_NAME = `orcamento-inteligente-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './manifest.json',
  './assets/icon.svg',
  './js/app.js',
  './js/storage.js',
  './js/store.js',
  './js/router.js',
  './js/utils.js',
  './js/components/ButtonRounded.js',
  './js/components/InputField.js',
  './js/components/CardResumoMes.js',
  './js/components/GraficoCategorias.js',
  './js/components/MetaFinanceira.js',
  './js/components/AlertaFatura.js',
  './js/components/MenuInferior.js',
  './js/components/TopBar.js',
  './js/components/Modal.js',
  './js/components/Toast.js',
  './js/pages/Home.js',
  './js/pages/Cartoes.js',
  './js/pages/Assinaturas.js',
  './js/pages/Metas.js',
  './js/pages/Configuracoes.js',
  './js/pages/FecharMes.js',
  './js/pages/Historico.js'
];

// Install — pre-cache static assets & ativa imediatamente
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting(); // Atualiza direto sem esperar
});

// Activate — clean old caches and notify clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('orcamento-inteligente-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      // Notify all clients that the new version is active
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({
            type: 'SW_UPDATED',
            version: CACHE_VERSION
          });
        });
      });
      return self.clients.claim();
    })
  );
});

// Fetch — cache-first strategy with network fallback
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached, but also update cache in background
        event.waitUntil(
          fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse);
              });
            }
          }).catch(() => {})
        );
        return cachedResponse;
      }

      // Not in cache — fetch from network
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Offline fallback for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

// Listen for messages from the client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  // Verificação de atualização sob demanda
  if (event.data && event.data.type === 'CHECK_FOR_UPDATE') {
    self.registration.update().then(() => {
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({ type: 'UPDATE_READY' });
        });
      });
    });
  }
});
