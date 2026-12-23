/* Offline support for the Multiverse Watch Guide.
   The site's own files are fetched fresh whenever there is a connection (so updates show at once)
   and kept in a cache, which is used only when the network fails.
   From other sites, three things are kept so pages look right offline too (in a separate, size-limited cache):
   - poster and photo thumbnails from upload.wikimedia.org and thumb.wikimedia.org (once seen, they stay; they never change)
   - the Wikipedia lookups that say which thumbnail belongs to which title (fresh when online)
   - the Google fonts (they never change) */
const CACHE = "mwg-v3";
const EXTRA = "mwg-extra-v1";
const EXTRA_MAX = 400; // entries; oldest are dropped first
const SHELL = [
  "./", "index.html", "connections.html", "stan-lee.html",
  "explore.html", "explore.css", "explore.js",
  "legacy.html", "legacy.css", "legacy.js", "legacy-data.js",
  "character.html", "character.css", "character.js", "characters-data.js",
  "multiverse.html", "multiverse.css", "multiverse.js",
  "infinity.html", "infinity.css", "infinity.js",
  "marathon.html", "marathon.css", "marathon.js",
  "credits.html", "credits.css", "credits.js", "credits-data.js",
  "quiz.html", "quiz.css", "quiz.js",
  "wrapped.html", "wrapped.css", "wrapped.js",
  "styles.css", "stan-lee.css",
  "data.js", "shared.js", "app.js", "web.js", "stanlee-data.js", "stanlee.js",
  "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("mwg-") && k !== CACHE && k !== EXTRA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* keep the extra cache from growing without limit */
async function trim() {
  const c = await caches.open(EXTRA), keys = await c.keys();
  for (let i = 0; i < keys.length - EXTRA_MAX; i++) await c.delete(keys[i]);
}
/* store a copy only if it is a real, readable response (an opaque one would count as megabytes against the phone's storage) */
async function keep(req, res) {
  if (!res || !res.ok || res.type === "opaque") return;
  const c = await caches.open(EXTRA);
  await c.put(req, res);
  trim();
}

/* images and fonts: the cached copy if there is one, otherwise fetch it. Wikimedia and Google serve these
   with open CORS, so they are fetched in CORS mode, which gives a response that can be stored compactly. */
async function cacheFirst(req) {
  const hit = await caches.match(req, { cacheName: EXTRA });
  if (hit) return hit;
  try {
    const res = await fetch(req.url, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer" });
    keep(req, res.clone());
    return res;
  } catch (err) {
    return fetch(req); // CORS refused: let the browser load it as it normally would
  }
}
/* Wikipedia lookups: fresh when online, the last answer when offline */
async function networkFirst(req) {
  try {
    const res = await fetch(req);
    keep(req, res.clone());
    return res;
  } catch (err) {
    return (await caches.match(req, { cacheName: EXTRA })) || Response.error();
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        // offline: the cached copy, ignoring ?v= version tags; pages fall back to the Watch List
        .catch(() => caches.match(req, { ignoreSearch: true, cacheName: CACHE })
          .then(hit => hit || (req.mode === "navigate" ? caches.match("index.html", { cacheName: CACHE }) : Response.error())))
    );
    return;
  }
  if (url.hostname === "upload.wikimedia.org" || url.hostname === "thumb.wikimedia.org" || url.hostname === "fonts.gstatic.com" || url.hostname === "fonts.googleapis.com") {
    e.respondWith(cacheFirst(req));
    return;
  }
  if (url.hostname === "en.wikipedia.org" && url.pathname === "/w/api.php") {
    e.respondWith(networkFirst(req));
  }
  // anything else (streaming sites, ratings links): the browser as usual
});
