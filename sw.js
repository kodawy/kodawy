const CACHE = "kodawy-v25";
const SHELL = [
  "./",
  "index.html",
  "quiz.js",
  "manifest.webmanifest",
  "fonts.css",
  "vaz-arabic.woff2",
  "vaz-latin.woff2",
  "icon-192.png",
  "icon-512.png",
  "icon-192-maskable.png",
  "icon-512-maskable.png",
  "apple-touch-icon.png"
];
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(a => c.add(new Request(a)).catch(() => null)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const MEDIA = /\.(mp4|m4v|webm|mov|apk|mp3|m4a)$/i;
const STATIC = /\.(js|css|png|jpg|jpeg|svg|webmanifest|ico|woff2?|ttf)$/i;
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.headers.has("range")) return;
  if (MEDIA.test(url.pathname)) return;
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const fresh = await Promise.race([
          fetch(req),
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500))
        ]);
        if (fresh && fresh.ok) c.put("index.html", fresh.clone()).catch(() => {});
        return fresh;
      } catch (err) {
        return (await c.match("index.html")) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }
  if (STATIC.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        const len = parseInt(res.headers.get("content-length") || "0", 10);
        if (res && res.ok && (len === 0 || len < 1048576)) c.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) { return Response.error(); }
    })());
  }
});
