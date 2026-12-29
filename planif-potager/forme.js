"use strict";
/* La forme du terrain quand ce n'est pas un rectangle : terrain.pts = [[x, y], …] en cm, dans le cadre l × w.
   En haut, la géométrie (sans page) ; en bas, les coins que l'on glisse sur le plan, et la photo vue du ciel posée dessous. */
const POINTS_MAX = 16;
const surSegment = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [a[0] + k * dx, a[1] + k * dy]; };
const cotesForme = (P) => P.map((a, i) => [a, P[(i + 1) % P.length]]);
function dansForme(P, x, y, marge = 0.6) {
  let d = false; for (const [a, b] of cotesForme(P)) { const q = surSegment(a, b, x, y); if (Math.hypot(q[0] - x, q[1] - y) <= marge) return true; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) d = !d; } return d;
}
// Un rectangle droit tient-il entièrement dans la forme ?
function rectDansForme(P, x1, y1, x2, y2) {
  if (![[x1, y1], [x2, y1], [x2, y2], [x1, y2]].every(([x, y]) => dansForme(P, x, y))) return false;
  const e = 0.7, X1 = x1 + e, X2 = x2 - e, Y1 = y1 + e, Y2 = y2 - e; if (X1 >= X2 || Y1 >= Y2) return true;
  return cotesForme(P).every(([a, b]) => { // aucun bord ne passe à l'intérieur
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [p, q] of [[-dx, a[0] - X1], [dx, X2 - a[0]], [-dy, a[1] - Y1], [dy, Y2 - a[1]]]) { if (!p) { if (q < 0) return true; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 >= t1) return true; }
    return false;
  });
}
const bordForme = (P, x, y) => cotesForme(P).map(([a, b]) => surSegment(a, b, x, y)).reduce((m, q) => (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(m[0] - x, m[1] - y) ? q : m));
const aireForme = (P) => Math.abs(cotesForme(P).reduce((s, [a, b]) => s + a[0] * b[1] - b[0] * a[1], 0)) / 2;
function formeCroisee(P) {
  const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), n = P.length, C = cotesForme(P);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const [a, b] = C[i], [d, e] = C[j]; if (c(a, b, d) * c(a, b, e) <= 0 && c(d, e, a) * c(d, e, b) <= 0) return true; } return false;
}
// Un point bien au milieu de la forme (le milieu du cadre d'un L peut tomber dehors).
function milieuForme(P, l, w) {
  if (dansForme(P, l / 2, w / 2, 0)) { const q = bordForme(P, l / 2, w / 2); if (Math.hypot(q[0] - l / 2, q[1] - w / 2) > Math.min(l, w) / 6) return [l / 2, w / 2]; }
  let m = -1, r = [l / 2, w / 2]; for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const x = (l * i) / 24, y = (w * j) / 24; if (!dansForme(P, x, y, 0)) continue; const q = bordForme(P, x, y), d = Math.hypot(q[0] - x, q[1] - y); if (d > m) { m = d; r = [x, y]; } } return r;
}
const cadreForme = (P) => { const X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return { x: Math.min(...X), y: Math.min(...Y), l: Math.max(...X) - Math.min(...X), w: Math.max(...Y) - Math.min(...Y) }; };
const estRectangle = (P, l, w) => P.length === 4 && P.every(([x, y]) => (Math.abs(x) < 1 || Math.abs(x - l) < 1) && (Math.abs(y) < 1 || Math.abs(y - w) < 1));
// Ce qui vient d'un fichier : une forme bien fermée, dans son cadre, sinon rien (un rectangle).
const PLAN_MAX = 20000; // cm : le plus grand côté d'un terrain ou d'un élément
function nettoyerForme(pts, l, w, min = 1e4) { // min : plus petite surface admise, en cm²
  if (!Array.isArray(pts) || pts.length < 3 || pts.length > POINTS_MAX) return null;
  const P = pts.map((p) => (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) ? [Math.max(0, Math.min(l, Math.round(p[0]))), Math.max(0, Math.min(w, Math.round(p[1])))] : null));
  if (P.includes(null) || formeCroisee(P) || aireForme(P) < min || estRectangle(P, l, w)) return null; const c = cadreForme(P); return c.l > l - 3 && c.w > w - 3 ? P : null;
}
const FORMES_TERRAIN = { rect: ["Rectangle", [[0, 0], [1, 0], [1, 1], [0, 1]]], L: ["En L", [[0, 0], [0.5, 0], [0.5, 0.5], [1, 0.5], [1, 1], [0, 1]]], biais: ["Un côté en biais", [[0, 0], [1, 0.3], [1, 1], [0, 1]]], coin: ["Coin coupé", [[0, 0], [0.65, 0], [1, 0.35], [1, 1], [0, 1]]], trapeze: ["Trapèze", [[0.22, 0], [0.78, 0], [1, 1], [0, 1]]], triangle: ["Triangle", [[0.5, 0], [1, 1], [0, 1]]] };
const formeDe = (k, l, w) => (k === "rect" || !FORMES_TERRAIN[k] ? null : FORMES_TERRAIN[k][1].map(([x, y]) => [Math.round(x * l), Math.round(y * w)]));
/* Dans quel sens poser le terrain vu du ciel sous un plan déjà dessiné ? On essaie tous les angles et on garde celui où les deux
   contours, et la maison si on la connaît des deux côtés, se recouvrent le mieux.
   T, H : terrain et maison du plan ; P, B : terrain et maison de la photo, autour de (0, 0) ; penche : angle probable, ou null.
   Renvoie { a: degrés à ajouter, x, y: où poser le (0, 0) de la photo }. */
