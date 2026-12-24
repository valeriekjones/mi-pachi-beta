// Mi Pachi beta: keeps the app shell available offline; data always comes live from the database.
const CACHE = "mi-pachi-beta-v9";
const FILES = ["./", "index.html", "app.js", "art.js", "regions.js", "seasons.js", "globe.js", "iso.js", "plaza.js", "finds.js", "porch.js", "plans.js", "neighbors.js", "config.js", "manifest.webmanifest", "pachi-icon-180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
