// Service worker: lets the report install as an app and open its shell offline.
// Bump VERSION when the shell changes. The figures (data*.js, checks.js) are never cached here: they always come from the network.
const VERSION = "96";
const CACHE = "lm-shell-v" + VERSION;
const SHELL = ["./", "ms/", "style.css", "tokens.css", "base.css", "app.js", "charts.js", "explore.js", "flow.js", "views.js", "palette.js", "use.js", "corrections.js", "manifest.webmanifest", "manifest-ms.webmanifest", "icon-192.png", "fonts/hanken-grotesk-v12.woff2"];
const LIVE = /\/(data|data_geo|data_more|checks)\.js$/;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || LIVE.test(u.pathname)) return;
  // Network first so a new deploy shows at once; the cached copy is only the offline fallback.
  e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then((hit) => hit || (r.mode === "navigate" ? caches.match(/\/ms(\/|$)/.test(u.pathname) ? "ms/" : "./") : Response.error()))));
});
