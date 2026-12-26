/* Hors-ligne. V doit être égal au ?v= de index.html. Page : réseau d'abord. Fichiers : cache d'abord. */
const V = "2", CACHE = "boussole-app-v" + V;
const FICHIERS = ["./", `style.css?v=${V}`, `logique.js?v=${V}`, `app.js?v=${V}`, "manifest.webmanifest", "icones/boussole-192.png",
  ...["alegreya-latin-700-normal", "alegreya-latin-500-italic", "alegreya-sans-latin-400-normal", "alegreya-sans-latin-700-normal"].map((p) => `polices/${p}.woff2`)];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((u) => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith("boussole-app-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (e.request.mode === "navigate") {
      try { const r = await fetch(e.request); if (r.ok) c.put("./", r.clone()); return r; } catch { return (await c.match("./")) || Response.error(); }
    }
    return (await c.match(e.request)) || fetch(e.request);
  })());
});
