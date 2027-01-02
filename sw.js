/* Granite Belt 3D: versioned offline Service Worker (gb3d-offline-v18).
 * COMPULSORY RULE: Bump CACHE (e.g. gb3d-offline-v18 -> v19) on EVERY release
 * that modifies any sprite sheet, cover photo, or static image.
 * - Pre-caches the lightweight page shell + concrete.html and laser.html assets
 *   so every public page opens offline after one visit without slowing phone first load
 *   (registered after window.load + 650 ms via gb-config.js).
 * - Deletes ONLY older gb3d-* caches on activate; NEVER touches sibling site caches
 *   on shared origin zeus4127.github.io (e.g. my-progress-*, studio-hull-*, sk-site-*, bf-site-*).
 * - Keeps large catalogue JSONs (catalogue.json, curated_top.json, premium_models.json)
 *   and video streams network-only so phone storage stays light and Quote Bag remains
 *   fail-closed when offline.
 * - Images use Stale-While-Revalidate (cache: "no-cache" background refresh) so changed
 *   pictures update cleanly on existing visitors' devices even between version bumps. */
"use strict";

var CACHE = "gb3d-offline-v18";

var CORE_SHELL = [
  "./",
  "index.html",
  "concrete.html",
  "laser.html",
  "shop.html",
  "app.html",
  "custom.html",
  "prices.html",
  "quote.html",
  "privacy.html",
  "premium.html",
  "printer.html",
  "preorder.html",
  "gb-preorder.js",
  "gb-config.js",
  "gb-contact.js",
  "gb-order.js",
  "gb-order.css",
  "gb-stl-quote.js",
  "gb-stl-quote.css",
  "manifest.webmanifest",
  "data/catalog_meta.json",
  "data/curated_p1.json",
  "m2/icon-192.png",
  "f/archivo-latin-wdth-normal.woff2",
  "f/big-shoulders-display-latin-800-normal.woff2",
  "f/dm-sans-latin-wght-normal.woff2",
  "f/jetbrains-mono-latin-wght-normal.woff2",
  "f/manrope-latin-wght-normal.woff2",
  "f/outfit-latin-wght-normal.woff2"
];

var CONCRETE_LASER_MEDIA = [
  "m/concrete_pots_2400.webp",
  "m/pre/c105551.webp",
  "m/pre/c2799155.webp",
  "m/pre/c335019.webp",
  "m/pre/c4178586.webp",
  "m/pre/c4848649.webp",
  "m/pre/c579484.webp",
  "m/lz/lz_head_1800.webp",
  "m/pre/l12930.webp",
  "m/pre/l389075.webp",
  "m/pre/l4935869.webp",
  "m/pre/x4403775.webp"
];

var NETWORK_ONLY_RE = /(?:\/data\/(?:catalogue|curated_top|premium_models)\.json|\.(?:mp4|webm|mov))$/i;
var CODE_DATA_RE = /\.(?:js|css|json|webmanifest)$/i;
var FONT_RE = /\.(?:woff2?|ttf|otf)$/i;
var IMAGE_RE = /\.(?:webp|png|jpe?g|svg|ico)$/i;

function isSameScope(url) {
  return url.origin === self.location.origin && url.href.indexOf(self.registration.scope) === 0;
}

function cacheList(cache, list) {
  return Promise.all(
    list.map(function (rel) {
      var full;
      try {
        full = new URL(rel, self.registration.scope).href;
      } catch (e) {
        return Promise.resolve();
      }
      return fetch(new Request(full, { credentials: "same-origin", cache: "no-cache" }))
        .then(function (resp) {
          if (resp && resp.ok && resp.type === "basic") {
            return cache.put(full, resp);
          }
        })
        .catch(function () {});
    })
  );
}

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cacheList(cache, CORE_SHELL.concat(CONCRETE_LASER_MEDIA));
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k.indexOf("gb3d-") === 0 && k !== CACHE; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function (e) {
  var data = e.data;
  if (!data || data.type !== "GB3D_CACHE_PAGE" || !Array.isArray(data.urls)) return;
  var urls = data.urls.slice(0, 40).filter(function (raw) {
    try {
      var u = new URL(raw, self.registration.scope);
      return isSameScope(u) && !NETWORK_ONLY_RE.test(u.pathname) && IMAGE_RE.test(u.pathname);
    } catch (err) {
      return false;
    }
  });
  if (!urls.length) return;
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(
        urls.map(function (raw) {
          var full = new URL(raw, self.registration.scope).href;
          return cache.match(full, { ignoreSearch: true }).then(function (hit) {
            if (hit) return;
            return fetch(new Request(full, { credentials: "same-origin" }))
              .then(function (resp) {
                if (resp && resp.ok && resp.type === "basic") {
                  return cache.put(full, resp);
                }
              })
              .catch(function () {});
          });
        })
      );
    })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  var url;
  try {
    url = new URL(req.url);
  } catch (err) {
    return;
  }
  if (!isSameScope(url) || NETWORK_ONLY_RE.test(url.pathname)) return;

  var scopePath = new URL(self.registration.scope).pathname;
  var isNav = req.mode === "navigate" || url.pathname === scopePath || /\.html$/i.test(url.pathname);
  var cleanKey = url.origin + url.pathname;

  if (isNav) {
    e.respondWith(
      fetch(req).then(function (resp) {
        if (resp && resp.ok && resp.type === "basic") {
          var copy = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(cleanKey, copy); }).catch(function () {});
        }
        return resp;
      }).catch(function () {
        return caches.open(CACHE).then(function (c) {
          return c.match(cleanKey, { ignoreSearch: true }).then(function (hit) {
            if (hit) return hit;
            if (url.pathname === scopePath || url.pathname.slice(-1) === "/") {
              return c.match(new URL("index.html", self.registration.scope).href);
            }
            return hit;
          });
        });
      })
    );
    return;
  }

  if (CODE_DATA_RE.test(url.pathname)) {
    e.respondWith(
      fetch(req).then(function (resp) {
        if (resp && resp.ok && resp.type === "basic") {
          var copy = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(cleanKey, copy); }).catch(function () {});
        }
        return resp;
      }).catch(function () {
        return caches.open(CACHE).then(function (c) {
          return c.match(cleanKey, { ignoreSearch: true });
        });
      })
    );
    return;
  }

  if (FONT_RE.test(url.pathname)) {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(cleanKey, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (resp) {
            if (resp && resp.ok && resp.type === "basic") {
              c.put(cleanKey, resp.clone());
            }
            return resp;
          });
        });
      })
    );
    return;
  }

  if (IMAGE_RE.test(url.pathname)) {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(cleanKey, { ignoreSearch: true }).then(function (hit) {
          var net = fetch(new Request(req.url, { credentials: "same-origin", cache: "no-cache" }))
            .then(function (resp) {
              if (resp && resp.ok && resp.type === "basic") {
                c.put(cleanKey, resp.clone());
              }
              return resp;
            })
            .catch(function () { return hit; });
          if (hit) {
            e.waitUntil(net);
            return hit;
          }
          return net;
        });
      })
    );
  }
});
