const CACHE = "kodawy-v16";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => fetch(new Request(a, { cache: "reload" })).then(r => r.ok ? c.put(a, r) : null).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.headers.has("range")) return;
  if (/\.(mp4|webm|mov|apk)$/i.test(url.pathname)) return;
  const isNav = e.request.mode === "navigate";
  const isStatic = /\.(js|css|png|jpg|jpeg|svg|webmanifest|ico)$/i.test(url.pathname) || isNav;
  e.respondWith(
    fetch(new Request(e.request, { cache: "no-cache" })).then(resp => {
      try {
        const len = parseInt(resp.headers.get("content-length") || "0", 10);
        const small = len === 0 ? isStatic : len < 1048576;
        if (resp && resp.ok && isStatic && small) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        }
      } catch (err) {}
      return resp;
    }).catch(() => caches.match(e.request).then(hit => {
      if (hit) return hit;
      if (isNav) return caches.match("index.html");
      return Response.error();
    }))
  );
});
