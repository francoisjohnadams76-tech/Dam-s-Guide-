// Dam's Guide: kache fichye yo pou app la mache san entènèt.
// Li eseye entènèt la anvan (pou nouvèl vèsyon parèt vit), epi li itilize kopi sou telefòn lan si pa gen entènèt.
var CACHE = "dams-guide-v11";
var FILES = ["./", "./index.html", "./manifest.webmanifest", "./app.js", "./icon-192.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (e.request.url.indexOf("nominatim.openstreetmap.org") !== -1) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) { return hit || caches.match("./index.html"); });
    })
  );
});
