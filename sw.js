/* Offline support for the Multiverse Watch Guide.
   The site's own files are fetched fresh whenever there is a connection (so updates show at once)
   and kept in a cache, which is used only when the network fails. Posters and ratings links come
   from other sites and are not cached: offline, cards fall back to their generated poster art. */
const CACHE = "mwg-v1";
const SHELL = [
  "./", "index.html", "connections.html", "stan-lee.html",
  "styles.css", "stan-lee.css",
  "data.js", "shared.js", "app.js", "web.js", "stanlee-data.js", "stanlee.js",
  "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("mwg-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // other sites: browser as usual
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      // offline: the cached copy, ignoring ?v= version tags; pages fall back to the Watch List
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(hit => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
