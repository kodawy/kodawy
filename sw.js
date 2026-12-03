const CACHE = "kodawy-v12";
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
  if (url.origin !== location.origin) {
    e.respondWith(fetch(e.request).catch(() => new Response("", { status: 504 })));
    return;
  }
  // الفيديوهات: المتصفح بيطلبها بـ Range requests — سيبها للشبكة على طول ومتخزنهاش
  if (e.request.headers.has("range") || /\.(mp4|webm|mov)$/i.test(url.pathname)) return;
  // الشبكة الأول عشان أي تحديث يوصل، والكاش لو مفيش نت
  e.respondWith(
    fetch(new Request(e.request, { cache: "no-cache" })).then(resp => {
      if (resp && resp.ok) { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return resp;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html")))
  );
});
