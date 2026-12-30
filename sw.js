/* Granite Belt 3D: clear ONLY this shop's own caches (gb3d-*) and unregister cleanly.
 * NEVER touches sibling site caches on shared origin zeus4127.github.io
 * (such as sk-site-*, studio-hull-*, bf-site-*). */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k.indexOf("gb3d-") === 0; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.registration.unregister();
    }).then(function () {
      return self.clients.matchAll({ type: "window" });
    }).then(function (clients) {
      clients.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} });
    })
  );
});
