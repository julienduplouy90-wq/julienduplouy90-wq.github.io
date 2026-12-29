"use strict";
/* Trouver son terrain vu du ciel : une adresse, puis on touche sa parcelle sur la photo aérienne.
   Photo : IGN, BD ORTHO. Parcelles et bâtiments : cadastre (IGN, Parcellaire Express). Licence ouverte 2.0, sans clé.
   Hauteurs et relevé classé : IGN, LiDAR HD ; nature du sol : IGN, CoSIA ; photo infrarouge : IGN ; rues et bâtiments : IGN, BD TOPO. reperer.js y lit les toits, les arbres, les haies, les allées…
   Repère local en mètres autour du point cherché : x vers l'est, y vers le sud. */
const IGN = "https://data.geopf.fr/";
const REPERER_URL = "reperer.js" + (document.currentScript ? new URL(document.currentScript.src).search : ""); // reconnaissance : chargée seulement quand on s'en sert
// Mètres par degré à cette latitude.
function metresParDegre(lat) { const f = (lat * Math.PI) / 180; return [111412.84 * Math.cos(f) - 93.5 * Math.cos(3 * f), 111132.954 - 559.822 * Math.cos(2 * f) + 1.175 * Math.cos(4 * f)]; }
// Enlève les points inutiles d'un contour fermé, à `tol` près.
function simplifierContour(P, tol) {
  const n = P.length; if (n < 4) return P;
  let a = 0, b = 0, m = -1; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]); if (d > m) { m = d; a = i; } } m = -1; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i][0] - P[a][0], P[i][1] - P[a][1]); if (d > m) { m = d; b = i; } }
  const Q = P.slice(a).concat(P.slice(0, a)), k = (b - a + n) % n, garde = new Set([0, k]), pile = [[0, k], [k, n]];
  while (pile.length) { const [i, j] = pile.pop(); let d = tol, q = -1; for (let z = i + 1; z < j; z++) { const s = surSegment(Q[i], Q[j % n], ...Q[z]), e = Math.hypot(s[0] - Q[z][0], s[1] - Q[z][1]); if (e > d) { d = e; q = z; } } if (q > 0) { garde.add(q); pile.push([i, q], [q, j]); } }
  return Q.filter((_, i) => garde.has(i));
}
// Au plus `max` coins, en restant le plus fidèle possible.
function contourSimple(P, max, tol = 0.12) { let Q = P; for (let t = tol; t < 20; t *= 1.35) { Q = simplifierContour(P, t); if (Q.length <= max && Q.length > 2 && !formeCroisee(Q)) return Q; } return Q.length > 2 && Q.length <= max ? Q : null; }
/* Le contour de plusieurs parcelles qui se touchent : on les peint sur une grille, puis on suit le bord.
   Renvoie le plus grand morceau, et si tout tenait en un seul. cadre : ne garder que ce rectangle. */
