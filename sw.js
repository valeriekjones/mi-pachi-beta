// Mi Pachi beta: opens even without a connection. What people save is handled in safe.js.
const CACHE = "mi-pachi-beta-v10";
const FILES = ["./", "index.html", "app.js", "safe.js", "supabase.js", "art.js", "regions.js", "seasons.js", "globe.js", "iso.js", "plaza.js", "finds.js", "porch.js", "plans.js", "neighbors.js", "config.js", "manifest.webmanifest", "pachi-icon-180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const live = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; });
  // on a very slow connection, open the saved copy after 4 seconds instead of a blank page
  const slow = new Promise(ok => setTimeout(async () => { const c = await saved(); if (c) ok(c); }, 4000));
  e.respondWith(Promise.race([live, slow]).catch(async () => (await saved()) || Response.error()));
});
