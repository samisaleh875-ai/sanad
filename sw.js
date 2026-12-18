/* خدمة العمل دون اتصال — متجر سند */
var CACHE = 'sanad-v10';
var SHELL = ['/', '/offline', '/manifest.webmanifest', '/favicon-v2.ico', '/favicon-32-v2.png', '/apple-touch-icon-v2.png', '/icon-192-v2.png', '/icon-512-v2.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put('/', copy); });
      return r;
    }).catch(function () {
      return caches.match('/').then(function (r) { return r || caches.match('/offline'); });
    }));
    return;
  }
  if (/\.(js|css|json)$/i.test(url.pathname)) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () { return caches.match(req); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () { return caches.match('/offline'); });
  }));
});