function reunirContours(L, cadre) {
  const C = cadre || cadreForme(L.flat()), pas = Math.max(cadre ? 0.2 : 0.1, Math.max(C.l, C.w) / 1200), c = document.createElement("canvas"); c.width = Math.ceil(C.l / pas) + 6; c.height = Math.ceil(C.w / pas) + 6;
  const g = c.getContext("2d", { willReadFrequently: true }), W = c.width, H = c.height; g.lineWidth = 2; g.lineJoin = "round"; if (cadre) { g.beginPath(); g.rect(3, 3, C.l / pas, C.w / pas); g.clip(); }
  for (const P of L) { g.beginPath(); for (const [x, y] of P) g.lineTo((x - C.x) / pas + 3, (y - C.y) / pas + 3); g.closePath(); g.fill(); g.stroke(); }
  const D = g.getImageData(0, 0, W, H).data, M = new Uint8Array(W * H); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] > 127 ? 1 : 0;
  let mieux = null, tailles = []; const N = new Uint8Array(W * H);
  for (let i = 0; i < M.length; i++) { if (!M[i] || N[i]) continue; const f = [i]; N[i] = 1; for (let z = 0; z < f.length; z++) for (const d of [1, -1, W, -W]) { const v = f[z] + d; if (M[v] && !N[v]) { N[v] = 1; f.push(v); } } tailles.push(f.length); if (!mieux || f.length > mieux.n) mieux = { n: f.length, i }; }
  if (!mieux) return null; const plein = (x, y) => M[y * W + x] === 1, X0 = mieux.i % W, Y0 = Math.floor(mieux.i / W), P = []; let x = X0, y = Y0, d = 0; // le bord, le plein à droite
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], av = [[0, -1, 0, 0], [0, 0, -1, 0], [-1, 0, -1, -1], [-1, -1, 0, -1]]; // devant à gauche, devant à droite, selon le sens
  for (let z = 0; z < 4 * W * H; z++) { P.push([x, y]); x += DX[d]; y += DY[d]; if (x === X0 && y === Y0) break; const [a, b, e, f] = av[d]; if (plein(x + a, y + b)) d = (d + 3) % 4; else if (!plein(x + e, y + f)) d = (d + 1) % 4; }
  return { P: simplifierContour(P.map(([u, v]) => [(u - 3) * pas + C.x, (v - 3) * pas + C.y]), pas * 1.6), seul: tailles.filter((t) => t * pas * pas > 2).length === 1 };
}
// De combien de degrés tourner le plan pour que le plus long côté soit bien droit (45° au plus : le nord reste plutôt en haut).
function angleDroit(P) { const [a, b] = cotesForme(P).reduce((m, q) => (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]) ? q : m)), d = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; return Math.round(((((-d + 45) % 90) + 90) % 90) - 45); }

const COTE_MAX = 198; // m : le plan va jusqu'à 200 m ; d'un terrain plus grand, on garde un carré de ce côté

