// Offline-Cache für die ToDo-App. Bei Änderungen VERSION hochzählen.
const VERSION = 'todo-v1';
const FILES = ['/todo/', '/todo/manifest.webmanifest', '/todo/icon-192.png', '/todo/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Erst Netz (damit Updates ankommen), sonst Cache
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !new URL(req.url).pathname.startsWith('/todo')) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('/todo/'))));
});
