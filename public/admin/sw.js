/* ETDO Admin · service worker con alcance /admin/. */
const VERSION = 'etdo-admin-v2';
const SHELL = `${VERSION}-shell`;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// Sin caché de HTML del panel: contiene precios, anuncios y datos de moderación.
// El service worker del admin existe para push y para el manifiesto PWA.

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || 'ETDO Admin', {
      body: payload.body || 'Hay algo pendiente en el panel.',
      icon: '/icons/admin-192.png',
      badge: '/icons/admin-192.png',
      data: { url: payload.url || '/admin/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || '/admin/'));
});
