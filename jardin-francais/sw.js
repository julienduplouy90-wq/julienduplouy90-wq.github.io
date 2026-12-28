/* Hors-ligne : tout est gardé dès la première visite, sons compris. V doit être égal au ?v= de index.html. */
const V = "1", CACHE = "jardin-fr-v" + V, CACHE_SONS = "jardin-fr-sons-1"; // changer CACHE_SONS seulement si des fichiers audio changent
const FICHIERS = ["./", ...["style.css", "mots.js", "jardin.js", "voix.js", "app.js"].map((f) => `${f}?v=${V}`), "manifest.webmanifest", "icones/jardin.svg", "icones/jardin-192.png", "polices/lalezar.woff2", "polices/lalezar-persan.woff2", "polices/vazirmatn.woff2", "polices/vazirmatn-persan.woff2"];
importScripts("mots.js?v=" + V);
const LISTE = MOTS.flatMap((m) => [`audio/m${m.id}.mp3`, `audio/p${m.id}.mp3`]);
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((u) => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("jardin-fr-") && k !== CACHE && k !== CACHE_SONS) await caches.delete(k);
  await self.clients.claim();
})()));
let prise = null; // une seule prise à la fois, 8 sons en parallèle ; ce qui manque est repris à la visite suivante
const prendreSons = () => prise ??= (async () => {
  const c = await caches.open(CACHE_SONS), deja = new Set((await c.keys()).map((r) => new URL(r.url).pathname)), reste = LISTE.filter((u) => !deja.has(new URL(u, location).pathname));
  await Promise.all(Array.from({ length: 8 }, async () => { for (let u; (u = reste.shift());) await c.add(u).catch(() => {}); }));
})().finally(() => prise = null);
/* Safari demande l'audio par morceaux (Range) : on découpe la réponse gardée. */
async function son(req) {
  const c = await caches.open(CACHE_SONS), u = new URL(req.url).pathname;
  let r = await c.match(u); if (!r) { r = await fetch(u); if (!r.ok) return r; await c.put(u, r.clone()); }
  const g = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || ""); if (!g) return r;
  const b = await r.arrayBuffer(), d = +g[1], f = Math.min(g[2] ? +g[2] : b.byteLength - 1, b.byteLength - 1);
  return new Response(b.slice(d, f + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${d}-${f}/${b.byteLength}`, "Accept-Ranges": "bytes", "Content-Length": String(f - d + 1) } });
}
async function page(req) {
  const c = await caches.open(CACHE), reseau = fetch(req).then((r) => { if (r.ok) c.put("./", r.clone()); return r; });
  try { return (await Promise.race([reseau, new Promise((ok) => setTimeout(ok, 3000)).then(() => c.match("./"))])) || (await reseau); } catch { return (await c.match("./")) || Response.error(); }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { e.waitUntil(prendreSons()); return e.respondWith(page(e.request)); }
  if (u.pathname.endsWith(".mp3")) return e.respondWith(son(e.request));
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request)) || fetch(e.request)));
});
