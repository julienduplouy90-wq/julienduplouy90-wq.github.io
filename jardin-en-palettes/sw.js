/* Mode hors ligne : pages en « réseau d'abord » (dernière version si connecté, copie sinon),
   fichiers statiques en « cache d'abord ». Changer VERSION à chaque mise à jour des assets. */
const VERSION = 'jep-2026-12-14f';
const CORE = ['./', 'configurateur/', 'blog/', 'blog/demonter-palette-scie-sabre/', 'plans/', 'plans/composteur/', 'assets/site.css', 'assets/site.js', 'assets/configurateur.js',
  'assets/fonts/archivo-400.woff2', 'assets/fonts/archivo-500.woff2', 'assets/fonts/archivo-600.woff2', 'assets/fonts/archivo-800.woff2',
  'assets/fonts/kalam-400.woff2', 'assets/fonts/kalam-700.woff2', 'favicon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put(u.pathname, c)); return res; })
      .catch(() => caches.match(u.pathname).then(m => m || caches.match('configurateur/'))));
    return;
  }
  /* Scripts et styles : réseau d'abord, pour que la page et ses scripts soient toujours de la même version ; cache seulement hors connexion. */
  if (/\.(js|css)$/.test(u.pathname)) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; })));
});
