/* Hors-ligne : tout est gardé dès la première visite (photos comprises).
   Page : réseau d'abord, mais 3 s au plus (réseau faible au jardin). Le reste : cache d'abord.
   V doit être égal au ?v= de index.html. */
const V = "137";
const CACHE = "planif-potager-v" + V;
importScripts("data.js?v=" + V);
const FICHIERS = ["./", "style.css?v=" + V, "data.js?v=" + V, "varietes.js?v=" + V, "credits.js?v=" + V, "forme.js?v=" + V, "ciel.js?v=" + V, "reperer.js?v=" + V, "jardin.js?v=" + V, "app.js?v=" + V, "parler.js?v=" + V, "voix.js?v=" + V, "sol.js?v=" + V, "journal.js?v=" + V, "jeu.js?v=" + V, "depenses.js?v=" + V, "protege.js?v=" + V, "poules.js?v=" + V, "eau.js?v=" + V, "potagers.js?v=" + V, "quantites.js?v=" + V, "ranger.js?v=" + V, "apres.js?v=" + V, "soleil.js?v=" + V, "suite.js?v=" + V, "dossier.js?v=" + V, "complete.js?v=" + V, "presence.js?v=" + V, "sondage.js?v=" + V, "compte.js?v=" + V, "retour.js?v=" + V, "realisme.js?v=" + V, "pousse.js?v=" + V, "vue3d.js?v=" + V, "demo3d.js?v=" + V, "vendor/three.module.min.js?v=" + V, "meteo.js?v=" + V, ...[0, 1, 2, 3, 4, 5].map((i) => `icones/jeu-${i}.webp`), "img/pousse/fond.webp?v=" + V, "img/pousse/motte.webp?v=" + V, "img/pousse/tige.webp?v=" + V, "img/pousse/coty.webp?v=" + V, "img/pousse/f1.webp?v=" + V, "img/pousse/f2.webp?v=" + V, "img/pousse/f3.webp?v=" + V, "img/pousse/f4.webp?v=" + V, "img/pousse/tomate-verte.webp?v=" + V, "img/pousse/tomate-rouge.webp?v=" + V, "img/pousse/grain0.webp?v=" + V, "img/pousse/grain1.webp?v=" + V, "img/pousse/grain2.webp?v=" + V, "img/pousse-merle.mp3?v=" + V, "img/pousse-feuilles.mp3?v=" + V, "icones/favicon.ico", "icones/favicon-96.png", "icones/mister-192.png", "icones/mister.webp", "icones/mister-tomate.webp", "icones/mister-lunettes.webp", "manifest.webmanifest", "polices/outfit.woff2", "polices/mister.woff2"];
const PHOTOS = CULTURES.map((c) => `img/${c.id}.webp`);
// Les photos de la vue 3D (matieres/, 3,7 Mo) : gardées à la première ouverture de la 3D, et d'une version à l'autre (leur adresse change quand une photo change).
const MATIERES = "planif-potager-matieres";
const neuf = (u) => new Request(u, { cache: "reload" });

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(FICHIERS.map(neuf));
    await Promise.allSettled(PHOTOS.map((u) => c.add(neuf(u))));
  }));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("planif-potager-") && k !== CACHE && k !== MATIERES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function page(req) {
  const c = await caches.open(CACHE);
  const garde = () => c.match("./");
  const reseau = fetch(req).then((r) => { if (r.ok) c.put("./", r.clone()); return r; });
  const attente = new Promise((res) => setTimeout(res, 3000)).then(garde);
  try { return (await Promise.race([reseau, attente])) || (await reseau); }
  catch { return (await garde()) || Response.error(); }
}
async function fichier(req) {
  const c = await caches.open(/\/matieres\//.test(req.url) ? MATIERES : CACHE);
  const deja = await c.match(req);
  if (deja) return deja;
  try {
    const r = await fetch(req);
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch { return (await c.match(req, { ignoreSearch: true })) || Response.error(); }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Le site de présentation (presentation/) n'est pas l'application : on n'y touche pas, sinon sa page remplacerait celle gardée hors-ligne.
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.php$/.test(u.pathname) || u.href.startsWith(new URL("presentation", self.registration.scope).href)) return;
  e.respondWith(e.request.mode === "navigate" ? page(e.request) : fichier(e.request));
});