function creerCiel({ $, esc, m2, ouvrirDlg, poserVue }) {
  const toile = $("#cielToile"), g = toile.getContext("2d"); let O = null, V = null, img = null, parcelles = new Map(), batis = new Map(), pris = new Set(), trouve = [], tempo = 0, tour = 0, tourV = 0, demande = 0, occupe = false, refus = "", attend = null, garde = null; // refus : à laisser affiché ; attend : touché avant l'arrivée des contours ; garde : ce qui ira sur le plan
  const dire = (t) => { $("#cielAide").textContent = t; }, versLL = (x, y) => [O.lon + x / O.kx, O.lat - y / O.ky], versM = ([lon, lat]) => [(lon - O.lon) * O.kx, (O.lat - lat) * O.ky], taille = () => [toile.clientWidth, toile.clientHeight];
  const aller = async (u) => { const a = new AbortController(), t = setTimeout(() => a.abort(), 15000); try { const r = await fetch(u, { signal: a.signal }); if (!r.ok) throw new Error("ign"); return await r.json(); } finally { clearTimeout(t); } };
  const cadreLL = (x1, y1, x2, y2) => { const [o, n] = versLL(x1, y1), [e, s] = versLL(x2, y2); return { o, n, e, s }; };
  const photo = (x1, y1, x2, y2, l, h) => new Promise((ok, non) => { const b = cadreLL(x1, y1, x2, y2), i = new Image(), t = setTimeout(() => { i.src = ""; non(new Error("ign")); }, 20000); i.crossOrigin = "anonymous"; i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); non(new Error("ign")); }; i.src = `${IGN}wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:4326&FORMAT=image/jpeg&WIDTH=${l}&HEIGHT=${h}&BBOX=${[b.s, b.o, b.n, b.e].map((v) => v.toFixed(7))}`; });
  const formes = async (couche, x1, y1, x2, y2) => { const b = cadreLL(x1, y1, x2, y2), aller2 = (u) => aller(u).catch(() => aller(u)), r = await aller2(`${IGN}wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=CADASTRALPARCELS.PARCELLAIRE_EXPRESS:${couche}&OUTPUTFORMAT=application/json&COUNT=1500&SRSNAME=EPSG:4326&BBOX=${[b.o, b.s, b.e, b.n].map((v) => v.toFixed(7))},EPSG:4326`); return (r.features || []).map((f) => ({ id: String(f.properties.idu || f.properties.gid), leger: /l[ée]g/i.test(f.properties.type || ""), P: (f.geometry?.type === "Polygon" ? [f.geometry.coordinates] : f.geometry?.coordinates || []).map((q) => q[0].slice(0, -1).map(versM)).filter((q) => q.length > 2) })).filter((f) => f.P.length); };
  /* ---------- Reconnaître ce qu'il y a sur le terrain ----------
     P : le contour, en mètres. Renvoie { relief, L } en mètres depuis (x1, y1), ou null si l'IGN n'a pas répondu. */
  const carte = (couche, format, x1, y1, x2, y2, l, h) => { const b = cadreLL(x1, y1, x2, y2); return `${IGN}wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${couche}&STYLES=&CRS=EPSG:4326&FORMAT=${encodeURIComponent(format)}&WIDTH=${l}&HEIGHT=${h}&BBOX=${[b.s, b.o, b.n, b.e].map((v) => v.toFixed(8))}`; };
  const brut = async (u) => { for (let k = 0; ; k++) { const a = new AbortController(), t = setTimeout(() => a.abort(), 20000); try { const r = await fetch(u, { signal: a.signal }); if (!r.ok) throw new Error("ign"); return await r.arrayBuffer(); } catch (e) { if (k) throw e; } finally { clearTimeout(t); } } };
  const points = async (couche, format, ...B) => { const l = B[4], h = B[5], i = await createImageBitmap(new Blob([await brut(carte(couche, format, ...B))], { type: format })), c = document.createElement("canvas"); c.width = l; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, l, h).data; };
  const vecteurs = async (couche, x1, y1, x2, y2) => { const b = cadreLL(x1, y1, x2, y2), r = await aller(`${IGN}wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:${couche}&OUTPUTFORMAT=application/json&COUNT=600&SRSNAME=EPSG:4326&BBOX=${[b.o, b.s, b.e, b.n].map((v) => v.toFixed(7))},EPSG:4326`); return (r.features || []).flatMap((f) => { const g = f.geometry, T = !g ? [] : /^Multi/.test(g.type) ? g.coordinates : [g.coordinates]; return T.map((q) => ({ p: f.properties, L: (/Polygon/.test(g.type) ? q[0].slice(0, -1) : q).map(versM) })); }); };
  async function regarder(P) {
    const M = 8, F = cadreForme(P), x1 = F.x - M, y1 = F.y - M, L = F.l + 2 * M, H = F.w + 2 * M, pas = Math.max(0.25, Math.sqrt((L * H) / 2.2e5)), l = Math.ceil(L / pas), h = Math.ceil(H / pas), B = [x1, y1, x1 + l * pas, y1 + h * pas, l, h], ici = (Q) => Q.map(([x, y]) => [x - x1, y - y1]), rien = () => null;
    const grille = async (c) => { const T = new Float32Array(await brut(carte(c, "image/x-bil;bits=32", ...B))); if (T.length !== l * h) throw new Error("ign"); return T; };
    /* Deux cartes déjà prêtes à l'IGN : la couverture du sol lue par son IA (bâtiment, dur, pelouse, arbre, piscine, serre…), les deux plus récentes qui couvrent le lieu ; et le relevé laser trié (sol, végétation, bâtiment).
       Elles disent ce que c'est ; reperer.js en tire la forme exacte avec la photo et les hauteurs. Sans elles, il se débrouille. */
    const plate = (c) => points(c, "image/png", ...B).then((D) => { for (let i = 3; i < D.length; i += 4) if (D[i]) return D; return null; }).catch(rien);
    const cosia = Promise.all(["2024-2026", "2021-2023"].map((a) => plate(`IGNF_COSIA_${a}`))).then(async ([a, b]) => (a && b ? [a, b] : [a || b, await plate("IGNF_COSIA_2017-2020")])).then(([a, b]) => (a ? [a, b] : [b, null]));
    let fin = false; const hauteur = grille("IGNF_LIDAR-HD_MNH_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93").then((T) => (T.filter((v) => v < -50).length < T.length * 0.3 ? T : null)).catch(rien).then(async (T) => { fin = !!T; if (T) return T; const [s, t] = await Promise.all([grille("ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES.MNS"), grille("ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES")]); return s.map((v, i) => v - t[i]); }).catch(rien); // là où le LiDAR n'est pas encore passé : un relevé plus grossier
    const [[sol, solAvant], laser, T, rgb, irc, cad, topo, rues] = await Promise.all([cosia, plate("IGNF_LIDAR-HD_CLASS"), hauteur, points("ORTHOIMAGERY.ORTHOPHOTOS", "image/jpeg", ...B), points("ORTHOIMAGERY.ORTHOPHOTOS.IRC", "image/jpeg", ...B).catch(rien), formes("batiment", ...B.slice(0, 4)).catch(() => [...batis.values()]), vecteurs("batiment", ...B.slice(0, 4)).catch(() => []), vecteurs("troncon_de_route", ...B.slice(0, 4)).catch(() => [])]);
    const bat = cad.flatMap((b) => b.P.map((Q) => ({ leger: b.leger, P: Q }))); for (const b of topo) { const c = cadreForme(b.L), m = [c.x + c.l / 2, c.y + c.w / 2]; if (b.L.length > 2 && !bat.some((q) => dansForme(q.P, ...m, 0.5))) bat.push({ leger: !!b.p.construction_legere, P: b.L }); } // un bâtiment que le cadastre ne connaît pas encore
    const E = { pas, l, h, H: T, fin, rgb, irc, cosia: sol, cosiaAvant: solAvant, laser, terrain: ici(P), batis: bat.map((b) => ({ ...b, P: ici(b.P) })), routes: rues.map((r) => ({ large: +r.p.largeur_de_chaussee || 3, L: ici(r.L) })) };
    return { ...(await calculer(E)), x1, y1 };
  }
  const calculer = (E) => new Promise((ok, non) => {
    const direct = async () => { if (typeof REPERER === "undefined") await new Promise((o, n) => { const s = document.createElement("script"); s.src = REPERER_URL; s.onload = o; s.onerror = n; document.head.append(s); }); return REPERER.reperer(E); }; // si le navigateur refuse le fil à part
    let w; try { w = new Worker(REPERER_URL); } catch { return void direct().then(ok, non); } const t = setTimeout(() => { w.terminate(); non(new Error("long")); }, 45000);
    w.onmessage = (e) => { clearTimeout(t); w.terminate(); if (e.data.r) ok(e.data.r); else non(new Error(e.data.erreur)); }; w.onerror = () => { clearTimeout(t); w.terminate(); direct().then(ok, non); }; w.postMessage(E);
  });
  // Les éléments trouvés, tournés comme le plan, en cm autour du milieu de la photo.
  const surLePlan = (R, plan, rot) => R.L.map((e) => { const p = ([x, y]) => plan([x + R.x1, y + R.y1]), cm = (v) => (v > 0 ? Math.round(v * 100) : undefined), r = { type: e.type, aspect: e.aspect, haut: cm(e.faite ?? e.haut), mur: cm(e.mur), devine: e.devine, rond: e.rond }; if (e.P) return { ...r, P: e.P.map(p) }; const [x, y] = p([e.x, e.y]); return { ...r, x, y, l: (e.d ?? e.l) * 100, w: (e.d ?? e.w) * 100, rot: ((e.rot || 0) * 180) / Math.PI + rot }; });
  /* ---------- Chercher ---------- */
  // avant : pour un nouveau potager, le créer juste avant de poser le terrain (faux = impossible). sansSuite : la fenêtre s'est fermée sans terrain choisi.
  let avant = null, sansSuite = null;
  function ouvrir(creer) { avant = typeof creer === "function" ? creer : null; $("#cielT").textContent = avant ? "Mon nouveau terrain" : "Mon terrain vu du ciel"; $("#cielQ").value = ""; $("#cielListe").innerHTML = ""; $("#cielVue").hidden = true; O = null; dire("Écrivez votre adresse, ou au moins la rue et la ville."); ouvrirDlg("#cielDlg"); $("#cielQ").focus(); }
  /* Venu de la page de présentation avec une adresse : on montre tout de suite son jardin. */
  function ouvrirA({ lon, lat, large, texte }, creer, sinon) { ouvrir(creer); $("#cielT").textContent = "Touchez votre terrain"; $("#cielQ").value = texte || ""; sansSuite = sinon; montrer(lon, lat, large || 0); }
  $("#cielDlg").addEventListener("close", () => { const f = sansSuite; sansSuite = null; f?.(); });
  $("#cielQ").addEventListener("input", () => { clearTimeout(tempo); tempo = setTimeout(chercher, 300); });
  $("#cielQ").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#cielListe button")?.focus(); } });
  async function chercher() {
    const v = $("#cielQ").value.trim(), moi = ++tour; if (v.length < 4) { $("#cielListe").innerHTML = ""; return; }
    try { const r = await aller(`${IGN}geocodage/search?limit=5&autocomplete=1&q=${encodeURIComponent(v.slice(0, 180))}`); if (moi !== tour) return; trouve = r.features || []; $("#cielListe").innerHTML = trouve.map((f, i) => `<li><button type="button" data-ciel="${i}">${esc(f.properties.label)}</button></li>`).join(""); dire(trouve.length ? "Touchez votre adresse." : "Adresse introuvable. Essayez la rue et la ville."); }
    catch { if (moi === tour) dire("Recherche impossible. Vérifiez votre connexion."); }
  }
  $("#cielListe").addEventListener("click", (e) => { const b = e.target.closest("[data-ciel]"); if (!b) return; const f = trouve[+b.dataset.ciel]; $("#cielQ").value = f.properties.label; tour++; montrer(...f.geometry.coordinates, /housenumber|street|locality/.test(f.properties.type) ? 0 : 300); });
  $("#cielIci").onclick = () => {
    if (!navigator.geolocation) return dire("Cet appareil ne donne pas sa position. Écrivez votre adresse."); dire("Je cherche où vous êtes…"); const moi = ++tour;
    navigator.geolocation.getCurrentPosition((p) => { if (moi === tour && $("#cielDlg").open) montrer(p.coords.longitude, p.coords.latitude); }, () => { if (moi === tour) dire("Position refusée ou introuvable. Écrivez votre adresse."); }, { enableHighAccuracy: true, timeout: 12000 });
  };
  function montrer(lon, lat, large = 0) {
    const [kx, ky] = metresParDegre(lat); O = { lon, lat, kx, ky }; parcelles = new Map(); batis = new Map(); pris = new Set(); img = null; refus = ""; attend = garde = null; $("#cielListe").innerHTML = ""; $("#cielVue").hidden = false; $("#cielQ").blur();
    const [l, h] = taille(); V = { x: 0, y: 0, k: (large || 75) / Math.min(l, h) }; $("#cielDlg").scrollTop = 1e5; charger(); suivi();
  }
  /* ---------- La vue ---------- */
  async function charger() {
    const moi = ++tourV, [l, h] = taille(), dl = l * V.k * 0.7, dh = h * V.k * 0.7, B = [V.x - dl, V.y - dh, V.x + dl, V.y + dh], f = Math.min(2, 1500 / (Math.max(l, h) * 1.4)); if (!parcelles.size) dire("Je charge la photo…");
    const un = photo(...B, Math.round(l * 1.4 * f), Math.round(h * 1.4 * f)).then((i) => { if (moi === tourV) { img = { i, B }; dessiner(); } }), deux = 2 * dl > 700 ? Promise.resolve() : Promise.all([formes("parcelle", ...B), formes("batiment", ...B)]).then(([p, b]) => { if (moi !== tourV) return; for (const q of p) parcelles.set(q.id, q); for (const q of b) batis.set(q.id, q); if (attend && parcelles.size) { const [x, y] = attend; attend = null; toucher(x, y); } dessiner(); }), R = await Promise.allSettled([un, deux]);
    if (moi !== tourV) return; if (R.some((r) => r.status === "rejected")) { attend = null; return dire(R[0].status === "rejected" ? "La photo n'arrive pas. Vérifiez votre connexion, puis touchez ＋." : "Le cadastre ne répond pas. Vous pouvez tracer votre terrain vous-même."); } suivi();
  }
  const plusTard = () => { clearTimeout(demande); demande = setTimeout(() => { if (garde?.grand) { suivi(); dessiner(); } charger(); }, 200); };
  const contour = () => { const L = [...pris].flatMap((id) => parcelles.get(id)?.P || []); return !L.length ? null : L.length === 1 ? { P: L[0], seul: true } : reunirContours(L); };
  /* Ce qui ira sur le plan. Au-delà de 200 m, seulement le carré au milieu de la photo : on glisse la photo pour le placer. */
  const tourne = ([x, y], [cx, cy], a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  function aGarder() {
    const c = contour(); if (!c) return null; const rot = angleDroit(contourSimple(c.P, 14) || c.P), a = (rot * Math.PI) / 180, m = [V.x, V.y], T = c.P.map((q) => tourne(q, m, a)), K = cadreForme(T); if (K.l <= PLAN_MAX / 100 && K.w <= PLAN_MAX / 100) return { ...c, rot };
    const d = COTE_MAX / 2, R = reunirContours([...pris].flatMap((id) => parcelles.get(id).P.map((P) => P.map((q) => tourne(q, m, a)))), { x: V.x - d, y: V.y - d, l: COTE_MAX, w: COTE_MAX });
    return { P: R && R.P.length > 2 ? R.P.map((q) => tourne(q, m, -a)) : null, seul: true, rot, grand: true };
  }
  const carre = () => { const d = COTE_MAX / 2; return [[-d, -d], [d, -d], [d, d], [-d, d]].map(([x, y]) => tourne([V.x + x, V.y + y], [V.x, V.y], (-garde.rot * Math.PI) / 180)); };
  const refuser = (q) => { refus = q; dire(q); };
  function suivi() {
    const c = (garde = V && aGarder()), n = pris.size, P = c?.P; $("#cielOk").disabled = !P || occupe; $("#cielSurface").textContent = P ? m2(Math.round(aireForme(P) * 1e4)) : "";
    if (!O || occupe) return; if (refus) return dire(refus); if (attend) return;
    dire(!n ? (V.k * Math.max(...taille()) > 480 ? "Rapprochez-vous avec ＋ pour voir les terrains." : "Touchez votre terrain sur la photo.") : c.grand ? (P ? "Grand terrain : glissez la photo pour placer le carré jaune sur votre potager." : "Le carré n'est plus sur votre terrain : glissez la photo pour y revenir.") : !c.seul ? "Ces terrains ne se touchent pas : seul le plus grand sera gardé." : n > 1 ? `${n} terrains réunis.` : "C'est bien lui ? S'il y en a un autre à côté, touchez-le aussi.");
  }
  function dessiner() {
    const [l, h] = taille(), d = Math.min(3, devicePixelRatio || 1); if (!V || !l) return; if (toile.width !== Math.round(l * d) || toile.height !== Math.round(h * d)) { toile.width = Math.round(l * d); toile.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#4a5a44"; g.fillRect(0, 0, l, h); const X = (x) => (x - V.x) / V.k + l / 2, Y = (y) => (y - V.y) / V.k + h / 2; if (img) { const [a, b, c, e] = img.B; g.drawImage(img.i, X(a), Y(b), X(c) - X(a), Y(e) - Y(b)); }
    const trace = (F) => { g.beginPath(); for (const P of F.P) { P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); } }; g.lineJoin = "round";
    if (l * V.k < 500) { for (const f of parcelles.values()) if (!pris.has(f.id)) { trace(f); g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.35)"; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = "#fff"; g.stroke(); } for (const id of pris) { const f = parcelles.get(id); if (!f) continue; trace(f); g.fillStyle = "rgba(255,216,77,.32)"; g.fill(); g.lineWidth = garde?.grand ? 2 : 4; g.strokeStyle = "#ffd84d"; g.stroke(); } }
    if (garde?.grand) { const Q = carre(), bord = () => { Q.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); }; g.beginPath(); g.rect(0, 0, l, h); bord(); g.fillStyle = "rgba(15,25,12,.5)"; g.fill("evenodd"); g.beginPath(); bord(); g.lineWidth = 5; g.strokeStyle = "#ffd84d"; g.stroke(); }
    const [x, y] = [X(0), Y(0)]; g.fillStyle = "#d9472b"; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.stroke();
  }
  const choisir = (px, py) => { const [l, h] = taille(); toucher(V.x + (px - l / 2) * V.k, V.y + (py - h / 2) * V.k); };
  function toucher(x, y) {
    refus = ""; if (!parcelles.size) { attend = [x, y]; return dire("Un instant, les contours arrivent…"); }
    const f = [...parcelles.values()].find((q) => q.P.some((P) => dansForme(P, x, y, 0))), avant = garde?.grand; if (!f) return dire("Pas de terrain à cet endroit : touchez l'intérieur d'un contour blanc.");
    if (!pris.delete(f.id)) pris.add(f.id); suivi();
    if (garde?.grand && !avant) { V = { x, y, k: Math.max(V.k, Math.min((COTE_MAX * 1.45) / Math.min(...taille()), 470 / Math.max(...taille()))) }; suivi(); plusTard(); } // on prend du recul, le carré là où l'on a touché
    dessiner();
  }
  function zoomer(f, px, py) { const [l, h] = taille(), k = Math.max(0.03, Math.min(1.5, V.k * f)), a = (px ?? l / 2) - l / 2, b = (py ?? h / 2) - h / 2; V.x += a * (V.k - k); V.y += b * (V.k - k); V.k = k; refus = ""; dessiner(); plusTard(); }
  const doigts = new Map(); let geste = null; const ou = (e) => { const r = toile.getBoundingClientRect(), z = toile.clientWidth / r.width || 1; return [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; }; // z : sur petit écran, la page est réduite
  toile.addEventListener("pointerdown", (e) => { if (!V) return; toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, ou(e)); if (doigts.size === 1) geste = { d: ou(e), bouge: false }; else geste.bouge = true; });
  toile.addEventListener("pointermove", (e) => {
    if (!doigts.has(e.pointerId) || !geste) return; const A = [...doigts.values()].map((q) => [...q]), q = ou(e); if (!geste.bouge && Math.hypot(q[0] - geste.d[0], q[1] - geste.d[1]) < 8) return; geste.bouge = true; refus = ""; doigts.set(e.pointerId, q); const B = [...doigts.values()];
    const m = (L) => L.reduce((s, p) => [s[0] + p[0] / L.length, s[1] + p[1] / L.length], [0, 0]), a = m(A), b = m(B); V.x -= (b[0] - a[0]) * V.k; V.y -= (b[1] - a[1]) * V.k; const u = (L) => Math.hypot(L[0][0] - L[1][0], L[0][1] - L[1][1]) || 1; if (B.length > 1) zoomer(u(A) / u(B), ...b); else { dessiner(); plusTard(); }
  });
  const leve = (e) => { if (!doigts.delete(e.pointerId)) return; if (!doigts.size) { if (geste && !geste.bouge && e.type === "pointerup") choisir(...ou(e)); geste = null; } }; toile.addEventListener("pointerup", leve); toile.addEventListener("pointercancel", leve);
  toile.addEventListener("wheel", (e) => { if (!V) return; e.preventDefault(); zoomer(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), ...ou(e)); }, { passive: false });
  toile.addEventListener("keydown", (e) => { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!V) return; if (s) { V.x += s[0] * 40 * V.k; V.y += s[1] * 40 * V.k; dessiner(); plusTard(); } else if (e.key === "Enter") choisir(...taille().map((v) => v / 2)); else return; e.preventDefault(); });
  $("#cielPlus").onclick = () => V && zoomer(1 / 1.6); $("#cielMoins").onclick = () => V && zoomer(1.6);
  addEventListener("resize", () => { if ($("#cielDlg").open && V) { dessiner(); plusTard(); } });
  /* ---------- Poser sur le plan ---------- */
  async function utiliser(P0, rot0) {
    const fini = (t) => { occupe = false; suivi(); if (t) refuser(t); }, P = contourSimple(P0, 14); if (!P) return refuser("Ce contour est trop compliqué : tracez votre terrain vous-même."); if (occupe) return;
    const rot = rot0 ?? angleDroit(P), a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), F = cadreForme(P), mx = F.x + F.l / 2, my = F.y + F.w / 2, plan = ([x, y]) => [((x - mx) * c - (y - my) * s) * 100, ((x - mx) * s + (y - my) * c) * 100], T = P.map(plan), K = cadreForme(T);
    if (K.l > PLAN_MAX || K.w > PLAN_MAX) return refuser("Ce terrain dépasse 200 m. Approchez-vous de la partie à cultiver, puis touchez « Tracer moi-même »."); if (K.l < 200 || K.w < 200) return refuser("Ce morceau est trop petit. Touchez votre terrain.");
    occupe = true; $("#cielOk").disabled = true; dire("Je prépare votre terrain…"); const vus = regarder(P); vus.catch(() => {}); const marge = Math.max(6, Math.max(F.l, F.w) * 0.12), L = F.l + 2 * marge, H = F.w + 2 * marge, e = Math.min(12, 1600 / Math.max(L, H)), moi = ++tour; let i;
    try { i = await photo(mx - L / 2, my - H / 2, mx + L / 2, my + H / 2, Math.round(L * e), Math.round(H * e)); } catch { return fini("La photo n'arrive pas. Vérifiez votre connexion et recommencez."); } if (moi !== tour || !$("#cielDlg").open) return fini();
    const B = [...batis.values()].flatMap((b) => b.P.map((Q) => ({ leger: b.leger, Q, S: aireForme(Q), m: milieuForme(Q.map((q) => [q[0] - cadreForme(Q).x, q[1] - cadreForme(Q).y]), cadreForme(Q).l, cadreForme(Q).w), C: cadreForme(Q) }))).filter((b) => b.S >= 3 && dansForme(P, b.C.x + b.m[0], b.C.y + b.m[1], 0)).sort((x, y) => x.leger - y.leger || y.S - x.S).slice(0, 12), bats = B.flatMap((b, n) => { const Q = contourSimple(b.Q, 14, 0.2); return Q ? [{ type: !n && !b.leger && b.S > 25 ? "maison" : "cabanon", P: Q.map(plan) }] : []; });
    const z = document.createElement("canvas"); z.width = i.naturalWidth; z.height = i.naturalHeight; z.getContext("2d").drawImage(i, 0, 0); occupe = false; sansSuite = null; $("#cielDlg").close(); if (avant && !avant()) return; poserVue({ image: z, l: L * 100, w: H * 100, rot, P: T, bats, vus: vus.then((R) => surLePlan(R, plan, rot)).catch(() => bats.map((b) => ({ ...b, aspect: b.type === "maison" ? "tuile" : "brun" }))) });
  }
  $("#cielOk").onclick = () => { suivi(); if (garde?.P) utiliser(garde.P, garde.rot); };
  $("#cielSeul").onclick = () => { const [l, h] = taille(), d = Math.min(45, Math.min(l, h) * V.k * 0.35); utiliser([[V.x - d, V.y - d], [V.x + d, V.y - d], [V.x + d, V.y + d], [V.x - d, V.y + d]]); };
  $("#cielDlg").addEventListener("close", () => { tour++; tourV++; clearTimeout(demande); clearTimeout(tempo); doigts.clear(); geste = null; occupe = false; img = null; });
  $("#cielForm").addEventListener("submit", (e) => { e.preventDefault(); if (e.submitter?.value === "ok") $("#cielDlg").close(); });
  // Pour la page de simulation : la même reconnaissance, sans passer par la fenêtre.
  async function reconnaitre(lon, lat, P, plan, rot) { const [kx, ky] = metresParDegre(lat); O = { lon, lat, kx, ky }; batis = new Map(); return surLePlan(await regarder(P), plan, rot); }
  return { ouvrir, ouvrirA, reconnaitre };
}
