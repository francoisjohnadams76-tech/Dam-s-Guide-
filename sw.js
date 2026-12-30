// Dam's Guide: kache fichye yo pou app la mache san entènèt.
// Li eseye entènèt la anvan (pou nouvèl vèsyon parèt vit), epi li itilize kopi sou telefòn lan si pa gen entènèt.
var CACHE = "dams-guide-v110";
var TILES = "dams-tiles";
var FILES = ["./", "./index.html", "./manifest.webmanifest", "./app.js", "./icon-192.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== TILES && k.indexOf("dams-guide-") === 0; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var u = e.request.url;
  if (u.indexOf("/cdn-cgi/") !== -1) return;
  if (/\/data\/places-[a-z]+(\.\d+)?\.json/.test(u)) return;
  if (u.indexOf("wikimedia.org") !== -1 || u.indexOf("wikipedia.org") !== -1) return;
  if (u.indexOf("nominatim.openstreetmap.org") !== -1 || u.indexOf("routing.openstreetmap.de") !== -1 || u.indexOf("router.project-osrm.org") !== -1) return;
  if (u.indexOf("tile.openstreetmap.org") !== -1) {
    e.respondWith(caches.open(TILES).then(function (c) {
      return c.match(e.request).then(function (hit) {
        return hit || fetch(e.request).then(function (res) {
          if (res && res.ok) { c.put(e.request, res.clone()); c.keys().then(function (k) { if (k.length > 700) k.slice(0, 100).forEach(function (r) { c.delete(r); }); }); }
          return res;
        });
      });
    }));
    return;
  }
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
