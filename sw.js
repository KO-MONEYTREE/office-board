/* 홈 화면에 설치할 수 있게 하고, 인터넷이 안 될 때는 마지막으로 받은 화면을 보여 준다.
   늘 새 화면을 먼저 받아 오고, 받지 못했을 때만 저장해 둔 것을 쓴다. 저장되는 것은 잠긴 화면 그대로다. */
var BOX = 'board-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n !== BOX; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      e.waitUntil(caches.open(BOX).then(function (box) { return box.put(req, copy); }));
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
  }));
});
