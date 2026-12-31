/* FlyFit: permite abrir la app sin conexión (por ejemplo, a bordo).
   Estrategia "red primero": con internet siempre carga la versión publicada y guarda una copia;
   sin internet (o si la red tarda más de 4 s) usa la última copia guardada.
   Solo guarda los archivos de la app, nunca datos personales ni respuestas de /api. */
const CACHE = "flyfit-app-v12";
const SHELL = ["./", "index.html", "manifest.json", "icon.png?v=2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const net = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error("lento")), 4000))]);
      if (net && net.ok) cache.put(req, net.clone());
      return net;
    } catch (err) {
      return (await cache.match(req)) || (req.mode === "navigate" ? await cache.match("index.html") : undefined) || Response.error();
    }
  })());
});