function calerForme(T, P, H, B, penche) {
  const dans = (Q, x, y) => { let d = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const a = Q[i], b = Q[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
  const centre = (Q) => { let s = 0, x = 0, y = 0; for (const [a, b] of cotesForme(Q)) { const k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return [x / (3 * s || 1), y / (3 * s || 1)]; };
  const grille = (Q, n) => { const c = cadreForme(Q), L = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = [c.x + (c.l * (i + 0.5)) / n, c.y + (c.w * (j + 0.5)) / n]; if (dans(Q, ...p)) L.push(p); } return L; };
  const paires = [[T, P, 1, 36], ...(H && B ? [[H, B, 0.6, 16]] : [])].map(([a, b, poids, n]) => ({ G: grille(a, n), b, poids, sa: aireForme(a), sb: aireForme(b), ca: centre(a), cb: centre(b) })).filter((p) => p.G.length);
  const note = (a, x, y) => { const c = Math.cos(a), s = Math.sin(a); let N = penche === null ? 0 : 0.04 * Math.cos(a - (penche * Math.PI) / 180); for (const p of paires) { let k = 0; for (const [u, v] of p.G) if (dans(p.b, (u - x) * c + (v - y) * s, -(u - x) * s + (v - y) * c)) k++; const i = (p.sa * k) / p.G.length; N += (p.poids * i) / (p.sa + p.sb - i); } return N; };
  let L = []; for (let d = 0; d < 360; d += 3) { const a = (d * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); for (const p of paires) { const x = p.ca[0] - (p.cb[0] * c - p.cb[1] * s), y = p.ca[1] - (p.cb[0] * s + p.cb[1] * c); L.push({ a, x, y, n: note(a, x, y) }); } }
  L.sort((p, q) => q.n - p.n); const C = []; for (const p of L) if (C.length < 5 && C.every((q) => Math.cos(q.a - p.a) < 0.95)) C.push(p);
  const u = Math.max(cadreForme(T).l, cadreForme(T).w); let m = C[0];
  for (const p of C) { for (let pas = 0.06, da = 0.05; pas > 0.002; ) { let mieux = false; for (const [i, j, k] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const q = { a: p.a + k * da, x: p.x + i * pas * u, y: p.y + j * pas * u }; q.n = note(q.a, q.x, q.y); if (q.n > p.n + 1e-6) { Object.assign(p, q); mieux = true; } } if (!mieux) { pas /= 2; da /= 2; } } if (p.n > m.n) m = p; }
  return { a: (((m.a * 180) / Math.PI) % 360 + 360) % 360, x: m.x, y: m.y };
}
/* Allonge ou raccourcit un côté : son bout avance ; si le coin est droit, le côté suivant suit, et l'angle reste droit. */
function changerCote(P, i, cm) {
  const n = P.length, a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], M = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, droit = Math.abs(((c[0] - b[0]) * u[0] + (c[1] - b[1]) * u[1]) / M) < 0.03, d = cm - L;
  return P.map((p) => (p === b || (droit && n > 3 && p === c) ? [p[0] + u[0] * d, p[1] + u[1] * d] : p));
}

/* Sur le plan : les coins du terrain ou d'un élément, et les deux points qui donnent l'échelle d'une photo.
   E = { o: élément ou null pour le terrain, P: coins en cm sur le plan, sel, cote, avant } ou { regle: [[x, y], [x, y]], m } */
function creerCoins(j) {
  const { $, app, S, ecran, versSol, versMonde, versLocal, pastille, mt, m2, esc, coins, nom, redessiner, panneau, recadrer, voirTout } = j; let E = null, photo = null, idPhoto = "", absente = false; // absente : ce plan a une photo, mais elle n'est pas dans ce navigateur
  const cle = () => "planif-potager-photo-" + S().pid, long = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  /* ---------- La photo : l'image reste dans ce navigateur, à part ; sa place est dans le potager (S.calque) ---------- */
  function image() {
    const q = S().calque; if (!q) return null; if (idPhoto !== cle() + q.v) { idPhoto = cle() + q.v; photo = null; absente = true; let d = ""; try { d = localStorage.getItem(cle()) || ""; } catch { /* mémoire fermée */ } const w = d.indexOf("|"); if (+d.slice(0, w) === q.v && /^data:image\/jpeg/.test(d = d.slice(w + 1))) { absente = false; const i = new Image(); i.onload = () => { photo = i; redessiner(); app.rendre(); }; i.src = d; } } return photo;
  }
  const montree = () => !!S().calque?.vu && !!image();
  function dessinerPhoto(g, force) { if (force ? !image() : !montree()) return; const q = S().calque; g.save(); g.translate(q.x, q.y); g.rotate((q.rot * Math.PI) / 180); g.drawImage(photo, -q.l / 2, -q.w / 2, q.l, q.w); g.restore(); }
  const coinsPhoto = () => { const q = S().calque; return coins({ type: "maison", x: q.x, y: q.y, l: q.l, w: q.w, rot: q.rot }); };
  // Range l'image dans ce navigateur, assez légère pour y tenir.
  function garder(c) { let d = "", vieille = null; const v = Date.now(); try { vieille = localStorage.getItem(cle()); } catch { /* rien */ } for (const q of [0.8, 0.6, 0.4, 0.25]) { try { d = c.toDataURL("image/jpeg", q); if (d.length > 1.5e6) { d = ""; continue; } localStorage.setItem(cle(), v + "|" + d); break; } catch { d = ""; } } if (!d) return app.info("Plus de place dans ce navigateur pour garder la photo."); return { v, vieille }; }
  const etatAvant = () => JSON.stringify([S().terrain, S().calque || null, S().nord ?? null]);
  // Le terrain trouvé vu du ciel (ciel.js) : photo déjà à l'échelle, contour et bâtiments, en cm autour du milieu de la photo.
  function poserVue({ image: c, l, w, rot, P, bats, vus }) {
    fermer(); const G = garder(c); if (!G) return; const s = S(), neuf = !s.terrain, avant = etatAvant(); app.memo(); if (neuf) { s.terrain = { l: 2000, w: 2000 }; s.objets ||= []; }
    if (!neuf && dessine()) { // un jardin est déjà dessiné : il ne bouge pas, c'est la photo qu'on tourne et qu'on glisse dessous
      const grande = (L) => L.sort((a, b) => aireForme(b) - aireForme(a))[0] || null, K = calerForme(contourDe(null), P, grande(s.objets.filter((o) => o.type === "maison").map(contourDe)), grande(bats.filter((b) => b.type === "maison").map((b) => b.P)), Number.isFinite(s.nord) ? s.nord - rot : null);
      s.calque = { x: Math.round(K.x), y: Math.round(K.y), l: Math.round(l), w: Math.round(w), rot: tourDe(rot + K.a), vu: true, v: G.v }; caler({ avant, vieille: G.vieille, ciel: { rot, P, vus } }); app.sauver(); return;
    }
    const t = s.terrain, x = Math.round(t.l / 2), y = Math.round(t.w / 2), ici = (Q) => Q.map((p) => [p[0] + x, p[1] + y]); s.nord = (rot + 360) % 360; s.calque = { x, y, l: Math.round(l), w: Math.round(w), rot: s.nord, vu: true, v: G.v };
    E = { o: null, P: ici(P), sel: -1, cote: -1, avant, neuf, vieille: G.vieille, photo: true, t, vus: vus && vus.then((L) => L.map((e) => surPlace(e, ici))) }; app.sauver(); app.rendre(); app.versJardin(); image(); panneau(); recadrer();
  }
  const tourDe = (r) => ((Math.round(r) % 360) + 360) % 360, dessine = () => !S().exemple && (S().planches.some((p) => Number.isFinite(p.x)) || !!S().objets?.length);
  /* Caler la photo sous le plan. E.base + E.fin = son angle ; ciel : le terrain trouvé, autour du milieu de la photo. */
  function caler({ avant, vieille, ciel }) { const q = S().calque; q.vu = true; E = { cale: true, photo: true, o: null, P: [], sel: -1, cote: -1, avant, vieille, ciel, t: S().terrain, base: q.rot, fin: 0 }; app.rendre(); app.versJardin(); image(); panneau(); recadrer(); }
  function recaler() { fermer(); let vieille = null; try { vieille = localStorage.getItem(cle()); } catch { /* rien */ } const avant = etatAvant(); app.memo(); S().calque = { ...S().calque }; caler({ avant, vieille }); }
  const surPlan0 = (ciel) => { const q = { ...S().calque }, a = ((q.rot - ciel.rot) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (P) => P.map(([x, y]) => [q.x + x * c - y * s, q.y + x * s + y * c]); }, surPlan = (P) => surPlan0(E.ciel)(P);
  const surPlace = (e, f, d = 0) => { if (e.P) return { ...e, P: f(e.P) }; const [[x, y]] = f([[e.x, e.y]]); return { ...e, x, y, rot: e.rot + d }; };
  function tourner(d) { E.base = tourDe(E.base + d); S().calque.rot = tourDe(E.base + E.fin); E.touche = true; }
  function finirCale() { const s = S(), q = s.calque, e = E; q.x = Math.round(q.x); q.y = Math.round(q.y); if (e.ciel || q.rot !== JSON.parse(e.avant)[1]?.rot) s.nord = q.rot;
    if (e.ciel?.vus) { const f = surPlan0(e.ciel), d = q.rot - e.ciel.rot; E = { photo: true, o: null, P: contourDe(null), sel: -1, cote: -1, avant: e.avant, vieille: e.vieille, t: e.t, deja: true, vus: e.ciel.vus.then((L) => L.map((z) => surPlace(z, f, d))) }; return trier(); } // ce que la photo montre et qui n'est pas encore sur le plan
    E = null; delete q.seule; q.glisse = true; app.finMemo(); app.sauver(); app.rendre(); panneau(); recadrer(); app.info("Photo placée ✔ Glissez la barre blanche pour comparer avant et après."); }
  // Plutôt changer la forme du terrain : on part du contour de la photo, posé là où elle est, et le plan garde sa place.
  function versCoins() { const e = E; E = { o: null, P: e.ciel ? surPlan(e.ciel.P) : contourDe(null), sel: -1, cote: -1, avant: e.avant, vieille: e.vieille, photo: true, place: true, t: e.t, vus: e.ciel?.vus && (() => { const f = surPlan0(e.ciel), d = S().calque.rot - e.ciel.rot; return e.ciel.vus.then((L) => L.map((z) => surPlace(z, f, d))); })() }; S().nord = S().calque.rot; panneau(); recadrer(); }
  async function choisirPhoto(f) {
    let c; try { const u = URL.createObjectURL(f), i = new Image(); await new Promise((r, x) => { i.onload = r; i.onerror = x; i.src = u; }); URL.revokeObjectURL(u); const e = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)); c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.naturalWidth * e)); c.height = Math.max(1, Math.round(i.naturalHeight * e)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); } catch { return app.info("Cette image ne s'ouvre pas. Essayez une capture d'écran."); }
    fermer(); const G = garder(c); if (!G) return; const { v, vieille } = G;
    const s = S(), neuf = !s.terrain, avant = etatAvant(); app.memo(); if (neuf) { s.terrain = { l: 2000, w: 2000 }; s.objets ||= []; }
    const t = s.terrain, cote = Math.max(t.l, t.w) * 1.4, m = cote / Math.max(c.width, c.height); // à peu près la bonne taille, en attendant l'échelle
    s.calque = { x: Math.round(t.l / 2), y: Math.round(t.w / 2), l: Math.round(c.width * m), w: Math.round(c.height * m), rot: Number.isFinite(s.nord) ? s.nord : 0, vu: true, v }; // le haut de la photo est au nord
    const q = s.calque, a = (q.rot * Math.PI) / 180, d1 = Math.min(q.l, q.w) * 0.25, en = (x) => [q.x + x * Math.cos(a), q.y + x * Math.sin(a)];
    E = { regle: [en(-d1), en(d1)], m: "", avant, neuf, vieille, t }; app.rendre(); app.versJardin(); image(); panneau(); recadrer();
  }
  function mettreEchelle() {
    const v = parseFloat(String(E.m).replace(",", ".")) * 100, q = S().calque, f = v / long(E.regle); if (!(v >= 50 && v <= 20000) || !(q.l * f >= 300 && q.l * f < 100000)) { E.erreur = "Écrivez la distance entre les deux points, en mètres."; return panneau(); }
    q.l = Math.round(q.l * f); q.w = Math.round(q.w * f); app.sauver(); const neuf = E.neuf, avant = E.avant, t = S().terrain; if (!neuf && dessine()) return caler({ avant, vieille: E.vieille }); // le contour part du terrain connu, ou d'un carré sur la photo
    const C = cadreForme(coinsPhoto()), F = !neuf && cadreForme(contourDe(null)), sur = F && F.x > C.x - C.l * 0.15 && F.y > C.y - C.w * 0.15 && F.x + F.l < C.x + C.l * 1.15 && F.y + F.w < C.y + C.w * 1.15, P = !sur ? coins({ type: "maison", x: q.x, y: q.y, l: q.l * 0.6, w: q.w * 0.6, rot: q.rot }) : contourDe(null); E = { o: null, P, sel: -1, cote: -1, avant, neuf, vieille: E.vieille, photo: true, t }; panneau(); recadrer();
  }
  /* ---------- Les coins ---------- */
  const contourDe = (o) => { if (o) return (o.pts || [[-o.l / 2, -o.w / 2], [o.l / 2, -o.w / 2], [o.l / 2, o.w / 2], [-o.l / 2, o.w / 2]]).map((p) => versMonde(o, ...p)); const t = S().terrain; return (t.pts || [[0, 0], [t.l, 0], [t.l, t.w], [0, t.w]]).map((p) => [...p]); };
  function poserForme(o, P) { // les coins du plan → la forme de l'élément, autour de son centre
    const L = P.map((p) => versLocal(o, ...p)), c = cadreForme(L), [x, y] = versMonde(o, c.x + c.l / 2, c.y + c.w / 2), Q = L.map((p) => [Math.round(p[0] - c.x), Math.round(p[1] - c.y)]); o.x = x; o.y = y; o.l = Math.round(c.l); o.w = Math.round(c.w);
    if (estRectangle(Q, o.l, o.w)) delete o.pts; else o.pts = Q.map((p) => [p[0] - o.l / 2, p[1] - o.w / 2]);
  }
  function batir(type, P) { // un bâtiment du cadastre : tourné comme ses murs, et simple rectangle s'il en est presque un
    const o = j.nouveau(type); o.rot = (360 - angleDroit(P)) % 360; o.x = P[0][0]; o.y = P[0][1]; poserForme(o, P); if (P.length === 4 && aireForme(P) > o.l * o.w * 0.95) delete o.pts; S().objets.push(o); return o;
  }
  /* ---------- Ce qui a été reconnu vu du ciel ----------
     Deuxième étape, après les coins : tout est montré sur la photo ; on touche ce qui est faux, on décoche ce qu'on ne veut pas. */
  const FAMILLES = { bati: ["Bâtiments", "#ff9350", ["maison", "cabanon", "serre"]], arbre: ["Arbres", "#9cf06e", ["arbre", "arbuste"]], haie: ["Haies", "#2fd07c", ["haie"]], cloture: ["Clôtures", "#ffe14d", ["cloture", "portail", "portillon"]], sol: ["Allées, terrasses", "#a9dcff", ["allee", "terrasse"]], eau: ["Piscine, bassin", "#2f8dff", ["mare"]], tour: ["Clôturer le reste", "#ffb3e6", []] };
  const famille = (e) => (e.devine ? "tour" : Object.keys(FAMILLES).find((k) => FAMILLES[k][2].includes(e.type)));
  const rectE = (e) => { const a = (e.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), l = e.l / 2, w = Math.max(e.w, 14) / 2; return [[-l, -w], [l, -w], [l, w], [-l, w]].map(([u, v]) => [e.x + u * c - v * s, e.y + u * s + v * c]); };
  const pointsE = (e) => e.P || (e.type === "arbre" || e.type === "arbuste" ? Array.from({ length: 20 }, (_, i) => [e.x + Math.cos((i * Math.PI) / 10) * e.l / 2, e.y + Math.sin((i * Math.PI) / 10) * e.l / 2]) : rectE(e));
  const milieuE = (e) => { if (!e.P) return [e.x, e.y]; const c = cadreForme(e.P); return [c.x + c.l / 2, c.y + c.w / 2]; };
  function trier() {
    const e = E; e.etape = 2; e.sel = e.cote = -1; e.L = null; e.non = new Set(["tour"]); e.t0 = 0; panneau(); recadrer();
    const recu = (L) => { if (E !== e || e.etape !== 2) return; const deja = e.deja ? j.tous() : [], sur = (z) => { const [x, y] = milieuE(z), f = famille(z); return deja.some((o) => (FAMILLES[f][2].includes(o.type) || f === "tour") && j.contient(o, x, y, f === "bati" ? 0 : 60)); };
      e.L = L.filter((z) => dansForme(e.P, ...milieuE(z), { arbre: 100, arbuste: 60, haie: 200, cloture: 80, portail: 80, portillon: 80 }[z.type] ?? 0) && !sur(z)); if (e.deja) for (const k of Object.keys(FAMILLES)) if (deja.some((o) => FAMILLES[k][2].includes(o.type))) e.non.add(k); // déjà dessiné par le jardinier : on n'en rajoute pas sans demander
      e.t0 = performance.now(); panneau(); recadrer(); animer(); };
    e.vus.then(recu, () => recu([]));
  }
  // Les éléments apparaissent l'un après l'autre.
  const DUREE = 320, retard = (i, n) => i * Math.min(45, 1800 / n), calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animer() { const e = E; if (!e?.L || calme()) return redessiner(); redessiner(); if (performance.now() - e.t0 < retard(e.L.length, e.L.length) + DUREE) requestAnimationFrame(() => E === e && animer()); }
  const gardes = () => (E.L || []).filter((z) => !z.ote && !E.non.has(famille(z)));
  const ordreE = (e) => ({ allee: 0, terrasse: 1, mare: 2, maison: 4, cabanon: 5, serre: 5, haie: 6, cloture: 7, portail: 8, portillon: 8 }[e.type] ?? 9);
  function dessinerVus(ctx) {
    const t = performance.now(), n = E.L.length; [...E.L].map((z, i) => [z, i]).sort((a, b) => ordreE(a[0]) - ordreE(b[0])).forEach(([z, i], rang) => {
      const f = famille(z); if (E.non.has(f)) return; const u = calme() ? 1 : Math.max(0, Math.min(1, (t - E.t0 - retard(rang, n)) / DUREE)); if (!u) return; const k = u < 1 ? 1 + 0.35 * (1 - u) ** 2 - 0.4 * (1 - u) ** 4 : 1, [mx, my] = milieuE(z), Q = pointsE(z).map(([x, y]) => ecran(mx + (x - mx) * k, my + (y - my) * k)), coul = FAMILLES[f][1];
      ctx.beginPath(); Q.forEach((q) => ctx.lineTo(...q)); ctx.closePath(); ctx.lineJoin = "round"; if (z.ote) { ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.stroke(); ctx.setLineDash([]); return; }
      ctx.globalAlpha = 0.34 * u; ctx.fillStyle = coul; ctx.fill(); ctx.globalAlpha = u; ctx.lineWidth = 4.5; ctx.strokeStyle = "rgba(15,30,10,.55)"; ctx.stroke(); ctx.lineWidth = 2.2; ctx.strokeStyle = coul; ctx.stroke(); ctx.globalAlpha = 1;
    });
  }
  function taper(px, py) { // enlève l'élément touché, ou le remet
    if (E?.etape !== 2 || !E.L) return false; const d = (z) => { const Q = pointsE(z).map((p) => ecran(...p)), b = bordForme(Q, px, py); return dansForme(Q, px, py, 0) ? -1 : Math.hypot(b[0] - px, b[1] - py); };
    const z = E.L.filter((q) => !E.non.has(famille(q)) && d(q) < (["arbre", "arbuste", "maison", "serre", "allee", "terrasse"].includes(q.type) ? 4 : 13)).sort((a, b) => aireForme(pointsE(a)) - aireForme(pointsE(b)))[0]; if (!z) return false; if (z.ote) delete z.ote; else z.ote = true; return true;
  }
  function htmlVus(fin) {
    if (!E.L) return `<div class="ligne-nom"><b class="metre-titre">Je regarde votre terrain…</b></div><p class="mot attend-vus">Je cherche la maison, les arbres, les haies et les allées sur la photo et le relief.</p><div class="actes"><button type="button" class="btn" data-coins="retour">Retour</button><button type="button" class="btn" data-coins="sans">Passer</button></div>`;
    const K = Object.keys(FAMILLES).map((k) => [k, E.L.filter((z) => famille(z) === k)]).filter(([, L]) => L.length); if (!K.length) return `<div class="ligne-nom"><b class="metre-titre">Rien de plus à placer</b></div><p class="mot">${E.deja ? "Ce que je vois est déjà sur votre plan." : "Je n'ai rien reconnu de sûr ici. Vous placerez la maison et les arbres vous-même."}</p>${fin}`;
    return `<div class="ligne-nom"><b class="metre-titre">Voici ce que je vois</b></div><div class="vus">${K.map(([k, L]) => { const n = L.filter((z) => !z.ote).length; return `<button type="button" data-coins="famille" data-f="${k}" aria-pressed="${!E.non.has(k)}" style="--c:${FAMILLES[k][1]}"><i></i>${FAMILLES[k][0]} <b>${k === "tour" ? mt(Math.round(L.filter((z) => !z.ote).reduce((s, z) => s + z.l, 0) / 10) * 10) : n}</b></button>`; }).join("")}</div><p class="mot">Quelque chose de faux ? Touchez-le pour l'enlever. Tout se change aussi après.</p>${fin}`;
  }
  const placerVus = (dx, dy) => poserVus(gardes(), dx, dy);
  function poserVus(L, dx = 0, dy = 0) { // du dessin sur la photo aux vrais éléments du plan
    const s = S(), N = {}; for (const z of L.sort((a, b) => ordreE(a) - ordreE(b)).slice(0, Math.max(0, 260 - s.objets.length))) {
      let o; if (z.P) { let P = z.P; if (z.type === "mare" && z.rond) { const c = cadreForme(P), r = Math.sqrt(aireForme(P) / 4); P = Array.from({ length: 14 }, (_, i) => [c.x + c.l / 2 + r * Math.cos((i * Math.PI) / 7), c.y + c.w / 2 + r * Math.sin((i * Math.PI) / 7)]); } if (P.length > POINTS_MAX || formeCroisee(P)) continue; o = batir(z.type, P.map(([x, y]) => [x + dx, y + dy])); }
      else { o = j.nouveau(z.type); Object.assign(o, { x: z.x + dx, y: z.y + dy, l: Math.max(20, Math.round(z.l)), w: Math.max(5, Math.round(z.w)), rot: ((z.rot % 360) + 360) % 360 }); if (z.type === "arbre" || z.type === "arbuste") { o.rot = 0; o.w = o.l; } s.objets.push(o); }
      const A = TYPES_JARDIN[z.type].aspects; if (A) o.aspect = A.includes(z.aspect) ? z.aspect : { arbre: "feuillu", arbuste: "arbuste" }[z.type] || A[0]; if (z.haut) o.haut = z.haut; if (z.mur) o.mur = z.mur; j.dansTerrain(o); N[famille(z)] = (N[famille(z)] || 0) + 1;
    } return L.length;
  }
  const bon = (P) => { const c = cadreForme(P), min = E.o ? 30 : 200; return P.length >= 3 && !formeCroisee(P) && aireForme(P) >= (E.o ? 1500 : 2e4) && c.l >= min && c.w >= min && c.l <= PLAN_MAX && c.w <= PLAN_MAX; };
  function tenter(P) { if (!bon(P)) return false; E.P = P; E.touche = true; if (E.o) poserForme(E.o, P); return true; }
  function ouvrir(o) { fermer(); E = { o: o || null, P: contourDe(o), sel: -1, cote: -1, avant: JSON.stringify(o || null), t: S().terrain }; panneau(); redessiner(); }
  function fermer() { // sans garder
    if (!E) return; const e = E; E = null; if (e.o) { const a = JSON.parse(e.avant); for (const k of ["x", "y", "l", "w", "pts"]) if (a[k] === undefined) delete e.o[k]; else e.o[k] = a[k]; }
    else if ((e.regle || e.photo) && S().calque) { const [t, q, n] = JSON.parse(e.avant), s = S(); s.terrain = t; if (n === null) delete s.nord; else s.nord = n; if (q) s.calque = q; else delete s.calque; try { if (e.vieille) localStorage.setItem(cle(), e.vieille); else localStorage.removeItem(cle()); } catch { /* rien */ } app.finMemo(); }
    panneau(); if (e.photo) dispatchEvent(new Event("mister-terrain"));
  }
  function finir() {
    const e = E, s = S(); if (e.o) { const P = e.P, touche = e.touche; fermer(); if (touche) { app.memo(); poserForme(e.o, P); } app.fini(e.o); return; }
    if (e.vus && e.etape !== 2) return trier();
    if (e.deja) { const n = placerVus(0, 0); E = null; if (s.calque) { delete s.calque.seule; s.calque.glisse = true; } app.finMemo(); app.sauver(); app.rendre(); panneau(); recadrer(); return app.info(n ? `${n} élément${n > 1 ? "s" : ""} ajouté${n > 1 ? "s" : ""} à votre plan ✔ Touchez-en un pour le changer.` : "Photo placée ✔ Glissez la barre blanche pour comparer avant et après."); }
    const vus = e.etape === 2 && e.L; if (e.photo && !e.neuf && s.calque && s.planches.length) s.calque.glisse = true; /* un jardin déjà dessiné : on montre tout de suite l'avant / après */ const c = cadreForme(e.P), v = s.terrain, l = Math.round(c.l), w = Math.round(c.w); if (!e.photo) app.memo();
    const P = nettoyerForme(e.P.map(([x, y]) => [x - c.x, y - c.y]), l, w), dx = e.photo && !e.neuf && !e.place ? l / 2 - v.l / 2 : -c.x, dy = e.photo && !e.neuf && !e.place ? w / 2 - v.w / 2 : -c.y; // photo : l'ancien plan vient au milieu du nouveau contour
    s.terrain = { l, w, ...(P ? { pts: P } : {}) }; if (s.calque) { s.calque.x = Math.round(s.calque.x - c.x); s.calque.y = Math.round(s.calque.y - c.y); }
    app.deplacerTout(dx, dy); const n = vus ? placerVus(-c.x, -c.y) : 0; if (n) j.ranger(); E = null; app.finMemo(); app.sauver(); app.rendre(); panneau(); recadrer(); app.info(n ? `Votre jardin est dessiné ✔ ${n} élément${n > 1 ? "s" : ""} placé${n > 1 ? "s" : ""}. Ajoutez maintenant vos planches.` : e.photo && s.calque?.glisse ? "Photo placée ✔ Glissez la barre blanche pour comparer avant et après." : e.photo ? "Terrain tracé ✔ Placez maintenant la maison, les terrasses… par-dessus la photo." : "Terrain modifié ✔"); if (e.photo) dispatchEvent(new Event("mister-terrain"));
  }
  // Où sont les poignées à l'écran : coins, « + » au milieu des côtés, étiquettes de longueur.
  function poignees() {
    const C = cotesForme(E.P), g = E.P.reduce((q, p) => [q[0] + p[0] / E.P.length, q[1] + p[1] / E.P.length], [0, 0]); void g;
    return C.map(([a, b], i) => { const A = ecran(...a), B = ecran(...b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], cm = long([a, b]) || 1, n = [(b[1] - a[1]) / cm, -(b[0] - a[0]) / cm], s = dansForme(E.P, (a[0] + b[0]) / 2 + n[0] * 3, (a[1] + b[1]) / 2 + n[1] * 3, 0) ? -1 : 1, d = Math.max(1, cm / 100), N = ecran((a[0] + b[0]) / 2 + n[0] * s * d, (a[1] + b[1]) / 2 + n[1] * s * d), h = Math.hypot(N[0] - M[0], N[1] - M[1]) || 1; return { i, A, B, L, cm, M, plus: L > 56 && E.P.length < POINTS_MAX, txt: L > 30 ? [M[0] + ((N[0] - M[0]) / h) * 34, M[1] + ((N[1] - M[1]) / h) * 19] : null }; });
  }
  // Renvoie ce qui bouge avec le doigt : f(dx, dy à l'écran), ou null (le doigt déplace la vue).
  function toucher(px, py) {
    if (E.etape === 2) return null;
    const d = (q) => (q ? Math.hypot(q[0] - px, q[1] - py) : 1e9);
    if (E.regle) { const i = d(ecran(...E.regle[0])) < d(ecran(...E.regle[1])) ? 0 : 1; if (d(ecran(...E.regle[i])) > 34) return null; const a = [...E.regle[i]]; return { bouger: (x, y) => { const [u, v] = versSol(x, y); E.regle[i] = [a[0] + u, a[1] + v]; }, annuler: () => { E.regle[i] = a; } }; }
    if (E.cale) { const q = S().calque, a = [q.x, q.y]; return { bouger: (x, y) => { const [u, v] = versSol(x, y); q.x = a[0] + u; q.y = a[1] + v; E.touche = true; }, annuler: () => { [q.x, q.y] = a; } }; }
    const H = poignees(), k = H.reduce((m, q) => (d(q.A) < d(m.A) ? q : m)), avant = E.P, tenir = (i) => { const a = [...E.P[i]]; E.sel = i; E.cote = -1; return { bouger: (x, y) => { const [u, v] = versSol(x, y); glisser(i, a[0] + u, a[1] + v); }, annuler: () => { E.P = avant; E.sel = -1; if (E.o) poserForme(E.o, avant); } }; };
    if (d(k.A) < 26) return tenir(k.i);
    const p = H.find((q) => q.plus && d(q.M) < 15); if (p) { const [a, b] = cotesForme(E.P)[p.i]; E.P = [...E.P.slice(0, p.i + 1), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ...E.P.slice(p.i + 1)]; return tenir(p.i + 1); }
    const t = H.find((q) => q.txt && Math.abs(q.txt[0] - px) < 28 && Math.abs(q.txt[1] - py) < 15); if (t) { E.cote = t.i; E.sel = -1; E.ecrire = true; return { bouger() {}, annuler() {} }; }
    return null;
  }
  function glisser(i, x, y) { // au pas de 5 cm ; tout près de l'aplomb d'un coin voisin, il s'y met
    const n = E.P.length, u = 4 / j.k(); x = Math.round(x / 5) * 5; y = Math.round(y / 5) * 5; for (const v of [(i + n - 1) % n, (i + 1) % n]) { if (Math.abs(E.P[v][0] - x) < u) x = E.P[v][0]; if (Math.abs(E.P[v][1] - y) < u) y = E.P[v][1]; } tenter(E.P.map((p, z) => (z === i ? [x, y] : p)));
  }
  const angle = (i) => { const n = E.P.length, a = E.P[(i + n - 1) % n], b = E.P[i], c = E.P[(i + 1) % n], u = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]), d = Math.abs(((u * 180) / Math.PI + 540) % 360 - 180); return Math.round(d); };
  function equerre(i) { // le coin glisse sur le cercle qui a ses deux voisins pour diamètre : l'angle y est droit
    const n = E.P.length, a = E.P[(i + n - 1) % n], b = E.P[i], c = E.P[(i + 1) % n], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], r = long([a, c]) / 2, d = long([m, b]) || 1; return tenter(E.P.map((p, z) => (z === i ? [m[0] + ((b[0] - m[0]) / d) * r, m[1] + ((b[1] - m[1]) / d) * r] : p)));
  }
  function dessiner(ctx) {
    const rond = ([x, y], r, fond, bord, e) => { ctx.fillStyle = fond; ctx.strokeStyle = bord; ctx.lineWidth = e; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); }, ligne = (Q, f, coul, e) => { ctx.strokeStyle = coul; ctx.lineWidth = e; ctx.lineJoin = "round"; ctx.beginPath(); Q.forEach((q) => ctx.lineTo(...q)); if (f) ctx.closePath(); ctx.stroke(); };
    if (E.regle) { const Q = E.regle.map((p) => ecran(...p)); ligne(Q, false, "rgba(40,35,0,.7)", 6); ligne(Q, false, "#ffd84d", 3); for (const q of Q) { rond(q, 15, "rgba(255,216,77,.25)", "#ffd84d", 3); rond(q, 2.5, "#d9472b", "#fff", 1); } return; }
    if (E.cale) { if (E.ciel) { const Q = surPlan(E.ciel.P).map((p) => ecran(...p)); ligne(Q, true, "rgba(40,35,0,.65)", 6); ligne(Q, true, "#ffd84d", 3); } return; }
    if (E.etape === 2) { const Q = E.P.map((p) => ecran(...p)); ligne(Q, true, "rgba(20,40,20,.6)", 5); ligne(Q, true, "#fff", 2); if (E.L) dessinerVus(ctx); return; }
    const H = poignees(), Q = H.map((q) => q.A); ligne(Q, true, "rgba(20,40,20,.6)", 6); ligne(Q, true, "#fff", 3); const c = H[E.cote]; if (c) ligne([c.A, c.B], false, "#ffd84d", 5);
    for (const q of H) { if (q.plus) { rond(q.M, 8, "#1f4d2b", "#fff", 2); ctx.beginPath(); ctx.moveTo(q.M[0] - 4, q.M[1]); ctx.lineTo(q.M[0] + 4, q.M[1]); ctx.moveTo(q.M[0], q.M[1] - 4); ctx.lineTo(q.M[0], q.M[1] + 4); ctx.stroke(); } if (q.txt) pastille(mt(Math.round(q.cm / 5) * 5), ...q.txt, q.i === E.cote ? "#ffd84d" : "#fff", "#1f4d2b"); }
    H.forEach((q, i) => rond(q.A, 10, i === E.sel ? "#ffd84d" : "#fff", "#1f4d2b", 3));
  }
  function html() {
    const fin = (t, a) => `<div class="actes"><button type="button" class="btn" data-coins="annuler">Annuler</button><button type="button" class="btn plein" data-coins="${a}">${t}</button></div>`;
    if (E.regle) return `<div class="ligne-nom"><b class="metre-titre">L'échelle de la photo</b><button type="button" class="btn-note" data-coins="tourner" aria-label="Tourner la photo d'un quart de tour">↻ 90°</button></div><p class="mot">Glissez les deux ronds aux bouts d'une longueur connue : la barre « 10 m » de la photo, un mur…</p><div class="ligne-cote"><label>Distance entre les ronds<input type="text" inputmode="decimal" data-coins="m" value="${esc(E.m)}" placeholder="ex. 10"></label><em>m</em></div>${E.erreur ? `<p class="mot manque">${E.erreur}</p>` : ""}${fin("Continuer", "echelle")}`;
    if (E.cale) return `<div class="ligne-nom"><b class="metre-titre">Placez la photo sous votre plan</b></div><p class="mot">Glissez la photo avec le doigt et tournez-la${E.ciel ? " : la ligne jaune doit tomber sur le bord de votre terrain" : " jusqu'à ce qu'elle tombe sur votre plan"}.</p>
      <div class="cale"><button type="button" class="btn-note" data-coins="gauche" aria-label="Tourner la photo d'un quart de tour vers la gauche">↺ 90°</button><input type="range" min="-45" max="45" step="1" value="${E.fin}" data-coins="fin" aria-label="Tourner la photo peu à peu, en degrés"><button type="button" class="btn-note" data-coins="droite" aria-label="Tourner la photo d'un quart de tour vers la droite">↻ 90°</button></div>
      <button type="button" class="lien" data-coins="forme">${E.ciel ? "Prendre la forme du terrain de la photo" : "Retracer le terrain sur la photo"}</button>${fin(E.ciel?.vus ? "Continuer" : "Terminé", "finir")}`;
    if (E.etape === 2) return htmlVus(`<div class="actes"><button type="button" class="btn" data-coins="${E.deja ? "annuler" : "retour"}">${E.deja ? "Annuler" : "Retour"}</button><button type="button" class="btn plein" data-coins="finir">${gardes().length ? "Placer sur le plan" : "Terminé"}</button></div>`);
    const C = cotesForme(E.P), s = E.sel, c = E.cote;
    return `<div class="ligne-nom"><b class="metre-titre">Les coins : ${E.o ? esc(nom(E.o)) : "terrain"}</b><span class="aire">${m2(Math.round(aireForme(E.P)))}</span></div>` +
      (c >= 0 ? `<div class="ligne-cote"><label>Longueur de ce côté<input type="text" inputmode="decimal" data-coins="cote" value="${String(Math.round(long(C[c]) / 5) / 20).replace(".", ",")}"></label><em>m</em></div>${E.erreur ? `<p class="mot manque">${E.erreur}</p>` : ""}` : s >= 0 ? `<p class="mot">Angle de ${angle(s)}°</p><div class="actes">${angle(s) === 90 ? "" : '<button type="button" class="btn" data-coins="equerre">Mettre à 90°</button>'}${E.P.length > 3 ? '<button type="button" class="btn" data-coins="oter">Retirer ce coin</button>' : ""}</div>` : `<p class="mot">Glissez les coins${E.photo ? " sur ceux de votre terrain" : ""}. Touchez ＋ pour en ajouter un, une longueur pour l'écrire.</p>`) + fin(E.vus ? "Continuer" : "Terminé", "finir");
  }
  function clic(b) {
    const a = b.dataset.coins; if (!E || !a) return; if (a === "annuler") { const p = E.regle || E.photo; fermer(); app.rendre(); if (p) recadrer(); return redessiner(); } if (a === "finir") return E.cale ? finirCale() : finir(); if (a === "forme") return versCoins(); if (a === "retour") { E.etape = 0; E.L = null; panneau(); return recadrer(); } if (a === "sans") { E.L = []; return finir(); } if (a === "famille") { const f = b.dataset.f; if (!E.non.delete(f)) E.non.add(f); panneau(); return redessiner(); } if (a === "gauche" || a === "droite") { tourner(a === "gauche" ? -90 : 90); return redessiner(); } if (a === "echelle") { const z = $("#panneau [data-coins=m]"); if (z) E.m = z.value; return mettreEchelle(); }
    if (a === "tourner") { const q = S().calque; q.rot = (q.rot + 90) % 360; const c = [q.x, q.y]; E.regle = E.regle.map(([x, y]) => [c[0] - (y - c[1]), c[1] + (x - c[0])]); recadrer(); }
    if (a === "equerre") equerre(E.sel); if (a === "oter" && tenter(E.P.filter((_, i) => i !== E.sel))) E.sel = -1; panneau(); redessiner();
  }
  function change(z) {
    const a = z.dataset.coins; if (!E || !a) return; if (a === "fin") { E.fin = +z.value; tourner(0); return redessiner(); } if (a === "m") { E.m = z.value; E.erreur = ""; return; }
    if (a === "cote") { const v = parseFloat(z.value.replace(",", ".")) * 100; E.erreur = v >= 10 && v <= PLAN_MAX * 1.5 && tenter(changerCote(E.P, E.cote, v)) ? "" : "Cette longueur ne va pas avec les autres côtés."; panneau(); redessiner(); }
  }
  return { poserVus, actif: () => !!E, enPhoto: () => !!(E && (E.regle || E.photo)), regle: () => !!E?.regle, elt: () => E?.o || null, cale: () => !!E?.cale, recaler, contour: () => (E && !E.o && !E.regle && !E.cale && !E.deja ? E.P : null), cle: () => JSON.stringify([!!E.cale, !!E.regle, E.o?.id, E.sel, E.cote, E.erreur, E.regle ? 0 : E.P, E.etape === 2 && [E.L && E.L.map((z) => (z.ote ? 1 : 0)).join(""), [...E.non]]]), html, clic, change, toucher, dessiner, ouvrir, fermer, perdu: () => !!E && (E.o ? !j.tous().includes(E.o) : S().terrain !== E.t || ((E.regle || E.photo) && !S().calque)), oublier() { E = null; }, zone: () => (E?.etape === 2 ? E.P : null), vide(px, py) { if (E.etape === 2) return void taper(px, py); E.sel = E.cote = -1; E.erreur = ""; }, ecrire: () => { const e = E?.ecrire; if (E) E.ecrire = false; return e; },
    choisirPhoto, poserVue, dessinerPhoto, montree, chargee: () => !!image(), coinsPhoto, aPhoto: () => !!S().calque && !!image(), manque: () => !!S().calque && !image() && absente, relire() { idPhoto = ""; if (image() || S().calque) app.rendre(); }, vues: () => { const q = S().calque; return !q?.vu ? "dessin" : q.seule ? "photo" : q.glisse ? "glisse" : "deux"; }, voir(v) { const q = S().calque; if (!q) return; q.vu = v !== "dessin"; delete q.seule; delete q.glisse; if (v === "photo") q.seule = true; if (v === "glisse") q.glisse = true; app.sauver(); redessiner(); }, retirer() { try { localStorage.removeItem(cle()); } catch { /* rien */ } delete S().calque; app.sauver(); app.rendre(); redessiner(); } };
}
