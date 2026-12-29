"use strict";
/* Jardin entier, vu du dessus et à l'échelle. Toutes les mesures sont en centimètres.
   Un élément = { id, type, x, y (son centre), l, w, rot (degrés), aspect, nom } ; une planche garde ses `cols` et `rows`.
   `app` donne accès au reste de l'application (données, annuler, dessin des plants). */
const TYPES_JARDIN = {
  planche: { nom: "Planche", l: 400, w: 100, rang: 3 },
  bacrect: { nom: "Bac", l: 200, w: 100, rang: 3 },
  bac: { nom: "Bac rond", l: 100, w: 100, rang: 3, rond: true },
  allee: { nom: "Allée", l: 500, w: 100, rang: 1, aspects: ["beton", "dalles", "pave", "gravier", "cailloux", "bois", "brf", "ecorce", "sable", "terre", "herbe"] },
  maison: { nom: "Maison", l: 1000, w: 700, rang: 6, aspects: ["tuile", "ardoise", "brun", "plat"] },
  arbre: { nom: "Arbre", l: 400, w: 400, rang: 8, rond: true, aspects: ["pommier", "poirier", "cerisier", "prunier", "pecher", "abricotier", "figuier", "cognassier", "noyer", "noisetier", "amandier", "olivier", "kaki", "fruitier", "feuillu", "sapin"] },
  petitfruit: { nom: "Petits fruits", l: 200, w: 60, rang: 5, aspects: ["framboisier", "groseillier", "maquereau", "cassissier", "myrtillier", "murier", "fraisier", "rhubarbe"] },
  arbuste: { nom: "Arbuste", l: 150, w: 150, rang: 5, rond: true, aspects: ["rosier", "hortensia", "lavande", "romarin", "lilas", "forsythia", "laurierrose", "buis", "arbuste"] },
  vigne: { nom: "Vigne", l: 300, w: 60, rang: 5, aspects: ["noir", "blanc", "kiwi"] },
  serre: { nom: "Serre", l: 600, w: 300, rang: 2 },
  terrasse: { nom: "Terrasse", l: 400, w: 300, rang: 0, aspects: ["dalles", "pave", "beton", "bois", "gravier", "cailloux"] },
  revetement: { nom: "Revêtement", l: 300, w: 200, rang: -1, aspects: ["cailloux", "gravier", "herbe", "paillage", "paille", "brf", "ecorce", "bache", "bacheverte", "toile", "sable", "pouzzolane", "ardoise", "terre"] },
  haie: { nom: "Haie", l: 500, w: 80, rang: 7 },
  cloture: { nom: "Clôture", l: 500, w: 10, rang: 5, aspects: ["lisses", "panneau", "grillage", "rigide", "lames", "ganivelle", "mur"] },
  treillis: { nom: "Treillis", l: 200, w: 8, rang: 6.5, aspects: ["droit", "arche", "pont"] },
  portail: { nom: "Portail", l: 350, w: 12, rang: 7.5, aspects: ["battant", "coulissant"] },
  portillon: { nom: "Portillon", l: 100, w: 12, rang: 7.5, aspects: ["bois", "metal", "plein", "grille"] },
  cabanon: { nom: "Cabanon", l: 300, w: 200, rang: 6, aspects: ["brun", "tuile", "ardoise", "tole", "plat"] },
  poulailler: { nom: "Poulailler", l: 800, w: 400, rang: 2 },
  compost: { nom: "Compost", l: 100, w: 100, rang: 4 },
  eau: { nom: "Récup. d'eau", l: 80, w: 80, rang: 4, rond: true, aspects: ["ronde", "carree"] },
  puits: { nom: "Puits", l: 120, w: 120, rang: 4, rond: true },
  mare: { nom: "Mare, piscine", l: 250, w: 180, rang: 1.5, aspects: ["mare", "bassin", "piscine"] },
  robinet: { nom: "Robinet", l: 30, w: 30, rang: 9, rond: true, point: true },
  elec: { nom: "Prise élec.", l: 30, w: 30, rang: 9, rond: true, point: true },
  banc: { nom: "Banc", l: 150, w: 50, rang: 4, aspects: ["bois", "pierre", "metal", "autre"] },
  autre: { nom: "Autre", l: 200, w: 200, rang: 4 },
};
const PALETTE = ["planche", "bacrect", "bac", "arbre", "arbuste", "petitfruit", "vigne", "allee", "maison"]; // les premiers proposés, puis tous les autres
const EAU_CARREE = { ...TYPES_JARDIN.eau, rond: false }; // le récupérateur peut être carré
const PORTES = new Set(["portail", "portillon"]); // ils se posent dans une clôture ou une haie
const BORDS = { rondins: ["Rondins", 12], planches: ["Planches", 5], parpaings: ["Parpaings", 20], pierres: ["Pierres", 18], briques: ["Briques", 11] }; // contour d'un revêtement : nom, largeur en cm
const auSol = (o) => o.type === "revetement"; // il se met sous tout le reste et ne gêne rien
const TREILLIS = { droit: [200, 8], arche: [150, 60], pont: [150, 100] }; // tailles de départ ; arche : on passe dessous ; pont : tendu d'un bac à l'autre
const HAUT_CLOTURE = { lisses: 130, panneau: 180, grillage: 150, rigide: 170, lames: 180, ganivelle: 110, mur: 160 }; // hauteur habituelle, en cm, tant qu'elle n'est pas réglée
const MODELES_PORTAIL = { barreaux: "À barreaux", bois: "En bois", plein: "Plein", grille: "Grillagé" }; // o.modele ; o.aspect dit comment il s'ouvre
const SENS = new Set(["robinet", "elec"]); // ils ont un devant : tourné dos au mur le plus proche, sauf si on l'a réglé (o.sens)
// Où regarde un robinet ou une prise : { rot, mur : distance au mur en cm s'il est contre lui, x, y : le point du mur }.
function sensPoint(o, objets) {
  if (o.sens) return { rot: o.rot || 0 }; let m = null;
  for (const q of objets || []) {
    if (!["maison", "cabanon"].includes(q.type) && !(q.type === "cloture" && ["mur", "panneau", "lames"].includes(q.aspect))) continue; const a = ((q.rot || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), l = q.l / 2, w = q.w / 2, P = (q.pts || [[-l, -w], [l, -w], [l, w], [-l, w]]).map(([u, v]) => [q.x + u * c - v * s, q.y + u * s + v * c]);
    for (const [p, r] of cotesForme(P)) { const [x, y] = surSegment(p, r, o.x, o.y), d = Math.hypot(x - o.x, y - o.y); if (d > 60 || (m && d >= m.d)) continue; const n = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; let nx = -(r[1] - p[1]) / n, ny = (r[0] - p[0]) / n; if (dansForme(P, x + nx * 3, y + ny * 3, 0)) { nx = -nx; ny = -ny; } m = { d, x, y, rot: angleNet((Math.atan2(-nx, ny) * 180) / Math.PI) }; }
  }
  return m ? { rot: m.rot, mur: m.d, x: m.x, y: m.y } : { rot: o.rot || 0 };
}
const ASPECTS_JARDIN = { lisses: "Bois à lisses", panneau: "Panneaux de bois", grillage: "Grillage souple", rigide: "Grillage rigide", lames: "Lames pleines", ganivelle: "Ganivelle", mur: "Mur", piscine: "Piscine", plein: "Plein", grille: "Grillagé", droit: "Droit", arche: "En arche", pont: "D'un bac à l'autre", tole: "Tôle", cailloux: "Cailloux", brf: "BRF", ecorce: "Écorces", paille: "Paille", paillage: "Paillage", bache: "Bâche noire", bacheverte: "Bâche verte", toile: "Toile tissée", sable: "Sable", pouzzolane: "Pouzzolane", pave: "Pavés", battant: "Battant", coulissant: "Coulissant", ronde: "Rond", carree: "Carré", beton: "Béton", dalles: "Dalles", gravier: "Gravier", bois: "Bois", pierre: "Pierre", metal: "Métal", autre: "Autre", terre: "Terre", herbe: "Herbe rase", tuile: "Tuiles", ardoise: "Ardoise", brun: "Brun", plat: "Toit plat", fruitier: "Autre fruitier", pommier: "Pommier", poirier: "Poirier", cerisier: "Cerisier", prunier: "Prunier", pecher: "Pêcher", abricotier: "Abricotier", figuier: "Figuier", cognassier: "Cognassier", noyer: "Noyer", noisetier: "Noisetier", amandier: "Amandier", olivier: "Olivier", kaki: "Kaki", framboisier: "Framboisier", groseillier: "Groseillier", maquereau: "Groseille maquereau", cassissier: "Cassissier", myrtillier: "Myrtillier", murier: "Mûrier (ronce)", fraisier: "Fraisier", rhubarbe: "Rhubarbe", mare: "Mare naturelle", bassin: "Bassin en pierre", rosier: "Rosier", hortensia: "Hortensia", lavande: "Lavande", romarin: "Romarin", lilas: "Lilas", forsythia: "Forsythia", laurierrose: "Laurier-rose", buis: "Buis", arbuste: "Autre arbuste", noir: "Raisin noir", blanc: "Raisin blanc", kiwi: "Kiwi", feuillu: "Feuillu", sapin: "Sapin" };
// Par espèce : taille adulte courante en cm (diamètre, ou longueur × largeur), mois de récolte, feuillage du sombre au clair, couleur, grosseur et nombre de fruits.
const VERT = ["#3f6b2c", "#4f8036", "#629542", "#79aa52", "#93bf68"], SOMBRE = ["#2c5528", "#386730", "#477b3a", "#5a9048", "#73a75a"], GRIS = ["#56694f", "#6a7d61", "#809276", "#99a98d", "#b4c1a6"], CLAIR = ["#4c7a2c", "#639338", "#7cab48", "#97c05d", "#b2d37a"];
const ESPECES = {
  fruitier: { d: 400, tons: VERT, f: "#b93226", g: 7, n: 30 },
  pommier: { d: 500, re: "août à octobre", tons: VERT, f: "#c8372b", g: 9, n: 34 },
  poirier: { d: 450, re: "juillet à octobre", tons: SOMBRE, f: "#d3c04a", g: 9, n: 30 },
  cerisier: { d: 500, re: "mai à juillet", tons: SOMBRE, f: "#a3122b", g: 5.5, n: 70 },
  prunier: { d: 450, re: "juillet à septembre", tons: VERT, f: "#6a3b7f", g: 7, n: 45 },
  pecher: { d: 400, re: "juin à septembre", tons: CLAIR, f: "#f0905a", g: 9, n: 28 },
  abricotier: { d: 450, re: "juin à août", tons: VERT, f: "#f2a031", g: 8, n: 34 },
  figuier: { d: 400, re: "juillet à octobre", tons: SOMBRE, f: "#54315c", g: 8, n: 22 },
  cognassier: { d: 400, re: "septembre à octobre", tons: CLAIR, f: "#e8c832", g: 11, n: 20 },
  noyer: { d: 1000, re: "septembre à octobre", tons: SOMBRE, f: "#8fae4e", g: 5, n: 40 },
  noisetier: { d: 400, re: "août à septembre", tons: CLAIR, f: "#b98a4c", g: 5, n: 40 },
  amandier: { d: 450, re: "août à septembre", tons: GRIS, f: "#b5b26a", g: 6, n: 30 },
  olivier: { d: 350, re: "octobre à décembre", tons: GRIS, f: "#3c3a3f", g: 4.5, n: 50 },
  kaki: { d: 450, re: "octobre à novembre", tons: VERT, f: "#ee7426", g: 10, n: 26 },
  feuillu: { d: 500, tons: SOMBRE }, sapin: { d: 400 },
  framboisier: { l: 200, w: 60, re: "juin à octobre selon la variété", tons: CLAIR, f: "#d5345a", g: 4.5 },
  groseillier: { l: 130, w: 130, re: "juin à juillet", tons: VERT, f: "#d8202a", g: 3.6 },
  maquereau: { l: 120, w: 120, re: "juin à juillet", tons: VERT, f: "#c3cf6e", g: 5 },
  cassissier: { l: 150, w: 150, re: "juin à août", tons: SOMBRE, f: "#2b2030", g: 4 },
  myrtillier: { l: 120, w: 120, re: "juillet à septembre", tons: SOMBRE, f: "#4a5fa5", g: 4 },
  murier: { l: 300, w: 80, re: "juillet à septembre", tons: SOMBRE, f: "#2a1830", g: 5 },
  fraisier: { l: 150, w: 40, re: "mai à juillet, parfois jusqu'en octobre", tons: CLAIR, f: "#dd2531", g: 5 },
  rhubarbe: { l: 120, w: 120, re: "avril à juin", tons: VERT, f: "#c2385a", g: 0 },
  rosier: { d: 100, fl: "mai à octobre", tons: SOMBRE, f: "#d8436a", g: 7 },
  hortensia: { d: 150, fl: "juin à septembre", tons: VERT, f: "#c48ad0", g: 11 },
  lavande: { d: 80, fl: "juin à août", tons: GRIS, f: "#7d62bd", g: 3.6 },
  romarin: { d: 100, fl: "février à mai", tons: GRIS, f: "#8ea4dc", g: 2.8 },
  lilas: { d: 250, fl: "avril à mai", tons: VERT, f: "#a583cf", g: 10 },
  forsythia: { d: 200, fl: "mars à avril", tons: CLAIR, f: "#f2cf2f", g: 5 },
  laurierrose: { d: 200, fl: "juin à septembre", tons: SOMBRE, f: "#ea7da6", g: 7 },
  buis: { d: 80, tons: SOMBRE },
  arbuste: { d: 150, tons: VERT },
  noir: { l: 300, w: 60, re: "août à octobre", tons: VERT, f: "#4a2a5e", g: 4 },
  blanc: { l: 300, w: 60, re: "août à octobre", tons: CLAIR, f: "#dbd97a", g: 4 },
  kiwi: { l: 400, w: 100, re: "octobre à novembre", tons: SOMBRE, f: "#8a6b41", g: 6 },
};
const A_COINS = new Set(["terrasse", "revetement", "allee", "maison", "cabanon", "serre", "poulailler", "mare", "haie", "vigne", "petitfruit", "compost", "autre"]); // leurs coins peuvent se placer un à un
/* L'âge d'un arbre donne une largeur approchée. Années pour atteindre la taille adulte : voir docs/SOURCES.md.
   o.ne : l'année d'où l'âge se compte ; o.auto : la largeur suit l'âge (sinon elle a été réglée à la main). */
const ANS_ADULTE = { fruitier: 15, pommier: 15, poirier: 18, cerisier: 18, prunier: 15, pecher: 10, abricotier: 12, figuier: 15, cognassier: 15, noyer: 40, noisetier: 12, amandier: 15, olivier: 30, kaki: 20, feuillu: 35, sapin: 35 };
const ageArbre = (o) => new Date().getFullYear() - o.ne;
const largeurAge = (aspect, age) => { const d = ESPECES[aspect]?.d || 400, A = ANS_ADULTE[aspect] || 20, b = Math.min(100, d * 0.25); return Math.round((b + (d - b) * Math.min(1, age / A) ** 0.85) / 10) * 10; };
function suivreAge(o) { if (o.type === "arbre" && o.auto && Number.isFinite(o.ne)) o.l = o.w = largeurAge(o.aspect, Math.max(0, ageArbre(o))); return o; }
const mettreAge = (o, age) => { o.ne = new Date().getFullYear() - Math.max(0, Math.min(150, Math.round(age))); o.auto = true; suivreAge(o); };
const HAUTS = new Set(["maison", "cabanon", "arbre", "arbuste", "haie", "cloture"]); // leur hauteur peut être connue (o.haut, en cm ; o.mur : celle des murs)
const PASSAGE_MIN = 50; // en dessous, on ne circule plus entre deux planches

// La vigne : les pieds sur leur rang, en cm depuis son milieu. L'écart est celui du jardinier, sinon celui conseillé (docs/SOURCES.md).
const ecartVigne = (o) => (o.ecart >= 30 && o.ecart <= 1000 ? o.ecart : o.aspect === "kiwi" ? 350 : 130);
const piedsVigne = (o) => { const L = Math.max(o.l, o.w), e = ecartVigne(o), n = Math.max(1, Math.floor((L - 20) / e + 1e-6) + 1); return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * e); };

// Remet d'équerre ce qui vient d'un fichier ou du navigateur.
const angleNet = (a) => { const r = Math.round((((a % 360) + 360) % 360) * 10) / 10; return r === 360 ? 0 : r; }; // au dixième de degré
function nettoyerJardin(s) {
  const n = (v, min, max, d) => (Number.isFinite(+v) && v !== null && v !== "" ? Math.max(min, Math.min(max, Math.round(+v))) : d);
  const t = s.terrain && typeof s.terrain === "object" ? { l: n(s.terrain.l, 200, PLAN_MAX, 1000), w: n(s.terrain.w, 200, PLAN_MAX, 1000) } : null;
  if (t) { const P = nettoyerForme(s.terrain.pts, t.l, t.w); if (P) t.pts = P; }
  const place = (o) => (t && Number.isFinite(o.x) && Number.isFinite(o.y) ? { x: n(o.x, 0, t.l, 0), y: n(o.y, 0, t.w, 0), rot: angleNet(Number.isFinite(o.rot) ? o.rot : 0), ...(Number.isFinite(o.ordre) ? { ordre: Math.max(-99, Math.min(99, o.ordre)) } : {}) } : null);
  const objets = !t || !Array.isArray(s.objets) ? [] : s.objets.slice(0, 300).flatMap((o) => {
    const T = o && Object.hasOwn(TYPES_JARDIN, o.type) && !["planche", "bac", "bacrect"].includes(o.type) && TYPES_JARDIN[o.type], p = T && place(o);
    if (!p) return [];
    const l = n(o.l, 10, PLAN_MAX, T.l), w0 = n(o.w, 5, PLAN_MAX, T.w), F = A_COINS.has(o.type) && Array.isArray(o.pts) && nettoyerForme(o.pts.map((q) => (Array.isArray(q) ? [q[0] + l / 2, q[1] + w0 / 2] : null)), l, w0, 400);
    return [suivreAge({ id: Math.random().toString(36).slice(2, 9), type: o.type, ...p, l, w: T.rond && !(o.type === "eau" && o.aspect === "carree") ? l : n(o.w, 5, PLAN_MAX, T.w), aspect: T.aspects ? (T.aspects.includes(o.aspect) ? o.aspect : o.type === "arbre" ? "fruitier" : T.aspects[0]) : undefined, nom: o.nom ? String(o.nom).slice(0, 40) : undefined, ...(F ? { pts: F.map((q) => [q[0] - l / 2, q[1] - w0 / 2]) } : {}), ...(o.type === "revetement" && Object.hasOwn(BORDS, o.bord) ? { bord: o.bord } : {}), ...(o.type === "poulailler" ? { poules: nbPoules(o.poules), ...(o.coq ? { coq: true } : {}), ...(Array.isArray(o.cabane) && o.cabane.length === 2 && o.cabane.every(Number.isFinite) ? { cabane: o.cabane.map((v) => Math.max(0, Math.min(1, v))) } : {}) } : {}), ...(o.type === "eau" && litresCuve(o.litres) ? { litres: litresCuve(o.litres) } : {}), ...(o.type === "arbre" && Number.isFinite(o.ne) && o.ne > 1800 && o.ne < 2200 ? { ne: Math.round(o.ne), ...(o.auto ? { auto: true } : {}) } : {}), ...(o.type === "vigne" && +o.ecart >= 30 && +o.ecart <= 1000 ? { ecart: Math.round(+o.ecart) } : {}), ...(+o.haut >= 20 && +o.haut <= 6000 && (HAUTS.has(o.type)) ? { haut: Math.round(+o.haut), ...(+o.mur >= 100 && +o.mur <= +o.haut ? { mur: Math.round(+o.mur) } : {}) } : {}), ...(o.type === "portail" && Object.hasOwn(MODELES_PORTAIL, o.modele) ? { modele: o.modele } : {}), ...(SENS.has(o.type) && o.sens ? { sens: true } : {}), ...(o.note ? { note: String(o.note).slice(0, 1000) } : {}) })];
  });
  const q = s.calque, calque = t && q && typeof q === "object" && [q.x, q.y, q.l, q.w].every(Number.isFinite) && q.l > 0 && q.w > 0 ? { x: n(q.x, -1e5, 1e5, 0), y: n(q.y, -1e5, 1e5, 0), l: n(q.l, 100, 2e5, 1000), w: n(q.w, 100, 2e5, 1000), rot: n(q.rot, 0, 360, 0), vu: !!q.vu, ...(q.seule ? { seule: true } : q.glisse ? { glisse: true } : {}), v: n(q.v, 0, 1e14, 1) } : null; // la photo vue du ciel : sa place ; l'image est gardée à part
  return { terrain: t, objets, place, calque };
}

function creerJardin(app) {
  const $ = (s) => document.querySelector(s);
  const boite = $("#carte"), toile = $("#toile"), panneau = $("#panneau"); let ctx = toile.getContext("2d");
  const S = () => app.etat();
  let vue = null, choisi = null, attente = null, LW = 0, LH = 0, dpr = 1, guides = [], prevu = 0, cote = null;

  // Le plan tourné à deux doigts : `ang` (radians) ; `angI` : le même, une fois les doigts levés (les légumes se redressent alors).
  let ang = 0, angI = 0, papierV = false, toileW = toile;
  const penche = (o) => (o.id === "v" ? 0 : ang);
  /* ---------- Géométrie ---------- */
  const type = (o) => (o.cols ? (o.rond ? "bac" : o.bac ? "bacrect" : "planche") : o.type);
  const T = (o) => (o.type === "eau" && o.aspect === "carree" ? EAU_CARREE : TYPES_JARDIN[type(o)]);
  const long = (o) => (o.cols ? o.cols * 25 : o.l), larg = (o) => (o.cols ? o.rows * 25 : o.w);
  // `attente` : l'élément choisi mais pas encore posé. Il est montré en aperçu et n'entre dans le jardin qu'avec « Poser ici ».
  const poses = () => [...S().objets || [], ...S().planches.filter((p) => Number.isFinite(p.x))];
  const tous = () => (attente ? [...poses(), attente] : poses());
  const changer = (o) => { if (o !== attente) app.memo(); };
  const fini = (o) => { if (o === attente) { rendrePanneau(); dessinerBientot(); } else { majSerres(); app.finMemo(); app.rendre(); } };
  const trouver = (id) => tous().find((o) => o.id === id);
  const rad = (o) => ((o.rot || 0) * Math.PI) / 180;
  const versLocal = (o, x, y) => { const a = -rad(o), dx = x - o.x, dy = y - o.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
  const versMonde = (o, x, y) => { const a = rad(o); return [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const contient = (o, x, y, marge = 0) => {
    const [a, b] = versLocal(o, x, y);
    if (o.pts) return dansForme(o.pts, a, b, marge + 0.6);
    return T(o).rond ? Math.hypot(a, b) <= long(o) / 2 + marge : Math.abs(a) <= long(o) / 2 + marge && Math.abs(b) <= larg(o) / 2 + marge;
  };
  const coins = (o) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => versMonde(o, (i * long(o)) / 2, (j * larg(o)) / 2));
  const cadre = (o) => { const c = coins(o), xs = c.map((p) => p[0]), ys = c.map((p) => p[1]); return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) }; };
  // Plus courte distance entre deux rectangles, même tournés : [distance, point, point].
  /* ---------- Qui est au-dessus ----------
     Chaque genre d'élément a son rang (l'allée sous la planche, l'arbre sur tout) ; `ordre` le remplace quand on a choisi.
     Les planches d'une serre et ses vitres la suivent. */
  const serreDe = (o) => (o.cols ? tous().find((r) => r.type === "serre" && r.ordre !== undefined && contient(r, o.x, o.y)) : null);
  const rangBas = (o) => { if (o.ordre !== undefined) return o.ordre; const r = serreDe(o); return r ? r.ordre + 0.004 : type(o) === "serre" ? 2 : T(o).rang; };
  const rangHaut = (o) => (type(o) !== "serre" ? rangBas(o) : o.ordre !== undefined ? o.ordre + 0.008 : 4.5);
  function chevauche(a, b) {
    if (Math.hypot(a.x - b.x, a.y - b.y) > (Math.hypot(long(a), larg(a)) + Math.hypot(long(b), larg(b))) / 2) return false;
    const [p, g] = long(a) * larg(a) < long(b) * larg(b) ? [a, b] : [b, a], N = 24;
    for (let i = 0; i < N; i++) for (let j = 0; j < 12; j++) { const q = versMonde(p, ((i + 0.5) / N - 0.5) * long(p), ((j + 0.5) / 12 - 0.5) * larg(p)); if (contient(p, ...q) && contient(g, ...q)) return true; }
    return false;
  }
  const loge = (r, p) => r.type === "serre" && !!p.cols && contient(r, p.x, p.y);
  const PLATS = new Set(["allee", "terrasse", "mare"]); // eux seuls peuvent passer sous un revêtement
  function autour(o) { // ce qui se superpose à o : { dessus, dessous }
    const L = tous(), i = L.indexOf(o), V = L.filter((x) => x !== o && Number.isFinite(x.x) && !PORTES.has(o.type) && !PORTES.has(x.type) && !loge(o, x) && !loge(x, o) && (auSol(o) === auSol(x) || PLATS.has(type(auSol(o) ? x : o))) && chevauche(o, x)), avant = (a, b, ia, ib) => a < b || (a === b && ia < ib), h = rangHaut(o), b = rangBas(o);
    return { dessus: V.filter((x) => avant(h, rangHaut(x), i, L.indexOf(x))), dessous: V.filter((x) => avant(rangBas(x), b, L.indexOf(x), i)), V };
  }
  function empiler(o, haut) { const { V } = autour(o); if (!V.length) return; changer(o); const v = haut ? Math.max(...V.map(rangHaut)) + 0.01 : Math.min(...V.map(rangBas)) - 0.01; o.ordre = Math.round(v * 1000) / 1000; fini(o); }
  function distance(a, b) {
    if (a.rond || b.rond) { // cercle : depuis son centre, moins le rayon
      const [c, o] = a.rond ? [a, b] : [b, a], R = long(c) / 2;
      let q = [o.x, o.y], R2 = 0;
      if (o.rond) R2 = long(o) / 2;
      else { const [u, v] = versLocal(o, c.x, c.y); q = versMonde(o, Math.max(-long(o) / 2, Math.min(long(o) / 2, u)), Math.max(-larg(o) / 2, Math.min(larg(o) / 2, v))); }
      const dx = q[0] - c.x, dy = q[1] - c.y, D = Math.hypot(dx, dy) || 1, d = D - R - R2;
      return d <= 0 ? [0] : [d, [c.x + (dx / D) * R, c.y + (dy / D) * R], [q[0] - (dx / D) * R2, q[1] - (dy / D) * R2]];
    }
    if (coins(a).some((p) => contient(b, ...p)) || coins(b).some((p) => contient(a, ...p)) || contient(a, b.x, b.y)) return [0];
    let m = [Infinity];
    for (const [u, v] of [[coins(a), coins(b)], [coins(b), coins(a)]]) for (const p of u) for (let i = 0; i < 4; i++) {
      const s = v[i], e = v[(i + 1) % 4], dx = e[0] - s[0], dy = e[1] - s[1];
      const t = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / (dx * dx + dy * dy))), q = [s[0] + t * dx, s[1] + t * dy];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < m[0] - 0.01) m = [d, p, q];
    }
    // Deux bords face à face : on mesure au milieu de la partie commune, plus lisible qu'à un coin.
    const A = cadre(a), B = cadre(b), droit = (o) => (o.rot || 0) % 90 === 0;
    if (droit(a) && droit(b)) {
      const x = [Math.max(A.x1, B.x1), Math.min(A.x2, B.x2)], y = [Math.max(A.y1, B.y1), Math.min(A.y2, B.y2)];
      if (x[0] < x[1]) { const mx = (x[0] + x[1]) / 2; m = [m[0], [mx, y[1]], [mx, y[0]]]; }
      else if (y[0] < y[1]) { const my = (y[0] + y[1]) / 2; m = [m[0], [x[1], my], [x[0], my]]; }
    }
    return m;
  }
  // La planche en travers au bout de la serre touche les autres exprès : on y va par les passages entre elles.
  const enTravers = (a, b) => !a.rond && !b.rond && Math.abs(Math.cos(rad(a) - rad(b))) < 0.09 && tous().some((r) => r.type === "serre" && contient(r, a.x, a.y) && contient(r, b.x, b.y));
  let passVus = ["", []]; // gardé tant que rien ne bouge : le plan se redessine à chaque image
  function passages(tous1) {
    const P = tous().filter((p) => p.cols), cle = !!tous1 + P.map((p) => [p.id, p.nom, p.x, p.y, p.rot, p.cols, p.rows, p.rond, p.tu].join()).join(";"); if (passVus[0] === cle && passVus[1].every((q) => P.includes(q[0]) && P.includes(q[1]))) return passVus[1];
    const out = [], C = P.map(cadre), loin = (i, j) => { // trop loin pour gêner : pas de calcul exact
      const a = C[i], b = C[j], m = PASSAGE_MIN; if (a.x1 > b.x2 + m || b.x1 > a.x2 + m || a.y1 > b.y2 + m || b.y1 > a.y2 + m) return true; const p = P[i], q = P[j]; if (p.rond || q.rond || (p.rot || 0) % 180 !== (q.rot || 0) % 180) return false;
      const [u, v] = versLocal(p, q.x, q.y); return Math.abs(u) - (long(p) + long(q)) / 2 >= m || Math.abs(v) - (larg(p) + larg(q)) / 2 >= m;
    };
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { if (loin(i, j)) continue; const d = distance(P[i], P[j]); if (d[0] > 3 && d[0] < PASSAGE_MIN - 0.5 && !(d[0] < 32 && enTravers(P[i], P[j])) && (tous1 || !P[i].tu?.includes("p:" + P[j].nom))) out.push([P[i], P[j], ...d]); }
    passVus = [cle, out]; return out;
  }
  // Terrain qui n'est pas un rectangle : ce rectangle tient-il dedans ? Et un point au milieu.
  const tient = (x, y, L, W) => { const P = S().terrain.pts; return !P || rectDansForme(P, x, y, x + L, y + W); };
  const auMilieu = (o) => { const t = S().terrain; [o.x, o.y] = t.pts ? milieuForme(t.pts, t.l, t.w) : [t.l / 2, t.w / 2]; };
  const genants = (o) => tous().filter((x) => x !== o && Number.isFinite(x.x) && x.type !== "treillis" && (!auSol(x) || auSol(o)) && !(o.type === "treillis" && o.aspect !== "droit" && PLATS.has(type(x)))); // un treillis ne gêne rien ; une arche passe par-dessus une allée
  // Première place libre, en rangées, avec 60 cm autour.
  function placer(o, large) { // large : jamais sans un vrai passage autour
    const t = S().terrain, l = long(o), w = larg(o), autres = genants(o).map((x) => ({ ...cadre(x), colle: ["allee", "terrasse"].includes(type(x)) })); // on peut longer une allée
    o.rot = o.rot || 0;
    const m = Math.min(60, Math.max(0, (t.l - l) / 2), Math.max(0, (t.w - w) / 2));
    for (const e of large ? [59] : [59, 9]) for (let y = m; y + w <= t.w; y += 20) for (let x = m; x + l <= t.l; x += 20) {
      if (autres.every((c) => { const j = c.colle ? 0 : e; return x + l + j <= c.x1 || x - j >= c.x2 || y + w + j <= c.y1 || y - j >= c.y2; }) && tient(x, y, l, w)) { o.x = x + l / 2; o.y = y + w / 2; return true; }
    }
    auMilieu(o);
  }
  /* ---------- Dans la serre ----------
     Des planches le long des grands côtés, avec un passage au milieu ; elles suivent la serre quand on la déplace. */
  const dansSerre = (r) => S().planches.filter((p) => Number.isFinite(p.x) && contient(r, p.x, p.y));
  function rangsSerre(r) { // les planches qu'une serre vide peut recevoir
    const L = Math.max(long(r), larg(r)), W = Math.min(long(r), larg(r)), debout = larg(r) > long(r); let n = 1, w = 0;
    for (; n < 12; n++) { w = Math.floor((n === 1 ? Math.min(W - 20, Math.max(50, W - 70)) : (W - 20 - (n - 1) * PASSAGE_MIN) / n) / 25) * 25; if (w <= 125) break; } if (n > 1 && w < 50) { n--; w = 125; } w = Math.min(n > 1 ? 100 : 125, Math.max(25, w));
    const cols = Math.min(120, Math.floor((L - 10) / 25)), rows = Math.max(1, w / 25), H = W - 16 - w; if (cols < 2) return [];
    return Array.from({ length: n }, (_, i) => { const y = n === 1 ? (H > 50 ? -H / 2 : 0) : -H / 2 + (H * i) / (n - 1), [x, z] = versMonde(r, ...(debout ? [-y, 0] : [0, y])); return { cols, rows, x, y: z, rot: ((r.rot || 0) + (debout ? 90 : 0)) % 360 }; });
  }
  const libresSerre = (r) => { const P = dansSerre(r); return rangsSerre(r).filter((b) => P.every((p) => distance(p, b)[0] > 20)); };
  // Une place dans la serre pour une planche ; taille : celle demandée, sinon la plus grande possible.
  function placeSerre(r, taille, sauf) {
    const P = dansSerre(r).filter((p) => p !== sauf), R = rangsSerre(r), debout = larg(r) > long(r), demi = Math.max(long(r), larg(r)) / 2, max = taille ? taille.cols : R[0]?.cols || 0;
    for (let c = max; c >= (taille ? max : 4); c--) for (const b of R) { const q = { ...b, cols: c, rows: taille ? taille.rows : b.rows }, fin = demi - 5 - (c * 25) / 2; if (fin < 0) continue; for (let d = -fin; d <= fin + 0.1; d += Math.max(5, Math.min(25, fin || 5))) { const a = (rad(r) + (debout ? Math.PI / 2 : 0)); q.x = b.x + d * Math.cos(a); q.y = b.y + d * Math.sin(a); if (coins(q).every((z) => contient(r, ...z, 1)) && P.every((p) => distance(p, q)[0] > 20)) return q; } }
    return null;
  }
  function dansLaSerre(p, id, taille) { const r = id ? trouver(id) : tous().filter((o) => o.type === "serre").pop(), q = r && r.type === "serre" && placeSerre(r, taille && { cols: p.cols, rows: p.rows }, p); if (!q) return false; Object.assign(p, q); majSerres(); return true; }
  /* Plusieurs planches dites ensemble : { p, ou, l, w (cm) }, ou : voir planchesSerre (parler.js). Celles du bout sont en travers,
     les autres en longueur, avec un passage entre elles. Renvoie les id placés ; le reste ira où il y a de la place. */
  function agencerSerre(L) {
    const r = tous().filter((o) => o.type === "serre").pop(), mis = new Set(); if (!r || !L.length || (L.every((x) => !x.ou && !x.l && !x.w) && L.length <= libresSerre(r).length)) return mis;
    const debout = larg(r) > long(r), Lg = Math.max(long(r), larg(r)), W = Math.min(long(r), larg(r)), a = rad(r) + (debout ? Math.PI / 2 : 0), u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], ecr = ([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)], U = ecr(u), Z = ecr(v), couche = Math.abs(U[0]) >= Math.abs(U[1]);
    const E = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] }, vers = (c, q) => (E[c][0] * q[0] + E[c][1] * q[1] >= 0 ? 1 : -1), hb = L.some((x) => /^[hb]$/.test(x.ou)), bouts = { 1: [], "-1": [] }, rangs = [], fond = couche ? vers("d", U) : vers("h", U); let c1 = null, c2 = null; const libre = [];
    for (const x of L) { const o = x.ou || ""; // sens : le fond est à droite (serre couchée) ou en haut
      if (/^[fe]/.test(o)) { const s = o[1] && couche === /[gd]/.test(o[1]) ? vers(o[1], U) : o[0] === "f" ? fond : -fond, t = bouts[s].length && !bouts[-s].length ? -s : s; bouts[t].push(x); }
      else if (/^[gdhb]$/.test(o) && couche === /[gd]/.test(o) && hb && L.some((y) => /^[gd]$/.test(y.ou))) bouts[vers(o, U)].push(x);
      else if (/^[gdhb]$/.test(o)) { const s = vers(couche && o === "g" ? "h" : couche && o === "d" ? "b" : !couche && o === "h" ? "g" : !couche && o === "b" ? "d" : o, Z); if (s < 0 && !c1) c1 = x; else if (s > 0 && !c2) c2 = x; else libre.push(x); }
      else if (o === "m") rangs.push(x); else libre.push(x); }
    for (const x of libre) if (!c1) c1 = x; else if (!c2) c2 = x; else rangs.push(x);
    if (!c1 && !c2 && !rangs.length && !bouts[1].length && !bouts[-1].length) return mis;
    const pas = (x) => Math.max(25, Math.round(x / 25) * 25), T = [c1, ...rangs, c2].filter(Boolean), larges = (g) => { const fixe = T.reduce((s, x) => s + (x.w ? pas(x.w) : 0), 0), n = T.filter((x) => !x.w).length, reste = W - 16 - fixe - (T.length - 1) * g; return reste < 25 * n ? null : n ? Math.min(100, Math.floor(reste / n / 25) * 25) : 25; };
    let g = PASSAGE_MIN, lar = larges(g); if (T.length > 1 && (!lar || lar < 50)) for (const h of [40, 30]) { const z = larges(h); if (z && z > (lar || 0)) { lar = z; g = h; if (z >= 50) break; } } if (!lar) return mis;
    const P = dansSerre(r).filter((p) => !L.some((x) => x.p.id === p.id)), poser = (x, s, t, l, w, travers) => { const b = { cols: Math.max(2, Math.min(120, Math.floor(l / 25))), rows: Math.max(1, Math.min(40, Math.round(w / 25))), x: r.x + s * u[0] + t * v[0], y: r.y + s * u[1] + t * v[1], rot: ((r.rot || 0) + (debout ? 90 : 0) + (travers ? 90 : 0)) % 360 }; if (P.some((p) => distance(p, b)[0] <= 5) || !coins(b).every((z) => contient(r, ...z, 1))) return; Object.assign(x.p, b); mis.add(x.p.id); };
    let d0 = -Lg / 2 + 5, d1 = Lg / 2 - 5; for (const s of [1, -1]) for (const x of bouts[s]) { const B = P.length && !mis.size && L.length === 1 && boutSerre(r, s, x.w, x.l); if (B && !B.perdus) { B.rac.forEach(raccourcir); Object.assign(x.p, B.b); mis.add(x.p.id); continue; } const w = Math.min(pas(x.w || 75), Lg / 2), t = s > 0 ? d1 - w / 2 : d0 + w / 2; poser(x, t, 0, Math.min(x.l || W, W - 16), w, true); if (s > 0) d1 -= w + 5; else d0 += w + 5; }
    const l0 = d1 - d0; const lw = (x) => (x.w ? pas(x.w) : lar), long1 = (x) => Math.min(x.l || l0, l0), q = (x, t) => { const l = Math.floor(long1(x) / 25) * 25; poser(x, (d0 + d1) / 2, t, l, lw(x)); };
    const bas = c1 ? -W / 2 + 8 + lw(c1) : -W / 2 + 8, haut = c2 ? W / 2 - 8 - lw(c2) : W / 2 - 8; if (c1) q(c1, bas - lw(c1) / 2); if (c2) q(c2, haut + lw(c2) / 2); const vide = (haut - bas - rangs.reduce((s, x) => s + lw(x), 0)) / (rangs.length + 1); let t = bas + vide; for (const x of rangs) { q(x, t + lw(x) / 2); t += lw(x) + vide; }
    majSerres(); return mis;
  }
  /* Une planche en travers, au bout : celles qui sont en longueur raccourcissent pour lui laisser la place.
     Renvoie { b : la place, rac : [planche, colonnes en moins, au début ?], perdus : cases plantées qui partent }, au bout où l'on perd le moins. */
  function boutSerre(r, cote, cm, lg) {
    const debout = larg(r) > long(r), Lg = Math.max(long(r), larg(r)), W = Math.min(long(r), larg(r)), a = rad(r) + (debout ? Math.PI / 2 : 0), u = [Math.cos(a), Math.sin(a)], P = dansSerre(r); let m = null;
    const cols = Math.floor(Math.min(lg || W, W - 16) / 25); if (cols < 4 || r.pts) return null; // forme libre : à la main
    for (const s of cote ? [cote] : [1, -1]) for (const rows of cm ? [Math.max(1, Math.round(cm / 25))] : [3, 2]) {
      const t = s * (Lg / 2 - 5 - (rows * 25) / 2), b = { cols, rows, x: r.x + t * u[0], y: r.y + t * u[1], rot: ((r.rot || 0) + (debout ? 90 : 0) + 90) % 360 }, rac = []; let perdus = 0, bon = true;
      for (const p of P) { if (distance(p, b)[0] > 4) continue; // celle-ci gêne : peut-on la raccourcir ?
        const c = Math.cos(rad(p)) * u[0] + Math.sin(rad(p)) * u[1]; if (p.rond || Math.abs(c) < 0.996) { bon = false; break; }
        const bout = s * ((p.x - r.x) * u[0] + (p.y - r.y) * u[1]) + long(p) / 2, n = Math.ceil((bout - (Lg / 2 - 5 - rows * 25) + 5) / 25 - 0.01), debut = s * c < 0; if (n < 1 || p.cols - n < 4) { bon = false; break; }
        for (const k of Object.keys(p.cases || {})) { const [y, x] = k.split(",").map(Number); if (y < p.rows && x < p.cols && (debut ? x < n : x >= p.cols - n)) perdus++; } rac.push([p, n, debut]); }
      if (bon && (!m || perdus < m.perdus)) m = { b, rac, perdus };
    }
    return m;
  }
  function raccourcir([p, n, debut]) {
    const c = Math.cos(rad(p)), s = Math.sin(rad(p)), d = (n * 12.5) * (debut ? 1 : -1), garde = (l) => Object.fromEntries(Object.entries(l).map(([k, v]) => { const [y, x] = k.split(",").map(Number); return [y, debut ? x - n : x, v]; }).filter(([, x]) => x >= 0 && x < p.cols - n).map(([y, x, v]) => [y + "," + x, v]));
    for (const k of ["cases", "sous", "apres", "suiv"]) if (p[k]) p[k] = garde(p[k]); if (p.hist) p.hist = p.hist.map((h) => ({ ...h, cases: garde(h.cases || {}), ...(h.apres ? { apres: garde(h.apres) } : {}) }));
    p.cols -= n; p.x += d * c; p.y += d * s;
  }
  async function planterBout(r) {
    let B = boutSerre(r); if (!B) return app.info("Pas la place au bout de cette serre.");
    if (B.perdus && !(await app.demander("Raccourcir les planches pour faire de la place ? Les légumes plantés au bout seront enlevés."))) return; if (!trouver(r.id) || !(B = boutSerre(r))) return;
    app.memo(); B.rac.forEach(raccourcir); const p = Object.assign(app.nouvellePlanche(), B.b); S().planches.push(p); majSerres(); app.rendre(); montrer(r); app.info(`${p.nom} ajoutée en travers, au bout ✔`);
  }
  function planterSerre(r, tout) {
    const L = tout ? libresSerre(r) : [libresSerre(r)[0] || placeSerre(r)].filter(Boolean); if (!L.length) return app.info("Plus de place dans cette serre.");
    app.memo(); const noms = []; for (const b of L) { const p = Object.assign(app.nouvellePlanche(), b); S().planches.push(p); noms.push(p.nom); } majSerres(); app.rendre(); montrer(r); app.info(`${noms.join(" et ")} ajoutée${noms.length > 1 ? "s" : ""} dans la serre ✔`);
  }
  const ligneOrdre = (o) => { const { dessus, dessous } = autour(o); return dessus.length || dessous.length ? `<div class="ordre">${dessus.length ? '<button type="button" data-act="dessus">Mettre dessus</button>' : ""}${dessous.length ? '<button type="button" data-act="dessous">Mettre dessous</button>' : ""}</div>` : ""; };
  const ligneSerre = (r) => { const P = dansSerre(r), n = libresSerre(r).length, place = n || placeSerre(r), bout = P.length && !n && boutSerre(r); return `<div class="serre-dedans"><div class="tete"><b>Dans la serre</b>${place ? `<button type="button" class="btn${P.length ? "" : " plein"}" data-act="serre-une">＋ Planche</button>` : bout ? "" : "<span>Elle est pleine</span>"}${bout ? '<button type="button" class="btn" data-act="serre-bout" aria-label="Ajouter une planche en travers, au bout">＋ Au bout</button>' : ""}${n > 1 ? `<button type="button" class="btn" data-act="serre-tout">Remplir (${n})</button>` : ""}</div>${P.length ? `<ul>${P.map((p) => `<li><button type="button" data-planter="${p.id}" aria-label="Planter dans ${esc(p.nom)}"><span>${esc(p.nom)}<small>${mesures(p)}</small></span><b>Planter</b></button></li>`).join("")}</ul>` : ""}</div>`; };
  // Ce qui est dans la serre la suit : on note sa place par rapport à elle, puis on la remet.
  let groupe = null;
  const prendre = (r) => { groupe = r.type === "serre" ? { r, L: tous().filter((q) => q !== r && Number.isFinite(q.x) && contient(r, q.x, q.y) && long(q) * larg(q) < long(r) * larg(r)).map((q) => [q, ...versLocal(r, q.x, q.y), (q.rot || 0) - (r.rot || 0)]) } : null; };
  const tournerDe = (o, a) => { changer(o); prendre(o); o.rot = angleNet(a); emporter(o); fini(o); };
  const emporter = (r) => { if (groupe?.r === r) for (const [q, x, y, a] of groupe.L) { [q.x, q.y] = versMonde(r, x, y); q.rot = (a + (r.rot || 0) + 720) % 360; } };
  // Une planche posée dans une serre dessinée suit les dates « sous serre » ; ressortie, elle repasse en plein air.
  // Au plus près d'un élément (cote : d, g, h, b), sinon au milieu du terrain, sans rien recouvrir et avec de quoi passer.
  function poserPres(o, ref, cote, rot) { // rot : cet angle-là, sans le changer
    const t = S().terrain, r = ref && trouver(ref), R = r && cadre(r); if (!r && placeLogique(o)) return;
    if (rot % 90 && r) { // de biais : à côté, dans le même alignement
      o.rot = rot; const G = genants(o), F = t.pts || [[0, 0], [t.l, 0], [t.l, t.w], [0, t.w]], l = (long(r) + long(o)) / 2, w = (larg(r) + larg(o)) / 2;
      for (const e of [PASSAGE_MIN, 9]) for (let n = 1; n < 9; n++) for (const [u, v] of [[0, w + e + (n - 1) * (larg(o) + e)], [0, -w - e - (n - 1) * (larg(o) + e)], [l + e + (n - 1) * (long(o) + e), 0], [-l - e - (n - 1) * (long(o) + e), 0]]) {
        [o.x, o.y] = versMonde(r, u, v); if (coins(o).every(([x, y]) => dansForme(F, x, y)) && G.every((g) => distance(o, g)[0] >= e - 1)) return;
      }
    }
    o.rot = rot !== undefined ? rot : r && r.cols && !r.rond && (r.rot || 0) % 90 === 0 ? r.rot % 180 : 0; // parallèle à la planche voisine
    const B = rot === undefined ? null : cadre({ ...o, x: 0, y: 0 }), droit = o.rot === 90, L = B ? B.x2 - B.x1 : droit ? larg(o) : long(o), W = B ? B.y2 - B.y1 : droit ? long(o) : larg(o), autres = genants(o).map((x) => ({ ...cadre(x), colle: ["allee", "terrasse"].includes(type(x)) }));
    const pas = Math.max(10, Math.ceil(Math.max(t.l, t.w) / 150 / 5) * 5), serie = (max, plus) => { const s = plus.filter((v) => v >= 0 && v <= max); for (let v = 0; v <= max; v += pas) s.push(v); return s; };
    for (const e of [PASSAGE_MIN, 9]) {
      const X = serie(t.l - L, R ? [R.x1, R.x2 - L, R.x2 + e, R.x1 - L - e] : [(t.l - L) / 2]), Y = serie(t.w - W, R ? [R.y1, R.y2 - W, R.y2 + e, R.y1 - W - e] : [(t.w - W) / 2]);
      let m = Infinity, pris = null;
      for (const c of cote ? [cote, ""] : [""]) {
        for (const x of X) for (const y of Y) {
          if (R && ((c === "d" && x < R.x2) || (c === "g" && x + L > R.x1) || (c === "h" && y + W > R.y1) || (c === "b" && y < R.y2))) continue;
          const dx = R ? Math.max(0, x - R.x2, R.x1 - x - L) : 0, dy = R ? Math.max(0, y - R.y2, R.y1 - y - W) : 0;
          const s = R ? Math.hypot(dx, dy) + 0.2 * (dx > dy ? Math.min(Math.abs(y - R.y1), Math.abs(y + W - R.y2)) : Math.min(Math.abs(x - R.x1), Math.abs(x + L - R.x2))) : Math.hypot(x + L / 2 - t.l / 2, y + W / 2 - t.w / 2);
          if (s < m && autres.every((a) => { const j = a.colle ? 0 : e; return x + L + j <= a.x1 + 0.01 || x - j >= a.x2 - 0.01 || y + W + j <= a.y1 + 0.01 || y - j >= a.y2 - 0.01; }) && tient(x, y, L, W)) { m = s; pris = [x + L / 2, y + W / 2]; }
        }
        if (pris) { [o.x, o.y] = pris; return; }
      }
    }
    o.rot = 0; placer(o); if (rot !== undefined) { o.rot = rot; dansTerrain(o); }
  }
  /* La place la plus logique pour un nouvel élément ; on le glisse ensuite où l'on veut.
     pres : [types, distance voulue, poids] ; loin : [types, distance minimale, poids] ; bord : attiré par la limite du terrain ;
     coin : attiré par un angle ; air : cherche le vide ; e : place laissée autour ; tourne : essaie aussi à la verticale. */
  const CULTIVES = ["planche", "bac", "bacrect"], MURS = ["maison", "cabanon"], FRUITS = ["petitfruit", "vigne"];
  const LOGIQUE = {
    planche: { pres: [[["planche"], 60, 3], [CULTIVES, 60, 2], [["serre", "robinet", "eau", "puits"], 150, 0.4]], loin: [[["arbre", "haie"], 200, 2], [["maison"], 150, 0.6]], e: 60 },
    bacrect: { pres: [[["bac", "bacrect"], 60, 3], [CULTIVES, 60, 2], [["terrasse", "robinet", "eau", "puits"], 150, 0.4]], loin: [[["arbre", "haie"], 200, 2], [["maison"], 150, 0.6]], e: 60 },
    arbre: { loin: [[["arbre"], 250, 1.5], [CULTIVES, 400, 2], [["serre"], 400, 2], [MURS, 400, 1.5], [["mare", "puits"], 300, 0.8]], bord: 0.25, air: true, e: 40 },
    arbuste: { pres: [[["arbuste"], 60, 0.8], [["terrasse", "maison"], 100, 0.6]], loin: [[CULTIVES, 150, 1.5]], bord: 0.6, e: 30 },
    petitfruit: { pres: [[["petitfruit"], 70, 2], [[...CULTIVES, "vigne"], 100, 1]], loin: [[["arbre"], 100, 1.5]], bord: 0.5, e: 60, tourne: true },
    vigne: { pres: [[["vigne"], 120, 2], [["petitfruit"], 100, 0.8]], loin: [[["arbre"], 150, 1.5], [CULTIVES, 100, 0.5]], bord: 1, e: 50, tourne: true },
    maison: { bord: 0.6, coin: 0.5, air: true, e: 60 }, cabanon: { pres: [[CULTIVES, 250, 0.4]], coin: 1, e: 40, tourne: true },
    terrasse: { pres: [[["maison"], 0, 5]], e: 0, tourne: true }, revetement: { pres: [[["revetement"], 0, 2], [["terrasse", "allee"], 0, 1], [CULTIVES, 0, 1]], e: 0, tourne: true }, allee: { pres: [[["maison", "terrasse", "allee"], 0, 2], [CULTIVES, 30, 2]], e: 0, tourne: true },
    serre: { pres: [[CULTIVES, 100, 1.5], [["eau", "robinet", "puits"], 150, 0.3]], loin: [[["arbre", "haie"], 300, 2]], e: 60, tourne: true },
    haie: { bord: 6, loin: [[CULTIVES, 200, 0.5]], e: 0, tourne: true }, cloture: { bord: 8, e: 0, tourne: true },
    poulailler: { pres: [[["compost"], 100, 0.6], [["arbre", "cabanon"], 60, 0.4]], loin: [[["maison", "terrasse"], 600, 1], [CULTIVES, 100, 1]], bord: 0.4, coin: 0.2, e: 40, tourne: true },
    compost: { pres: [[CULTIVES, 200, 0.6], [["compost"], 10, 3]], loin: [[["maison", "terrasse"], 500, 1]], coin: 0.8, e: 30 },
    eau: { pres: [[MURS, 10, 4], [CULTIVES, 200, 0.5]], e: 5 }, puits: { pres: [[CULTIVES, 150, 1]], loin: [[["arbre", "maison"], 200, 0.8]], e: 60 },
    mare: { loin: [[["arbre"], 300, 1], [["maison"], 300, 0.6], [CULTIVES, 150, 0.6]], air: true, e: 60 },
    treillis: { pres: [[CULTIVES, 0, 2]], e: 0, tourne: true },
    robinet: { pres: [[MURS, 0, 5], [CULTIVES, 60, 1]], e: 0 }, elec: { pres: [[MURS, 0, 5], [["terrasse"], 60, 0.6]], e: 0 },
    banc: { pres: [[["terrasse", "arbre", "mare"], 30, 2], [["maison"], 60, 1]], e: 20, tourne: true }, autre: { e: 40 },
  };
  LOGIQUE.bac = LOGIQUE.bacrect;
  /* Un portail se met tout seul dans la clôture, la haie ou le bord du terrain le plus proche, dans le même sens.
     seuil : distance maximale (cm) ; libre : au milieu, en évitant les autres portails. Renvoie vrai s'il a trouvé sa place. */
  function enfiler(o, seuil, seul) {
    const t = S().terrain, L = tous().filter((x) => x !== o && Number.isFinite(x.x) && (seul ? x === seul : ["cloture", "haie"].includes(type(x)))).map((x) => { const v = larg(x) > long(x); return { x: x.x, y: x.y, a: rad(x) + (v ? Math.PI / 2 : 0), L: Math.max(long(x), larg(x)), e: Math.min(long(x), larg(x)) / 2, plus: 0, base: ((x.rot || 0) + (v ? 90 : 0)) % 360 }; });
    if (!seul) for (const [a, b] of cotesForme(t.pts || [[0, 0], [t.l, 0], [t.l, t.w], [0, t.w]])) { const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = dansContour(m[0] - u[1] * 4, m[1] + u[0] * 4) ? 1 : -1, w = larg(o) / 2; L.push({ x: m[0] - u[1] * w * s, y: m[1] + u[0] * w * s, a: Math.atan2(u[1], u[0]), L: n, plus: 25, base: angleNet((Math.atan2(u[1], u[0]) * 180) / Math.PI) }); }
    let m = null; const P = tous().filter((x) => x !== o && PORTES.has(x.type));
    for (const q of L) {
      const c = Math.cos(q.a), s = Math.sin(q.a), max = Math.max(0, q.L / 2 - long(o) / 2), pour = (u) => ({ x: q.x + u * c, y: q.y + u * s, rot: q.base });
      if (seuil === Infinity) { // la plus logique : au milieu, plutôt en bas du plan
        [0, 0.25, -0.25, 0.4, -0.4].forEach((f, i) => { const r = pour(Math.max(-max, Math.min(max, f * q.L))), pris = P.some((x) => Math.hypot(x.x - r.x, x.y - r.y) < (long(x) + long(o)) / 2 + 20), d = q.plus * 100 + i * 60 - r.y + (q.L < long(o) ? 1e4 : 0) + (pris ? 1e5 : 0); if (!m || d < m.d) m = { d, r }; });
      } else { const dx = o.x - q.x, dy = o.y - q.y, u = dx * c + dy * s, k = Math.max(-max, Math.min(max, Math.round(u / 5) * 5)), d = Math.hypot(Math.max(0, Math.abs(-dx * s + dy * c) - (q.e || 0)), u - k) + q.plus; if (d < seuil + q.plus && (!m || d < m.d)) m = { d, r: pour(k) }; }
    }
    if (!m) return false; const dedans = (r) => (t.w / 2 - r.y) * Math.cos(rad(r)) - (t.l / 2 - r.x) * Math.sin(rad(r)) >= 0, veut = seuil === Infinity || !Number.isFinite(o.x) || neufs.has(o.id) || dedans(o); // il s'ouvre vers le jardin, sauf si on l'a retourné
    Object.assign(o, m.r); if (dedans(o) !== veut) o.rot = angleNet(o.rot + 180); neufs.delete(o.id); dansTerrain(o); return true;
  }
  /* Un treillis tendu : trouve les deux planches ou bacs face à face les plus proches (jusqu'à 3 m d'écart) et va de l'un à l'autre, 10 cm dans chacun.
     deux : [id, id] pour ces deux-là seulement. Renvoie vrai s'il a trouvé. */
  function relier(o, seuil, deux) {
    const P = S().planches.filter((p) => Number.isFinite(p.x)), t = S().terrain; if (!Number.isFinite(o.x)) { o.x = t.l / 2; o.y = t.w / 2; } let m = null;
    for (const a of P) for (const b of P) {
      if (a === b || (a.rond && !b.rond) || (deux && !(deux.includes(a.id) && deux.includes(b.id)))) continue;
      const d = b.rond ? 0 : ((((b.rot || 0) - (a.rot || 0)) % 180) + 180) % 180, droit = Math.abs(d - 90) < 4; if (!droit && d > 4 && d < 176) continue;
      const [u, v] = versLocal(a, b.x, b.y), [x, y] = versLocal(a, o.x, o.y), A = [long(a), larg(a)], B = droit ? [larg(b), long(b)] : [long(b), larg(b)], C = [u, v], O = [x, y];
      for (const i of [0, 1]) {
        const k = 1 - i, ecart = Math.abs(C[i]) - (A[i] + B[i]) / 2; if (ecart < 10 || ecart > 300) continue;
        const lo = Math.max(-A[k] / 2, C[k] - B[k] / 2), hi = Math.min(A[k] / 2, C[k] + B[k] / 2), large = Math.min(hi - lo, Math.max(30, o.w)); if (hi - lo < 25) continue;
        const c = []; c[i] = Math.sign(C[i]) * (A[i] + ecart) / 2; c[k] = Math.round(Math.max(lo + large / 2, Math.min(hi - large / 2, O[k]))); const [X, Y] = versMonde(a, ...c), n = Math.hypot(X - o.x, Y - o.y);
        if (n > seuil || (m && n >= m.n) || P.some((p) => p !== a && p !== b && contient(p, X, Y, 0))) continue; m = { n, x: X, y: Y, l: Math.round(ecart + 20), w: Math.round(large), rot: angleNet(((a.rot || 0) + (i ? 90 : 0)) % 180) };
      }
    }
    if (!m) return false; const { n, ...r } = m; Object.assign(o, r); return true;
  }
  const neufs = new Set(); // portails dictés, pas encore placés
  const dansContour = (x, y) => { const t = S().terrain; return t.pts ? dansForme(t.pts, x, y, 0) : x > 0 && y > 0 && x < t.l && y < t.w; };
  function placeLogique(o, strict) {
    if (o.type === "treillis" && o.aspect === "pont" && relier(o, Infinity)) return true;
    if (PORTES.has(o.type)) return enfiler(o, Infinity);
    const t = S().terrain, R = LOGIQUE[type(o)] || LOGIQUE.autre, A = genants(o).map((x) => ({ ...cadre(x), t: type(x), o: x, colle: ["allee", "terrasse"].includes(type(x)) }));
    const voisin = o.cols && !o.rond && A.filter((a) => a.o.cols && !a.o.rond && (a.o.rot || 0) % 90 === 0).pop()?.o, rots = voisin ? [(voisin.rot || 0) % 180] : R.tourne ? [0, 90] : [0];
    const pas = Math.max(10, Math.ceil(Math.max(t.l, t.w) / 90 / 5) * 5), cible = R.pres ? R.pres.map(([T, d, k]) => [A.filter((a) => T.includes(a.t)), d, k]).filter(([l]) => l.length) : [];
    for (const e of [...new Set([R.e, Math.min(9, R.e), ...(strict ? [] : [-1])])]) { // -1 : jardin plein, on recouvre le moins possible
      let m = Infinity, pris = null;
      for (const rot of rots) {
        const L = rot % 180 ? larg(o) : long(o), W = rot % 180 ? long(o) : larg(o); if (L > t.l + 0.5 || W > t.w + 0.5) continue;
        const serie = (max, a, b, taille) => { const s = new Set([0, max]); for (let v = 0; v <= max; v += pas) s.add(v); for (const [l, d] of cible) for (const c of l) for (const v of [c[a], c[b] - taille, c[b] + Math.max(d, c.colle ? 0 : e, 0), c[a] - taille - Math.max(d, c.colle ? 0 : e, 0)]) if (v >= 0 && v <= max) s.add(v); return [...s]; };
        for (const x of serie(Math.max(0, t.l - L), "x1", "x2", L)) for (const y of serie(Math.max(0, t.w - W), "y1", "y2", W)) {
          if (e >= 0 && !A.every((a) => { const j = a.colle ? 0 : e; return x + L + j <= a.x1 + 0.01 || x - j >= a.x2 - 0.01 || y + W + j <= a.y1 + 0.01 || y - j >= a.y2 - 0.01; })) continue; if (!tient(x, y, L, W)) continue;
          const D = (a) => Math.hypot(Math.max(0, x - a.x2, a.x1 - x - L), Math.max(0, y - a.y2, a.y1 - y - W)), bx = Math.min(x, t.l - x - L), by = Math.min(y, t.w - y - W);
          let s = 0.02 * Math.hypot(x + L / 2 - t.l / 2, y + W / 2 - t.w / 2);
          if (e < 0) for (const a of A) s += (a.colle ? 0.05 : 0.2) * Math.max(0, Math.min(x + L, a.x2) - Math.max(x, a.x1)) * Math.max(0, Math.min(y + W, a.y2) - Math.max(y, a.y1));
          for (const [l, d, k] of cible) { let n = Infinity, q = null; for (const a of l) { const v = Math.abs(D(a) - d); if (v < n) { n = v; q = a; } } s += k * n + 0.15 * k * Math.min(Math.abs(x - q.x1), Math.abs(y - q.y1), Math.abs(x + L - q.x2), Math.abs(y + W - q.y2)); } // aligné sur son voisin
          for (const [T, d, k] of R.loin || []) for (const a of A) if (T.includes(a.t)) s += k * Math.max(0, d - D(a));
          if (R.bord) s += R.bord * (rots.length > 1 ? (rot % 180 ? bx : by) : Math.min(bx, by)); if (R.coin) s += R.coin * (bx + by);
          if (R.air) s -= 0.5 * Math.min(600, ...A.map(D), 600);
          if (s < m) { m = s; pris = [x + L / 2, y + W / 2, rot]; }
        }
      }
      if (pris) { [o.x, o.y, o.rot] = pris; return true; }
    }
    return false;
  }
  // Comment on peut appeler chaque élément posé, pour la voix.
  const APPELS = { maison: ["maison", "mur"], cabanon: ["cabanon", "cabane", "abri de jardin", "abri"], serre: ["serre"], allee: ["allee", "chemin"], terrasse: ["terrasse"], arbre: ["arbre"], haie: ["haie"], mare: ["mare", "bassin", "etang"], puits: ["puits"], robinet: ["robinet", "point d'eau", "eau"], elec: ["prise", "prise electrique", "point electrique", "electricite"], banc: ["banc"], revetement: ["revetement", "pelouse", "gazon", "sol"], portail: ["portail"], portillon: ["portillon"], vigne: ["vigne"], arbuste: ["arbuste"], compost: ["compost", "composteur"], poulailler: ["poulailler", "parc a poules", "enclos a poules", "enclos des poules", "parc des poules"], eau: ["cuve", "recuperateur", "recuperateur d'eau", "citerne"] };
  /* ---------- Éléments dits à voix haute ---------- */
  const TAILLE_AUTRE = { Piscine: [800, 400], Garage: [600, 300], Parking: [500, 250], Voiture: [450, 200], Trampoline: [300, 300], Balançoire: [300, 200], Portique: [350, 200], Table: [180, 90], Barbecue: [100, 60], Brasero: [80, 80], Ruche: [50, 50], Niche: [100, 80], Clapier: [150, 70], Pergola: [400, 300], Tonnelle: [300, 300], Muret: [300, 20], Mur: [500, 20], Hamac: [300, 100], Fontaine: [100, 100], Statue: [50, 50] };
  // Nom et taille d'un élément dit : { el, aspect, nom, l, w, surf }
  function nomType(x) {
    const o = { type: x.el, aspect: x.aspect }, D = T(o), E = ESPECES[x.aspect], A = x.el === "autre" ? TAILLE_AUTRE[x.nom] : x.el === "mare" && x.aspect === "piscine" && [800, 400], b = E ? [E.d || E.l, E.d || E.w] : A || [D.l, D.w], c = x.surf ? Math.sqrt((x.surf * 1e4 * b[0]) / b[1]) : 0, l = x.l || c || b[0];
    return { nom: x.nom || espece(o) || nomSol(o) || D.nom, rond: D.rond, point: D.point, l, w: D.rond ? l : x.w || (x.surf ? (x.surf * 1e4) / l : b[1]) };
  }
  function nouvelObjet(x, id) {
    if (PORTES.has(x.el) && x.w > 40 && !x.l) x = { ...x, l: x.w, w: undefined }; // « un portail de 3 m de large » : son ouverture
    const t = S().terrain, D = TYPES_JARDIN[x.el], N = nomType(x), o = { id, type: x.el, rot: 0, l: Math.max(10, Math.min(N.l, Math.max(t.l, t.w))), w: Math.max(5, Math.min(N.w, Math.max(t.l, t.w))), aspect: x.aspect || D.aspects?.[0] };
    if (x.el === "cloture" && o.aspect === "mur" && !x.w) o.w = 20; if (N.point) { o.l = D.l; o.w = D.w; } if (N.rond) o.w = o.l; if (x.nom) o.nom = x.nom; if (x.el === "treillis") { const [l, w] = TREILLIS[o.aspect]; if (!x.l) o.l = l; if (!x.w || o.aspect === "droit") o.w = w; if (x.entre) o.entre = x.entre; } if (x.el === "revetement" && BORDS[x.bord]) o.bord = x.bord; if (x.litres && litresCuve(x.litres)) o.litres = litresCuve(x.litres);
    if (x.el === "arbre" && Number.isFinite(x.age)) { mettreAge(o, x.age); if (x.l) { o.l = o.w = Math.min(N.l, Math.max(t.l, t.w)); delete o.auto; } }
    if (x.el === "poulailler") { o.poules = nbPoules(x.poules || 3); if (x.coq) o.coq = true; if (!x.l) Object.assign(o, parcConseille(o.poules, t)); }
    return o;
  }
  // La place demandée : près d'un repère, vers un côté du terrain (h b g d vus à l'écran, N S E O, c : un coin), le long d'un bord, sinon la plus logique.
  const placesVues = new Map(); // la dictée rejoue tout à chaque mot : une place déjà cherchée n'est pas recherchée
  function placerObjet(o, ou) {
    if (o.type === "treillis" && o.aspect === "pont") { const E = o.entre && o.entre.map((n) => S().planches.find((p) => p.nom.toLowerCase() === n)?.id); delete o.entre; if (relier(o, Infinity, E)) return; }
    const cle = JSON.stringify([type(o), long(o), larg(o), o.poules, ou, S().terrain, S().nord, ang, tous().filter((x) => x !== o).map((x) => [x.id, type(x), x.x, x.y, x.rot, long(x), larg(x)])]), v = placesVues.get(cle);
    if (v) return void Object.assign(o, v);
    chercherPlace(o, ou); if (placesVues.size > 300) placesVues.clear(); placesVues.set(cle, { x: o.x, y: o.y, rot: o.rot, ...(o.cols ? {} : { l: o.l, w: o.w }) });
  }
  function chercherPlace(o, ou) { // un portail dit « dans la haie », « en bas » : dans la clôture qui est là
    const r = ou.pres && trouver(ou.pres); if (PORTES.has(o.type) && r && ["cloture", "haie"].includes(type(r))) return void enfiler(o, Infinity, r);
    chercher(o, ou); if (PORTES.has(o.type)) { neufs.add(o.id); enfiler(o, 200); neufs.delete(o.id); }
  }
  function chercher(o, { pres, cote, vers, tour }) {
    const t = S().terrain;
    if (tour) { const debout = tour === "g" || tour === "d", e = larg(o) / 2; o.l = debout ? t.w : t.l; o.rot = debout ? 90 : 0; o.x = tour === "g" ? e : tour === "d" ? t.l - e : t.l / 2; o.y = tour === "h" ? e : tour === "b" ? t.w - e : t.w / 2; return; }
    if (pres && trouver(pres)) return poserPres(o, pres, cote);
    if (!vers) { if (o.type === "poulailler" && !placeLogique(o, true)) parcPour(o, true); else if (!placeLogique(o)) auMilieu(o); return; }
    let dx = 0, dy = 0; const N = ((S().nord || 0) * Math.PI) / 180, c = Math.cos(ang), s = Math.sin(ang);
    for (const v of vers) { const e = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] }[v], n = { N: 0, E: 1, S: 2, O: 3 }[v]; if (e) { dx += e[0] * c + e[1] * s; dy += e[1] * c - e[0] * s; } else if (n !== undefined) { dx += Math.sin(N + (n * Math.PI) / 2); dy -= Math.cos(N + (n * Math.PI) / 2); } }
    if (Math.abs(dx) < 0.01) dx = 0; if (Math.abs(dy) < 0.01) dy = 0;
    const autres = tous().filter((x) => x !== o && Number.isFinite(x.x)).map(cadre), rots = o.cols && o.rond ? [0] : ["haie", "cloture", "portail", "portillon"].includes(o.type) && Math.abs(dx) > Math.abs(dy) ? [90, 0] : [0, 90], pas = Math.max(10, Math.ceil(Math.max(t.l, t.w) / 100 / 5) * 5);
    for (const e of [PASSAGE_MIN, 9, -1]) for (const rot of rots) {
      const L = rot ? larg(o) : long(o), W = rot ? long(o) : larg(o), X = t.l - L, Y = t.w - W; if (X < 0 || Y < 0) continue; let m = Infinity, pris = null;
      for (let i = 0; ; i += pas) { const x = Math.min(i, X); for (let j = 0; ; j += pas) { const y = Math.min(j, Y); const cx = X ? x / X - 0.5 : 0, cy = Y ? y / Y - 0.5 : 0;
        let n = dx || dy ? -(cx * dx * X + cy * dy * Y) + 0.12 * ((dx ? 0 : Math.abs(cx) * X) + (dy ? 0 : Math.abs(cy) * Y)) : vers === "m" ? Math.abs(cx) * X + Math.abs(cy) * Y : Math.min(x, X - x) + Math.min(y, Y - y);
        if (e < 0) for (const a of autres) n += 0.2 * Math.max(0, Math.min(x + L, a.x2) - Math.max(x, a.x1)) * Math.max(0, Math.min(y + W, a.y2) - Math.max(y, a.y1));
        if (n < m && (e < 0 || autres.every((a) => x + L + e <= a.x1 + 0.01 || x - e >= a.x2 - 0.01 || y + W + e <= a.y1 + 0.01 || y - e >= a.y2 - 0.01)) && tient(x, y, L, W)) { m = n; pris = [x + L / 2, y + W / 2]; }
        if (y >= Y) break; } if (x >= X) break; }
      if (pris) { [o.x, o.y] = pris; o.rot = rot; return; }
    }
    auMilieu(o);
  }
  function mettreTerrain(l, w, forme) { const s = S(), b = (v) => Math.max(200, Math.min(PLAN_MAX, Math.round(v))); const P = s.terrain?.pts, a = s.terrain; s.terrain = { l: b(l), w: b(w) }; if (forme || P) s.terrain.pts = formeDe(forme, b(l), b(w)) || P?.map(([x, y]) => [Math.round((x * b(l)) / a.l), Math.round((y * b(w)) / a.w)]); if (!s.terrain.pts) delete s.terrain.pts; s.objets ||= []; for (const o of tous()) if (Number.isFinite(o.x)) dansTerrain(o); preparer(); vue = null; }
  /* Les réglages dits à la voix (voir reglageA dans parler.js). tailleDite : la taille qui en résulte, en cm. */
  const CHIFFRES = ["l", "w", "dl", "dw", "fl", "fw", "surf", "comme"];
  function tailleDite(o, s, autre) {
    if (!CHIFFRES.some((k) => s[k] !== undefined) || T(o).point) return null; let l = long(o), w = larg(o); const rond = o.rond || T(o).rond;
    if (autre) { l = long(autre); w = larg(autre); } if (s.l) l = s.l; if (s.w) w = s.w; if (rond && !s.l && s.w) l = s.w;
    if (s.surf) { const c = s.surf * 1e4; if (rond) l = Math.sqrt((c * 4) / Math.PI); else if (s.l) w = c / l; else l = c / w; }
    l = l * (s.fl || (rond && s.fw) || 1) + (s.dl || (rond && s.dw) || 0); w = w * (s.fw || 1) + (s.dw || 0); return { l: Math.max(10, l), w: rond ? Math.max(10, l) : Math.max(10, w) };
  }
  function regler(id, s) {
    const cherche = (i) => trouver(i) || S().planches.find((p) => p.id === i), o = cherche(id), t = S().terrain, pose = t && Number.isFinite(o?.x); if (!o) return; const B = s.bouge, gene = () => tous().filter((x) => x !== o && Number.isFinite(x.x) && !["allee", "terrasse", "arbre", "revetement", "treillis"].includes(type(x)) && o.type !== "treillis" && !auSol(o) && !(type(x) === "serre" || type(o) === "serre") && distance(o, x)[0] < 1), avant = pose ? gene() : [];
    if (s.poules) o.poules = nbPoules(s.poules); if (s.coq) o.coq = true; if (s.litres && litresCuve(s.litres)) o.litres = litresCuve(s.litres); if (s.aspect) o.aspect = s.aspect; if (BORDS[s.bord] && o.type === "revetement") o.bord = s.bord; if (s.nom) o.nom = s.nom; if (s.serre && o.cols) o.serre = true;
    if (s.rond && o.cols && !o.rond) { o.rond = true; delete o.bac; o.cols = o.rows = Math.max(2, Math.min(40, Math.max(o.rows, Math.min(o.cols, 8)))); }
    const q = tailleDite(o, PORTES.has(o.type) && s.w > 40 && !s.l ? { ...s, l: s.w, w: undefined } : s, s.comme && cherche(s.comme)); if (Number.isFinite(s.age) && o.type === "arbre") mettreAge(o, s.age); if (q) donnerTaille(o, q.l, q.w); else if (s.poules && o.type === "poulailler" && pose) parcPour(o);
    if (!pose) return; prendre(o);
    if (s.tourne) o.rot = (((o.rot || 0) + s.tourne) % 360 + 360) % 360; if (s.sens) o.rot = (long(o) >= larg(o)) === (s.sens === "h") ? 0 : 90;
    dansTerrain(o);
    if (s.echange) { const a = trouver(s.echange); if (a) { [o.x, o.y, a.x, a.y] = [a.x, a.y, o.x, o.y]; dansTerrain(o); dansTerrain(a); } }
    else if (B?.dx) { const N = ((S().nord || 0) * Math.PI) / 180, c = Math.cos(ang), n = Math.sin(ang), e = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] }[B.dx], k = "NESO".indexOf(B.dx), a = N + (k * Math.PI) / 2; o.x += B.cm * (e ? e[0] * c + e[1] * n : Math.sin(a)); o.y += B.cm * (e ? e[1] * c - e[0] * n : -Math.cos(a)); dansTerrain(o); }
    else if (B?.dans && o.cols && dansLaSerre(o, B.dans, true)) { /* rangée le long d'un côté */ }
    else if (B?.dans && trouver(B.dans)) { const r = trouver(B.dans), v = larg(r) > long(r), A = tous().filter((x) => x !== o && x !== r && x.cols && Number.isFinite(x.x)); let pris = null; o.rot = ((r.rot || 0) + (v !== larg(o) > long(o) ? 90 : 0)) % 360;
      const E = v !== larg(o) > long(o) ? [larg(o), long(o)] : [long(o), larg(o)], serie = (m) => { const l = [0]; for (let d = 10; d <= m; d += 10) l.push(-d, d); return l; }; for (const x of serie((long(r) - E[0]) / 2)) { for (const y of serie((larg(r) - E[1]) / 2)) { [o.x, o.y] = versMonde(r, x, y); if (A.every((a) => distance(o, a)[0] > 25)) { pris = [o.x, o.y]; break; } } if (pris) break; } [o.x, o.y] = pris || [r.x, r.y]; dansTerrain(o); }
    else if (B) placerObjet(o, B.centre ? { vers: "m" } : { pres: B.pres, cote: B.cote, vers: B.vers });
    else { const g = gene().find((x) => !avant.includes(x)); if (g) placerObjet(o, { pres: g.id }); } // agrandi sur son voisin : il se met à côté
    emporter(o); majSerres();
  }
  // Une clôture ou une haie tout autour d'un terrain qui n'est pas un rectangle : un morceau par côté.
  const tourDuTerrain = (o) => cotesForme(S().terrain.pts).map(([a, b], i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = dansForme(S().terrain.pts, m[0] + n[0] * 5, m[1] + n[1] * 5, 0) ? 1 : -1; return { ...o, id: o.id + "-" + i, l: Math.round(L), x: m[0] + (n[0] * s * o.w) / 2, y: m[1] + (n[1] * s * o.w) / 2, rot: (Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) + 360) % 360 }; });
  const nomSol = (o) => type(o) === "revetement" && ASPECTS_JARDIN[o.aspect]; // « Bâche noire » plutôt que « Revêtement »
  const reperes = () => poses().map((o) => { const e = !o.cols && espece(o), n = o.nom || e || T(o).nom; return { id: o.id, nom: o.nom || nomSol(o) || n, ...(o.type === "serre" ? { rangs: libresSerre(o).length || 1 } : {}), ...(o.cols ? {} : { type: o.type, l: o.l, w: o.w, aspect: o.aspect, propre: o.nom }), noms: o.cols ? [n] : [...new Set([n, e, ...T(o).nom.split(/, | ou /), ...(APPELS[type(o)] || []), ...(type(o) === "revetement" && { bache: ["bache noire", "bache"], bacheverte: ["bache verte", "bache"], toile: ["toile tissee", "toile de paillage", "toile", "bache"], paillage: ["paillage"] }[o.aspect] || [])].filter(Boolean))] }; });
  function majSerres() {
    const serres = (S().objets || []).filter((o) => o.type === "serre");
    for (const p of S().planches) {
      const dedans = Number.isFinite(p.x) && serres.some((s) => contient(s, p.x, p.y));
      if (dedans && !p.abri) { p.abri = true; p.serre = true; }
      else if (!dedans && p.abri) { delete p.abri; p.serre = false; }
    }
  }
  function preparer() {
    if (!S().terrain) return;
    for (const p of S().planches) if (!Number.isFinite(p.x)) placer(p);
    majSerres();
  }

  /* ---------- Matières, dessinées une seule fois ---------- */
  const cache = new Map();
  const memoire = (cle, f) => { if (!cache.has(cle)) cache.set(cle, f()); return cache.get(cle); };
  const hasard = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
  const graine = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483000, 7) + 1;
  const feuille = (w, h = w) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext("2d")]; };
  const ton = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  // Motif répété sans couture : `cm` de côté, dessiné sur 512 points.
  const matiere = (nom, cm, dessin) => memoire("m" + nom, () => {
    const [c, g] = feuille(512), r = hasard(graine(nom));
    dessin(g, r, (x, y, f) => { for (const i of [-512, 0, 512]) for (const j of [-512, 0, 512]) if (x + i > -40 && x + i < 552 && y + j > -40 && y + j < 552) f(x + i, y + j); });
    const p = ctx.createPattern(c, "repeat"); p.setTransform(new DOMMatrix().scale(cm / 512)); return p;
  });
  const grains = (g, r, coudre, n, tons, t1, t2) => { for (let i = 0; i < n; i++) { g.fillStyle = tons[(r() * tons.length) | 0]; const t = t1 + r() * (t2 - t1); coudre(r() * 512, r() * 512, (x, y) => { g.beginPath(); g.ellipse(x, y, t, t * 0.8, i, 0, 7); g.fill(); }); } };
  const batons = (g, r, coudre, n, tons, t1, t2, e) => { for (let i = 0; i < n; i++) { const L = t1 + r() * (t2 - t1), h = e * (0.7 + r() * 0.6), a = r() * 3.14, b = tons[(r() * tons.length) | 0]; coudre(r() * 512, r() * 512, (x, y) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(25,15,5,.3)"; g.fillRect(-L / 2 + 1.5, -h / 2 + 2, L, h); g.fillStyle = b; g.fillRect(-L / 2, -h / 2, L, h); g.restore(); }); } }; // copeaux, brins
  // Bâche : de grands plis clairs et sombres
  const plis = (nom, fond, clair, sombre) => matiere(nom, 260, (g, r) => { g.fillStyle = fond; g.fillRect(0, 0, 512, 512); g.lineCap = "round";
    for (let i = 0; i < 26; i++) { const x = r() * 512, y = r() * 512, a = r() * 3.14, L = 70 + r() * 130, e = 3 + r() * 7, b = (r() - 0.5) * 50; for (const [q, d] of [[sombre, e * 0.8], [clair, 0]]) for (const X of [-512, 0, 512]) for (const Y of [-512, 0, 512]) { g.save(); g.translate(x + X + d, y + Y + d); g.rotate(a); g.strokeStyle = q; g.lineWidth = e; g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, b, L / 2, 0); g.stroke(); g.restore(); } } });
  const M = {
    herbe: () => matiere("herbe", 420, (g, r, coudre) => {
      g.fillStyle = "#77a052"; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 40; i++) { const t = 30 + r() * 60, c = r() > 0.5 ? "rgba(150,185,95,.10)" : "rgba(60,100,45,.10)"; coudre(r() * 512, r() * 512, (x, y) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, t, 0, 7); g.fill(); }); }
      g.lineWidth = 1.3;
      for (let i = 0; i < 5200; i++) { g.strokeStyle = ["rgba(62,104,44,.5)", "rgba(152,190,98,.5)", "rgba(98,142,66,.6)"][i % 3]; const a = -1.57 + (r() - 0.5) * 1.6, h = 3 + r() * 5; coudre(r() * 512, r() * 512, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * h, y + Math.sin(a) * h); g.stroke(); }); }
    }),
    ras: () => matiere("ras", 300, (g, r, c) => { g.fillStyle = "#94b96a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#89ae60"; g.fillRect(0, 0, 256, 512); grains(g, r, c, 1500, ["rgba(70,110,50,.25)", "rgba(190,215,140,.3)"], 1, 2); }),
    beton: () => matiere("beton", 300, (g, r, c) => { g.fillStyle = "#c4c5be"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 50, ["rgba(255,255,255,.06)", "rgba(90,90,80,.05)"], 20, 60); grains(g, r, c, 2600, ["rgba(120,120,112,.28)", "rgba(240,240,235,.35)", "rgba(90,90,85,.2)"], 0.6, 1.7); }),
    gravier: () => matiere("gravier", 130, (g, r, c) => { g.fillStyle = "#a89f8c"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 2400, ["#d6cfbf", "#c2b9a5", "#b0a690", "#e4dfd3", "#968d7b", "#c9bda9"], 4, 9); }),
    cailloux: () => matiere("cailloux", 170, (g, r, c) => { g.fillStyle = "#7d776b"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 620; i++) { const t = 13 + r() * 15, a = r() * 3, k = 0.62 + r() * 0.25, b = ["#cdc6b8", "#b5afa3", "#9c9990", "#ddd7ca", "#a89a86", "#8f949a"][(r() * 6) | 0]; c(r() * 512, r() * 512, (x, y) => { g.fillStyle = "rgba(40,36,28,.45)"; g.beginPath(); g.ellipse(x + 2, y + 3, t, t * k, a, 0, 7); g.fill(); g.fillStyle = b; g.beginPath(); g.ellipse(x, y, t, t * k, a, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(x - t * 0.25, y - t * 0.25, t * 0.45, t * 0.25, a, 0, 7); g.fill(); }); } }),
    brf: () => matiere("brf", 150, (g, r, c) => { g.fillStyle = "#6b4e35"; g.fillRect(0, 0, 512, 512); batons(g, r, c, 1500, ["#8d6a49", "#a98660", "#5b4029", "#c2a27a", "#775638", "#7c7a4a"], 9, 26, 5); }),
    ecorce: () => matiere("ecorce", 170, (g, r, c) => { g.fillStyle = "#5a3222"; g.fillRect(0, 0, 512, 512); batons(g, r, c, 900, ["#8a4e33", "#a4623f", "#6e3c28", "#4a291c", "#935a3c"], 14, 34, 13); }),
    paille: () => matiere("paille", 150, (g, r, c) => { g.fillStyle = "#c9ab62"; g.fillRect(0, 0, 512, 512); batons(g, r, c, 1700, ["#e3cc8a", "#d6b96f", "#b3924c", "#efdca6", "#c4a45b"], 24, 60, 3); }),
    paillage: () => matiere("paillage", 170, (g, r, c) => { g.fillStyle = "#7a5a35"; g.fillRect(0, 0, 512, 512); batons(g, r, c, 700, ["#c9a968", "#a98a4e", "#8f7140", "#d8bf85"], 18, 44, 3); // foin et feuilles mortes
      for (let i = 0; i < 520; i++) { const t = 11 + r() * 11, a = r() * 6.3, b = ["#9a5a2a", "#b9742f", "#7d4a26", "#c98f45", "#8a6a35", "#a3683a"][(r() * 6) | 0]; c(r() * 512, r() * 512, (x, y) => { g.save(); g.translate(x, y); g.rotate(a); for (const [q, d] of [["rgba(30,18,6,.35)", 2], [b, 0]]) { g.fillStyle = q; g.beginPath(); g.moveTo(-t, d); g.quadraticCurveTo(0, d - t * 0.8, t, d); g.quadraticCurveTo(0, d + t * 0.8, -t, d); g.fill(); } g.strokeStyle = "rgba(60,35,12,.45)"; g.lineWidth = 1; g.beginPath(); g.moveTo(-t, 0); g.lineTo(t, 0); g.stroke(); g.restore(); }); } }),
    bache: () => plis("bache", "#2b2d30", "rgba(190,200,210,.13)", "rgba(0,0,0,.28)"), bacheverte: () => plis("bacheverte", "#2f6b4c", "rgba(210,240,215,.15)", "rgba(5,35,20,.25)"),
    toile: () => matiere("toile", 100, (g) => { g.fillStyle = "#2c2e2d"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 16) { g.fillStyle = (x + y) % 32 ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.25)"; g.fillRect(x + 1, y + 1, 14, 14); } g.fillStyle = "rgba(105,175,110,.75)"; for (const q of [120, 376]) g.fillRect(q, 0, 6, 512); }),
    sable: () => matiere("sable", 160, (g, r, c) => { g.fillStyle = "#e2cf9f"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 30, ["rgba(255,248,220,.12)", "rgba(170,140,85,.09)"], 25, 60); grains(g, r, c, 3600, ["#d1bb86", "#efdfb6", "#c4ab74", "#f4e8c8"], 0.8, 2); }),
    pouzzolane: () => matiere("pouzzolane", 130, (g, r, c) => { g.fillStyle = "#4d2b26"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 1900, ["#7b4237", "#8f5145", "#63352d", "#3f2320", "#a06052"], 5, 11); }),
    paillettes: () => matiere("paillettes", 150, (g, r, c) => { g.fillStyle = "#454c54"; g.fillRect(0, 0, 512, 512); batons(g, r, c, 1100, ["#5f6872", "#737d88", "#525a63", "#3a4047", "#87919b"], 12, 26, 12); }),
    terre: () => matiere("terre", 160, (g, r, c) => { g.fillStyle = "#5d3f2c"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 900, ["#4a3021", "#6d4c37", "#53382a", "#7a5842"], 2, 8); }),
    chemin: () => matiere("chemin", 200, (g, r, c) => { g.fillStyle = "#a98b66"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 1300, ["#9a7c58", "#b99c77", "#8f724f", "#c4a985"], 2, 7); }),
    feuillage: () => matiere("feuillage", 110, (g, r, c) => { g.fillStyle = "#2f5a2b"; g.fillRect(0, 0, 512, 512); grains(g, r, c, 1500, ["#3c6e34", "#4a8040", "#5b944c", "#2a5227", "#6da65a"], 7, 17); }),
  };
  function dalles(g, l, w, pas, base) {
    const r = hasard(97);
    for (let y = 0; y < w; y += pas) for (let x = 0; x < l; x += pas) { g.fillStyle = ton(base, 0.93 + r() * 0.12); g.fillRect(x - l / 2, y - w / 2, Math.min(pas, l - x), Math.min(pas, w - y)); }
    g.strokeStyle = "rgba(80,76,68,.55)"; g.lineWidth = 1.6; g.beginPath();
    for (let x = pas; x < l; x += pas) { g.moveTo(x - l / 2, -w / 2); g.lineTo(x - l / 2, w / 2); }
    for (let y = pas; y < w; y += pas) { g.moveTo(-l / 2, y - w / 2); g.lineTo(l / 2, y - w / 2); }
    g.stroke();
  }
  // Le contour d'un revêtement, posé côté après côté, à l'intérieur de sa forme : la taille de l'élément ne change pas.
  function contour(g, o) {
    const l = o.l, w = o.w, P = o.pts || [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]], n = P.length, r = hasard(graine(o.id)), e = Math.min(BORDS[o.bord][1], Math.min(l, w) / 4), k = e / BORDS[o.bord][1];
    const sens = P.reduce((s, a, i) => { const b = P[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, rect = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
    g.save(); g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.clip();
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], z = P[(i + n - 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue;
      const droit = Math.abs(((b[0] - a[0]) * (z[0] - a[0]) + (b[1] - a[1]) * (z[1] - a[1])) / (L * (Math.hypot(z[0] - a[0], z[1] - a[1]) || 1))) < 0.17, d = droit ? e : 0, U = L - d; // coin droit : le côté d'avant le remplit déjà
      const pose = (u, f) => { const m = Math.max(1, Math.round(U / (u * k))), p = U / m; for (let j = 0; j < m; j++) f(d + j * p, p); };
      g.save(); g.translate(...a); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); g.scale(1, sens); // y : vers l'intérieur
      rect(0, 0, L, e + 4, "rgba(25,30,15,.3)");
      if (o.bord === "rondins") { rect(d, 0, U, e, "#4a3420"); pose(12, (x, p) => { const q = Math.min(p, e) / 2; for (const [t, c] of [[0.96, "#7a5632"], [0.78, "#d2a772"], [0.5, "#b98a55"], [0.36, "#d2a772"], [0.14, "#8f6638"]]) { g.fillStyle = c; g.beginPath(); g.arc(x + p / 2, e / 2, q * t, 0, 7); g.fill(); } }); }
      if (o.bord === "planches") pose(200, (x, p) => { rect(x, 0, p, e, ton("#a5764a", 0.9 + r() * 0.2)); rect(x, 0, p, e * 0.3, "rgba(255,235,200,.35)"); rect(x + p - 1.5, 0, 1.5, e, "rgba(50,30,10,.7)"); rect(x + 5, e * 0.45, 2, 2, "#4b4036"); });
      if (o.bord === "parpaings") pose(50, (x, p) => { rect(x, 0, p, e, "#7f817d"); rect(x + 0.8, 0.8, p - 1.6, e - 1.6, ton("#b9bbb6", 0.95 + r() * 0.1)); for (const t of [0.1, 0.55]) rect(x + p * t, e * 0.24, p * 0.35, e * 0.52, "#5d5f5b"); });
      if (o.bord === "briques") pose(22, (x, p) => { rect(x, 0, p, e, "#cfc4b2"); rect(x + 0.7, 0.7, p - 1.4, e - 1.4, ton("#b4563a", 0.85 + r() * 0.3)); });
      if (o.bord === "pierres") { rect(d, 0, U, e, "#6d6759"); pose(24, (x, p) => { g.fillStyle = ton("#b3ab99", 0.86 + r() * 0.26); g.beginPath(); g.ellipse(x + p / 2, e / 2, p * (0.45 + r() * 0.07), e * (0.4 + r() * 0.1), (r() - 0.5) * 0.3, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(x + p * 0.42, e * 0.36, p * 0.22, e * 0.15, 0, 0, 7); g.fill(); }); }
      g.restore();
    }
    g.restore();
  }
  function sol(g, o) { solNu(g, o); if (BORDS[o.bord]) contour(g, o); }
  function solNu(g, o) {
    const l = o.l, w = o.w, a = o.aspect;
    g.fillStyle = "rgba(40,55,25,.22)"; g.fillRect(-l / 2 - 2, -w / 2 - 2, l + 4, w + 4);
    if (a === "dalles") return dalles(g, l, w, 50, "#cfc6b4"); if (a === "pave") return dalles(g, l, w, 20, "#a9a498");
    if (a === "bois") {
      const r = hasard(31);
      for (let y = 0; y < w; y += 14) { g.fillStyle = ton("#a87b50", 0.88 + r() * 0.24); g.fillRect(-l / 2, y - w / 2, l, Math.min(13, w - y)); }
      return;
    }
    g.fillStyle = { beton: M.beton, gravier: M.gravier, terre: M.chemin, herbe: M.ras, cailloux: M.cailloux, brf: M.brf, ecorce: M.ecorce, paille: M.paille, sable: M.sable, pouzzolane: M.pouzzolane, ardoise: M.paillettes, paillage: M.paillage, bache: M.bache, bacheverte: M.bacheverte, toile: M.toile }[a]?.() || "#bbb"; g.fillRect(-l / 2, -w / 2, l, w);
    if (/^(bache|toile)/.test(a) && !o.pts) { // ourlet et œillets, comme une vraie bâche
      g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 2; g.strokeRect(-l / 2 + 9, -w / 2 + 9, Math.max(0, l - 18), Math.max(0, w - 18));
      const nx = Math.max(1, Math.round(l / 100)), ny = Math.max(1, Math.round(w / 100)), P = []; for (let i = 0; i <= nx; i++) for (const y of [0, 1]) P.push([i / nx, y]); for (let i = 1; i < ny; i++) for (const x of [0, 1]) P.push([x, i / ny]);
      if (l > 40 && w > 40) for (const [x, y] of P) { g.beginPath(); g.arc((x - 0.5) * (l - 14), (y - 0.5) * (w - 14), 3.2, 0, 7); g.fillStyle = "#c9ced2"; g.fill(); g.beginPath(); g.arc((x - 0.5) * (l - 14), (y - 0.5) * (w - 14), 1.4, 0, 7); g.fillStyle = "#3a3a36"; g.fill(); }
    }
    if (a === "beton") {
      g.strokeStyle = "rgba(95,97,92,.6)"; g.lineWidth = 1.8; g.beginPath();
      for (let x = 200; x < l - 40; x += 200) { g.moveTo(x - l / 2, -w / 2); g.lineTo(x - l / 2, w / 2); }
      for (let y = 200; y < w - 40; y += 200) { g.moveTo(-l / 2, y - w / 2); g.lineTo(l / 2, y - w / 2); }
      g.stroke(); g.strokeStyle = "rgba(255,255,255,.35)"; g.strokeRect(-l / 2 + 1, -w / 2 + 1, l - 2, w - 2);
    }
  }
  // Ombre portée : toujours vers le bas à droite, quelle que soit la rotation.
  function ombre(g, o, h, rond) {
    const a = -rad(o) - penche(o), x = h * 0.7, y = h;
    g.save(); g.translate(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
    for (const [m, op] of [[h * 0.12, 0.12], [0, 0.2]]) { g.fillStyle = `rgba(22,38,18,${op})`; g.beginPath(); if (rond) g.arc(0, 0, long(o) / 2 + m, 0, 7); else g.rect(-long(o) / 2 - m, -larg(o) / 2 - m, long(o) + 2 * m, larg(o) + 2 * m); g.fill(); }
    g.restore();
  }
  const TOITS = { tuile: "#bd5f41", ardoise: "#66717c", brun: "#86613f", plat: "#a9aaa5", tole: "#8d9ba3" };
  function toit(g, o) {
    let l = o.l, w = o.w; const c = TOITS[o.aspect] || TOITS.tuile;
    ombre(g, o, o.type === "maison" ? 60 : 28);
    if (o.aspect === "plat") {
      g.fillStyle = ton(c, 0.8); g.fillRect(-l / 2, -w / 2, l, w); g.fillStyle = c; g.fillRect(-l / 2 + 14, -w / 2 + 14, l - 28, w - 28);
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 4; g.strokeRect(-l / 2 + 2, -w / 2 + 2, l - 4, w - 4); return;
    }
    g.save(); if (w > l) { g.rotate(Math.PI / 2); [l, w] = [w, l]; } // le faîte suit la longueur
    for (const s of [-1, 1]) {
      const d = g.createLinearGradient(0, 0, 0, (s * w) / 2);
      d.addColorStop(0, ton(c, s < 0 ? 1.12 : 0.9)); d.addColorStop(1, ton(c, s < 0 ? 0.98 : 0.74));
      g.fillStyle = d; g.fillRect(-l / 2, s < 0 ? -w / 2 : 0, l, w / 2);
    }
    if (o.aspect === "tole") { // tôle ondulée : des vagues claires et sombres, du faîte vers le bord
      for (let x = 0; x < l; x += 14) { g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x - l / 2 + 2, -w / 2, 4, w); g.fillStyle = "rgba(20,30,40,.26)"; g.fillRect(x - l / 2 + 9, -w / 2, 4, w); }
      g.fillStyle = "rgba(20,30,40,.55)"; for (const s of [-1, 1]) for (const y of [0.24, 0.8]) for (let x = 18; x < l; x += 42) g.fillRect(x - l / 2, (s * y * w) / 2 - 1.5, 3, 3);
    }
    const pas = o.aspect === "tole" ? 1e4 : o.aspect === "ardoise" ? 22 : 30, col = o.aspect === "ardoise" ? 30 : 22;
    g.strokeStyle = "rgba(0,0,0,.16)"; g.lineWidth = 2.4; g.beginPath();
    for (let y = pas; y < w / 2; y += pas) for (const s of [-1, 1]) { g.moveTo(-l / 2, s * y); g.lineTo(l / 2, s * y); }
    g.stroke(); g.strokeStyle = "rgba(0,0,0,.09)"; g.lineWidth = 2; g.beginPath();
    for (let x = col; x < l && pas < 1e4; x += col) { g.moveTo(x - l / 2, -w / 2); g.lineTo(x - l / 2, w / 2); }
    g.stroke();
    g.fillStyle = ton(c, 1.28); g.fillRect(-l / 2, -6, l, 12); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-l / 2, 6, l, 3);
    g.strokeStyle = ton(c, 0.6); g.lineWidth = 5; g.strokeRect(-l / 2 + 2, -w / 2 + 2, l - 4, w - 4);
    if (o.type === "maison" && l > 400) { const x = l * 0.24, y = -w * 0.2; g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 12, y + 14, 70, 55); g.fillStyle = "#978a7b"; g.fillRect(x, y, 70, 55); g.fillStyle = "#3a332c"; g.fillRect(x + 14, y + 12, 42, 31); }
    g.restore();
  }
  // Houppier vu du dessus : touffes de feuilles, sombres au bord, claires vers le soleil (haut gauche).
  const houppier = (o) => memoire("a" + o.aspect + (graine(o.id) % 6), () => {
    const [c, g] = feuille(560), r = hasard(graine(o.aspect) + (graine(o.id) % 6) * 977), R = 250; g.translate(280, 280);
    if (o.aspect === "sapin") {
      for (let k = 0; k < 6; k++) {
        const q = R * (1 - k * 0.165), n = 17 - k; g.fillStyle = ["#1d4027", "#234b2d", "#2b5934", "#34683c", "#3f7846", "#4f8b53"][k]; g.beginPath();
        for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI + k * 0.4, d = i % 2 ? q * 0.7 : q * (0.92 + r() * 0.08); g.lineTo(Math.cos(a) * d - k * 3, Math.sin(a) * d - k * 4); }
        g.closePath(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fill();
      }
      return c;
    }
    const E = ESPECES[o.aspect] || ESPECES.feuillu, tons = E.tons;
    for (let k = 0; k < 5; k++) for (let i = 0; i < 90 - k * 8; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * R * (0.86 - k * 0.09), t = (R * (0.15 - k * 0.018)) * (0.7 + r() * 0.6);
      const x = Math.cos(a) * d - k * 9, y = Math.sin(a) * d - k * 11;
      g.fillStyle = tons[Math.max(0, Math.min(4, k + (r() > 0.75 ? 1 : 0) - (r() > 0.8 ? 1 : 0)))]; g.globalAlpha = 0.92;
      g.beginPath(); for (let j = 0; j < 9; j++) { const b = (j / 9) * 6.283, z = t * (0.8 + r() * 0.35); g.lineTo(x + Math.cos(b) * z, y + Math.sin(b) * z); } g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
    if (E.f) for (let i = 0; i < E.n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * 0.8, x = Math.cos(a) * d, y = Math.sin(a) * d; g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.arc(x + 1.5, y + 2, E.g, 0, 7); g.fill(); g.fillStyle = E.f; g.beginPath(); g.arc(x, y, E.g, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(x - E.g * 0.3, y - E.g * 0.35, E.g * 0.3, 0, 7); g.fill(); }
    return c;
  });
  const images = {};
  function photo(id) {
    if (!images[id]) { const i = (images[id] = new Image()); i.onload = () => { for (const k of cache.keys()) if (k[0] === "p" && k[1] !== "~" || k[0] === "v") cache.delete(k); dessinerBientot(); }; i.src = `img/${id}.webp`; }
    return images[id].complete && images[id].naturalWidth ? images[id] : null;
  }
  // Une planche avec ses légumes, chacun à sa taille ; gardée en image tant que son contenu ne change pas.
  const BORD = 20; let moisVu = null; // mois montré (0 = janvier) : seuls les légumes en terre, à leur taille du moment
  const nu = (p) => !!saison && !papierV && p.id !== "v"; // pendant l'animation : la terre seule, les légumes sont dessinés par-dessus
  function imagePlanche(p) {
    const inc = p.id === "v" ? 0 : angI;
    const cle = "p" + (p.rond ? "o" : p.bac ? "b" : "") + p.cols + "x" + p.rows + "r" + (p.rot || 0) + (inc ? "a" + inc.toFixed(3) : "") + (moisVu === null ? "" : "m" + moisVu + (p.serre ? "s" : "")) + (nu(p) ? "nu" : JSON.stringify([p.cases, p.sous, moisVu === null ? 0 : p.apres]));
    if (!cache.has(cle) && cache.size > Math.max(160, S().planches.length * 2 + 60)) for (const k of cache.keys()) if (k[0] === "p") cache.delete(k);
    return memoire(cle, () => {
      const l = long(p), w = larg(p), e = Math.min(2.4, (S().planches.length > 120 ? 1300 : 1800) / (Math.max(l, w) + 2 * BORD)), [c, g] = feuille((l + 2 * BORD) * e, (w + 2 * BORD) * e);
      g.scale(e, e); g.translate(BORD, BORD);
      if (p.rond) {
        const R = l / 2, disque = (q, c) => { g.fillStyle = c; g.beginPath(); g.arc(R, R, q, 0, 7); g.fill(); };
        disque(R + 4, "#8a5d3b"); disque(R + 2, "#b98558"); disque(R, M.terre());
        g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 3; g.beginPath(); g.arc(R + 1, R + 1.5, R - 2, 2.6, 5.4); g.stroke();
      } else {
      if (p.bac) { // des bords en bois, avec leurs piquets d'angle
        g.fillStyle = "#7d5435"; g.fillRect(-8, -8, l + 16, w + 16); g.fillStyle = "#b98558"; g.fillRect(-7, -7, l + 14, 6); g.fillRect(-7, w + 1, l + 14, 6); g.fillStyle = "#a8774f"; g.fillRect(-7, 0, 6, w); g.fillRect(l + 1, 0, 6, w);
        g.fillStyle = "#d3a676"; for (const x of [-8, l]) for (const y of [-8, w]) g.fillRect(x, y, 8, 8);
      } else { // à même le sol : un bourrelet de terre, sans bois
        g.fillStyle = "#7a5a41"; g.beginPath(); g.roundRect ? g.roundRect(-5, -5, l + 10, w + 10, 9) : g.rect(-5, -5, l + 10, w + 10); g.fill();
      }
      g.fillStyle = M.terre(); g.fillRect(0, 0, l, w); g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, 0, l, 4); g.fillRect(0, 0, 4, w);
      }
      if (!nu(p)) moisVu === null ? poserPlants(g, p, inc, () => 1) : poserPlants(g, p, inc, (t) => app.pousse(t.id, p.serre, moisVu), app.plantsAn(p));
      return c;
    });
  }
  function poserPlants(g, p, inc, taille, L0 = app.plants(p)) {
      // Les photos de plants sont vues un peu de face : elles restent droites à l'écran même si la planche est tournée,
      // et celles du bas de l'écran passent devant.
      const A = rad(p) + inc, pieds = [], fils = [];
      for (const t of L0) {
        const pousse = taille(t); if (!pousse) continue;
        const cu = app.culture(t.id), n = Math.min(25, app.nbPlants(cu, t.w * t.h)), L = t.w * 25, H = t.h * 25, im = photo(cu.idb);
        const gx = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * L) / H) + 0.2))), gy = Math.ceil(n / gx), z = Math.min(L / gx, H / gy) * (n === 1 ? 1.12 : 1.22) * pousse;
        for (let i = 0; i < n; i++) {
          const li = Math.floor(i / gx), nl = li === gy - 1 ? n - gx * li : gx, x = t.c * 25 + (((i % gx) + 0.5) * L) / nl, y = t.r * 25 + ((li + 0.5) * H) / gy;
          pieds.push({ x, y, z, im, c: cu.c, bas: Math.round(x * Math.sin(A) + y * Math.cos(A)) + (t.sous ? 60 : 0) }); // l'associé passe devant son gros plant
        }
        if (cu.treillis) fils.push(() => { // treillis : piquets et fils le long du rang
          const y = t.r * 25 + H * 0.5, x = t.c * 25; g.strokeStyle = "rgba(245,235,210,.9)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); for (let q = 6; q < L; q += 12) { g.moveTo(x + q, y - 4); g.lineTo(x + q, y + 4); } g.stroke();
          g.fillStyle = "#c79a63"; for (const q of [x + 1, x + L - 1]) { g.beginPath(); g.arc(q, y, 3, 0, 7); g.fill(); }
        });
      }
      for (const { x, y, z, im, c } of pieds.sort((a, b) => a.bas - b.bas)) {
        g.save(); g.translate(x, y); g.rotate(-A);
        g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(z * 0.06, z * 0.1, z * 0.4, z * 0.36, 0, 0, 7); g.fill();
        if (im) g.drawImage(im, -z / 2, -z / 2, z, z);
        else { g.fillStyle = c; g.beginPath(); g.arc(0, 0, z * 0.35, 0, 7); g.fill(); }
        g.restore();
      }
      for (const f of fils) f();
  }
  /* ---------- La saison en mouvement ---------- */
  let saison = null; // { t : le moment de l'année en mois (0 = 1er janvier), joue, de, B : récoltes par mois, G : gestes par mois }
  // Taille d'un légume à ce moment : elle glisse d'un mois à l'autre, il sort de terre et part à la récolte en fin de mois.
  function tailleSaison(id, serre, t) {
    const m = Math.min(11, Math.floor(t)), f = t - m, a = app.pousse(id, serre, m), b = m < 11 ? app.pousse(id, serre, m + 1) : a, v = Math.max(0, (f - 0.7) / 0.3);
    return a && b ? a + (b - a) * f : a ? a * (1 - v) : b * v;
  }
  const cultivees = () => S().planches.filter((p) => Number.isFinite(p.x) && Object.keys(p.cases).length);
  function lancerSaison() {
    if (choisi) choisir(null); const P = cultivees(); if (!P.length) return;
    const premier = [...Array(12).keys()].find((m) => P.some((p) => app.plants(p).some((t) => app.pousse(t.id, p.serre, m)))); if (premier === undefined) return app.info("Rien ne pousse cette année-là : regardez le mois de démarrage du potager.");
    const de = Math.max(0, premier - 0.4), av = vue && !agrandi() ? { ...vue } : null; saison = { av, t: de, de, joue: true, mois: -1, kg: app.kgMois(P), G: Array.from({ length: 12 }, (_, m) => app.gestes(P, m)) };
    rendrePanneau(); if (av) { toutVoir(true); saison.vue1 = { ...vue }; } requestAnimationFrame(avancer); // le panneau est plus haut : on recule pour garder tout le jardin en vue
  }
  function finirSaison() { if (!saison) return; const { av, vue1 } = saison; saison = null; if (av && vue && vue1 && vue.k === vue1.k && vue.x === vue1.x && vue.y === vue1.y) vue = av; panneau.dataset.cle = ""; rendrePanneau(); dessinerBientot(); }
  let instant = 0, vitesse = 1; // 1, 2 ou 4 fois
  function avancer(h) {
    if (!saison?.joue) { instant = 0; return; }
    if (!boite.offsetParent && getComputedStyle(boite).position !== "fixed" || document.hidden) { saison.joue = false; instant = 0; return majSaison(); }
    if (instant) saison.t += (Math.min(100, h - instant) / 1700) * vitesse; instant = h;
    if (saison.t >= 11.99) { saison.t = 11.99; saison.joue = false; instant = 0; }
    majSaison(); dessinerBientot(); if (saison.joue) requestAnimationFrame(avancer);
  }
  const NOMS_MOIS = "Janvier Février Mars Avril Mai Juin Juillet Août Septembre Octobre Novembre Décembre".split(" ");
  function majSaison() {
    const q = (s) => panneau.querySelector(s); if (!saison || !q("#saisonT")) return; const { t, kg, G } = saison, m = Math.floor(t), N = panneau.clientWidth < 340 ? 2 : 3, dit = (l) => l.slice(0, N).join(", ") + (l.length > N ? ` et ${l.length - N} autre${l.length > N + 1 ? "s" : ""}` : "");
    q("#saisonT").value = t; q("#saisonT").setAttribute("aria-valuetext", NOMS_MOIS[m]);
    const n = kg.reduce((a, x, i) => a + (i < m ? x : i === m ? x * (t - m) : 0), 0); q("#saisonKg").innerHTML = n >= 0.5 ? `${Math.round(n).toLocaleString("fr-FR")} kg<span> récolté${n >= 1.5 ? "s" : ""}</span>` : "";
    if (saison.vu !== saison.joue) { saison.vu = saison.joue; q("#saisonJoue").textContent = saison.joue ? "❚❚" : "▶"; q("#saisonJoue").setAttribute("aria-label", saison.joue ? "Pause" : "Lire"); }
    if (saison.mois !== m) { saison.mois = m; q("#saisonMois").textContent = NOMS_MOIS[m]; const g = G[m], L = [[g.semer, "Semer"], [g.planter, "Planter"], [g.recolter, "Récolter"]].filter(([l]) => l.length); q("#saisonDit").innerHTML = L.length ? L.map(([l, n]) => `<span><b>${n}</b> ${esc(dit([...new Set(l.map((x) => x.replace(/ \(.*\)$/, "")))]))}</span>`).join("") : "<span>Rien à faire ce mois-ci.</span>"; }
  }
  const panneauSaison = () => `<div class="ligne-nom saison-tete"><button type="button" class="btn plein" id="saisonJoue" data-ep="jouer"></button><b id="saisonMois"></b><span id="saisonKg"></span><button type="button" class="fermer" data-ep="finsaison" aria-label="Fermer">✕</button></div><div class="saison-temps"><input type="range" id="saisonT" min="0" max="11.99" step="0.01" aria-label="Moment de l'année"><button type="button" class="btn" id="saisonVite" data-ep="vite" aria-label="Vitesse : ${vitesse} fois">×${vitesse}</button></div><div id="saisonDit"></div>`;
  panneau.addEventListener("input", (e) => { if (e.target.dataset.coins === "fin" && coinsP.cale()) return coinsP.change(e.target); if (e.target.id !== "saisonT" || !saison) return; saison.joue = false; saison.t = +e.target.value; majSaison(); dessinerBientot(); });
  // Petits fruits et vigne : touffes de feuilles et fruits, gardées en image.
  function rhubarbe(g, l, w, E, r) {
    const n = Math.max(1, Math.round(Math.max(l, w) / Math.min(l, w))), R = Math.min(l, w) / 2; // un pied par largeur
    for (let p = 0; p < n; p++) {
      const x0 = l > w ? -l / 2 + ((p + 0.5) * l) / n : 0, y0 = l > w ? 0 : -w / 2 + ((p + 0.5) * w) / n;
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4 + r() * 0.4, d = R * (0.72 - i * 0.033), q = R * (0.3 - i * 0.006), x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
        g.strokeStyle = E.f; g.lineWidth = Math.max(2, R * 0.07); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        for (const [dx, dy, coul] of [[5, 6, "rgba(22,38,18,.25)"], [0, 0, E.tons[1 + (i % 4)]]]) { g.fillStyle = coul; g.beginPath(); for (let j = 0; j < 12; j++) { const b = a + (j / 12) * 6.283, z = q * (j === 0 ? 1.1 : j === 6 ? 0.55 : 0.88 + (j % 2) * 0.16); g.lineTo(x + dx + Math.cos(b) * z, y + dy + Math.sin(b) * z); } g.closePath(); g.fill(); }
        g.strokeStyle = "rgba(235,190,190,.6)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - Math.cos(a) * q * 0.5, y - Math.sin(a) * q * 0.5); g.lineTo(x + Math.cos(a) * q * 0.8, y + Math.sin(a) * q * 0.8); g.stroke();
      }
    }
  }
  function massif(o) {
    const l = o.l, w = o.w, B = 16;
    const c = memoire("p~" + o.aspect + l + "x" + w + (graine(o.id) % 5), () => {
      const e = Math.min(2.2, 1600 / (Math.max(l, w) + 2 * B)), [c, g] = feuille((l + 2 * B) * e, (w + 2 * B) * e), E = ESPECES[o.aspect] || ESPECES.groseillier, r = hasard(graine(o.aspect + (graine(o.id) % 5)));
      g.scale(e, e); g.translate(B + l / 2, B + w / 2);
      const buisson = Math.max(l, w) < Math.min(l, w) * 1.4, vigne = o.type === "vigne", t0 = Math.min(18, Math.min(l, w) * 0.2);
      if (o.aspect === "rhubarbe") { rhubarbe(g, l, w, E, r); return c; }
      const point = (m) => { for (;;) { const x = (r() - 0.5) * l * m, y = (r() - 0.5) * w * m; if (!buisson || Math.hypot(x / l, y / w) < 0.5 * m) return [x, y]; } };
      const N = Math.min(2600, Math.round((l * w) / 55));
      for (const [dx, dy, coul] of [[7, 9, "rgba(22,38,18,.28)"], [0, 0, null]]) for (let k = 0; k < (coul ? 1 : 5); k++) for (let i = 0; i < N / (coul ? 3 : 5); i++) {
        const [x, y] = point(0.92 - k * 0.07), t = t0 * (0.5 - k * 0.055) * (0.7 + r() * 0.6);
        g.fillStyle = coul || E.tons[Math.max(0, Math.min(4, k + (r() > 0.75 ? 1 : 0) - (r() > 0.8 ? 1 : 0)))];
        g.beginPath(); for (let j = 0; j < 7; j++) { const b = (j / 7) * 6.283, z = t * (0.75 + r() * 0.45); g.lineTo(x + dx - k + Math.cos(b) * z, y + dy - k * 1.3 + Math.sin(b) * z); } g.closePath(); g.fill();
      }
      const grain = (x, y, q) => { g.fillStyle = E.f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.arc(x - q * 0.3, y - q * 0.35, q * 0.3, 0, 7); g.fill(); };
      if (E.f) for (let i = 0; i < Math.min(500, (l * w) / (vigne ? 1500 : E.fl ? 42 * Math.max(3, E.g) : 330)); i++) {
        const [x, y] = point(0.82);
        if (vigne && o.aspect !== "kiwi") for (const [a, b] of [[-4, 0], [0, 0], [4, 0], [-2, 4], [2, 4], [0, 8]]) grain(x + a, y + b, E.g * 0.75); // grappe
        else grain(x, y, E.g);
      }
      return c;
    });
    return [c, -l / 2 - B, -w / 2 - B, l + 2 * B, w + 2 * B];
  }
  // Robinet, prise : 30 cm en vrai, mais dessinés un peu plus petits, jamais sous 15 pixels à l'écran.
  const taillePoint = (o) => (o.id === "v" || !vue ? o.l : Math.max(o.l * 0.65, 15 / vue.k));
  function point(g, o, fond, signe) {
    const e = taillePoint(o) / 26; g.scale(e, e); g.rotate(-rad(o) - penche(o)); // le dessin reste droit
    if (o.id !== "v") { g.save(); g.rotate((sensPoint(o, S().objets).rot * Math.PI) / 180 + penche(o)); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-7.5, 10); g.lineTo(0, 21); g.lineTo(7.5, 10); g.closePath(); g.fill(); g.fillStyle = fond; g.beginPath(); g.moveTo(-4.4, 11); g.lineTo(0, 17.6); g.lineTo(4.4, 11); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = "rgba(20,35,15,.3)"; g.beginPath(); g.arc(1.2, 1.8, 13, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = fond; g.beginPath(); g.arc(0, 0, 11.3, 0, 7); g.fill(); g.fillStyle = "#fff"; signe(g);
  }
  // Voile, tunnel ou filet par-dessus les légumes, qu'on devine toujours dessous.
  function proteges(g, o) {
    const l = long(o), w = larg(o);
    for (const { t } of o.protec || []) {
      g.save(); g.beginPath(); if (o.rond) g.arc(0, 0, l / 2 + 3, 0, 7); else g.rect(-l / 2 - 5, -w / 2 - 5, l + 10, w + 10); g.clip();
      const court = l >= w, L = Math.max(l, w) + 10, W = Math.min(l, w) + 10; if (!court) g.rotate(Math.PI / 2);
      if (t === "filet") { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(-L / 2, -W / 2, L, W); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 0.9; g.beginPath(); for (let x = -L / 2; x <= L / 2; x += 7) { g.moveTo(x, -W / 2); g.lineTo(x, W / 2); } for (let y = -W / 2; y <= W / 2; y += 7) { g.moveTo(-L / 2, y); g.lineTo(L / 2, y); } g.stroke(); }
      else if (t === "tunnel") {
        const d = g.createLinearGradient(0, -W / 2, 0, W / 2); d.addColorStop(0, "rgba(205,228,238,.6)"); d.addColorStop(0.4, "rgba(255,255,255,.22)"); d.addColorStop(0.55, "rgba(255,255,255,.4)"); d.addColorStop(1, "rgba(170,200,212,.62)"); g.fillStyle = d; g.fillRect(-L / 2, -W / 2, L, W);
        const n = Math.max(2, Math.round(L / 80)); g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= n; i++) { const x = -L / 2 + 4 + ((L - 8) * i) / n; g.moveTo(x, -W / 2); g.lineTo(x, W / 2); } g.stroke();
      } else {
        g.fillStyle = t === "hiver" ? "rgba(250,251,248,.62)" : "rgba(252,253,250,.4)"; g.fillRect(-L / 2, -W / 2, L, W); g.strokeStyle = "rgba(150,160,155,.35)"; g.lineWidth = 2; g.beginPath();
        for (let x = -L / 2 + 25; x < L / 2; x += 45) { g.moveTo(x, -W / 2); g.quadraticCurveTo(x + 10, 0, x - 4, W / 2); } g.stroke();
        g.fillStyle = "#8d8a80"; for (let x = -L / 2 + 8; x < L / 2; x += 60) for (const y of [-W / 2 + 5, W / 2 - 5]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } // cailloux qui tiennent le voile
      }
      g.restore();
    }
  }
  // Une clôture ou un vantail vu de face : pour choisir son modèle d'un coup d'œil.
  function deFace(g, m, l, h, vantail) {
    const x0 = -l / 2, y0 = -h / 2, B = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, cadreM = (c, e) => { g.strokeStyle = c; g.lineWidth = e; g.strokeRect(x0 + e / 2, y0 + e / 2, l - e, h - e); }, metal = vantail ? "#3b474a" : "#2f5442";
    if (m === "mur") { for (let j = 0, r = hasard(5); j < 5; j++) for (let x = x0 - (j % 2) * 22, k = 0; x < -x0; k++) { const e = 36 + r() * 20, a = Math.max(x0, x), b = Math.min(-x0, x + e); if (b > a) B(["#c9c1b0", "#b7ae9b", "#d3ccbc", "#aaa28f"][(k + j) % 4], a + 1.5, y0 + (j * h) / 5 + 1.5, b - a - 3, h / 5 - 3); x += e; } return; }
    if (m === "grillage") { g.save(); g.beginPath(); g.rect(x0, y0, l, h); g.clip(); g.strokeStyle = "#6d8a7a"; g.lineWidth = 3; g.beginPath(); for (let x = x0 - h; x < -x0 + h; x += 24) { g.moveTo(x, y0); g.lineTo(x + h, -y0); g.moveTo(x + h, y0); g.lineTo(x, -y0); } g.stroke(); g.restore(); for (const x of [x0, -5, -x0 - 10]) B("#2f4a3c", x, y0 - 6, 10, h + 6); return; }
    if (m === "rigide" || m === "grille") { for (let x = x0 + 12; x < -x0; x += 12) B(metal, x, y0, 2.6, h); for (let i = 0; i <= 5; i++) B(metal, x0, y0 + ((h - 4) * i) / 5, l, i % 5 ? 3 : 6); if (vantail) cadreM(metal, 9); else for (const x of [x0, -x0 - 11]) B("#1f3a2d", x, y0 - 6, 11, h + 6); return; }
    if (m === "lames" || m === "plein") { const c = m === "lames" ? ["#4b5458", "#5c676c"] : ["#53626a", "#647680"]; for (let i = 0; i < 7; i++) B(c[i % 2], x0, y0 + (i * h) / 7, l, h / 7 - 1.5); if (vantail) cadreM("#2e383c", 10); else for (const x of [x0, -x0 - 12]) B("#23292c", x, y0 - 5, 12, h + 5); return; }
    if (m === "ganivelle") { for (let x = x0, i = 0; x < -x0 - 4; x += 15, i++) B(["#b08b60", "#a07c52", "#bd996d"][i % 3], x, y0 + ((i * 7) % 11), 8, h - ((i * 7) % 11)); for (const y of [0.22, 0.72]) B("#6a5a45", x0, y0 + h * y, l, 4); return; }
    if (m === "barreaux") { for (let x = x0 + 16; x < -x0 - 8; x += 17) B("#3b474a", x, y0, 5, h); for (const y of [0, 0.5, 1]) B("#2f3b3d", x0, y0 + (h - 9) * y, l, 9); return cadreM("#2f3b3d", 9); }
    if (m === "panneau" || m === "bois") { for (let i = 0, n = 10; i < n; i++) B(["#b88a59", "#a97b4b", "#c3966a"][i % 3], x0 + (i * l) / n, y0, l / n - 2, h); for (const y of [0.14, 0.8]) B("#8a6238", x0, y0 + h * y, l, 10); if (m === "bois") { g.strokeStyle = "#8a6238"; g.lineWidth = 9; g.beginPath(); g.moveTo(x0 + 6, y0 + h * 0.8); g.lineTo(-x0 - 6, y0 + h * 0.2); g.stroke(); } else for (const x of [x0, -x0 - 11]) B("#6f4f31", x, y0 - 6, 11, h + 6); return; }
    for (const y of [0.08, 0.38, 0.68]) B("#b88a59", x0, y0 + h * y, l, h * 0.17); for (const x of [x0 + 8, -6, -x0 - 20]) B("#6f4f31", x, y0 - 6, 12, h + 6); // à lisses
  }
  // Portail et portillon : le passage ouvre la haie ou la clôture, les battants montrent la place qu'il leur faut.
  function porte(g, o) {
    const l = o.l, w = Math.max(10, o.w), petit = o.type === "portillon", mod = petit ? { metal: "barreaux" }[o.aspect] || o.aspect : o.modele || "barreaux", bois = mod === "bois", [c, clair] = { bois: ["#7a5330", "#b88a59"], plein: ["#4d5a60", "#93a2a8"], grille: ["#28483a", "#5f8a75"] }[mod] || ["#2f3b3d", "#6d7d80"];
    const h = o.id === "v" ? 0 : Math.max(0, ...tous().filter((x) => ["haie", "cloture"].includes(type(x)) && Number.isFinite(x.x) && contient(x, o.x, o.y)).map((x) => Math.min(long(x), larg(x)))), e = Math.max(w + 6, h + 14);
    g.fillStyle = M.chemin(); g.fillRect(-l / 2, -e / 2, l, e);
    const barre = (L) => { g.fillStyle = "rgba(20,30,15,.3)"; g.fillRect(2, -3, L, 13); g.fillStyle = c; g.fillRect(0, -6, L, 12); g.fillStyle = clair; g.fillRect(2, -4, L - 4, 3.5); };
    if (o.aspect === "coulissant") { g.save(); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(l / 2, e / 2 + 8); g.lineTo(l * 1.45, e / 2 + 8); g.stroke(); g.restore(); g.save(); g.translate(-l / 2 + l * 0.35, e / 2 + 4); barre(l); g.restore(); }
    else for (const s of petit ? [1] : [1, -1]) { // le gond, le battant ouvert, sa course
      const L = petit ? l - 6 : l / 2 - 4, a = 1.15; g.save(); g.scale(s, 1); g.translate(-l / 2 + 4, e / 2 - w / 2);
      g.fillStyle = "rgba(255,255,255,.16)"; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, 0, a); g.closePath(); g.fill(); g.setLineDash([9, 8]); g.beginPath(); g.arc(0, 0, L, 0, a); g.stroke(); g.setLineDash([]);
      g.rotate(a); barre(L); g.restore(); }
    for (const s of [-1, 1]) { const x = (s * l) / 2 - 11, y = -e / 2; g.fillStyle = "rgba(20,30,15,.35)"; g.fillRect(x + 4, y + 5, 22, e); g.fillStyle = bois ? "#5c3d22" : "#8f8a7e"; g.fillRect(x, y, 22, e); g.fillStyle = bois ? "#94683d" : "#c9c4b6"; g.fillRect(x + 3, y + 3, 16, e - 6); }
  }
  // Pendant l'animation, les légumes sont dessinés un par un à leur taille du moment, par-dessus la terre nue.
  const enSaison = (g, o) => { if (!nu(o) || !o.cases) return; g.save(); g.translate(-long(o) / 2, -(o.rond ? long(o) : larg(o)) / 2); poserPlants(g, o, angI, (t) => tailleSaison(t.id, o.serre, saison.t), app.plantsAn(o)); g.restore(); };
  const PEINDRE = {
    allee: sol, terrasse: sol, revetement: sol, maison: toit, cabanon: toit,
    bac(g, o) { ombre(g, o, 12, true); const i = imagePlanche(o); g.drawImage(i, -long(o) / 2 - BORD, -long(o) / 2 - BORD, long(o) + 2 * BORD, long(o) + 2 * BORD); enSaison(g, o); proteges(g, o); },
    petitfruit(g, o) { g.drawImage(...massif(o)); },
    mare(g, o) {
      if (o.aspect === "piscine") { // margelle claire, eau turquoise, reflets
        const l = o.l, w = o.w, r = hasard(graine(o.id)), m = Math.min(30, Math.min(l, w) * 0.12), P = o.pts || [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]], c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), k = 1 - (2 * m) / Math.min(l, w), trace = (k) => { g.beginPath(); P.forEach((p) => g.lineTo(c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k)); g.closePath(); };
        trace(1); g.fillStyle = "#e6dfcf"; g.fill(); g.strokeStyle = "rgba(120,110,90,.4)"; g.lineWidth = 2; g.stroke(); const d = g.createLinearGradient(-l / 2, -w / 2, l / 2, w / 2); d.addColorStop(0, "#8fe0ee"); d.addColorStop(0.55, "#3fb6d8"); d.addColorStop(1, "#2492c0"); g.save(); trace(k); g.fillStyle = d; g.fill(); g.clip();
        g.strokeStyle = "rgba(10,70,110,.35)"; g.lineWidth = 8; trace(k); g.stroke(); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 2; for (let i = 0; i < Math.min(60, (l * w) / 5000); i++) { const x = (r() - 0.5) * l, y = (r() - 0.5) * w, a = 10 + r() * 22; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a / 2, y - 7, x + a, y); g.quadraticCurveTo(x + a * 1.5, y + 7, x + a * 2, y); g.stroke(); } g.restore(); return;
      }
      const l = o.l, w = o.w, r = hasard(graine(o.id)), B = Math.min(18, Math.min(l, w) * 0.12), nat = o.aspect !== "bassin";
      const f0 = r() * 6, bord = (m) => { const k = Math.max(0.2, 1 - (2 * m) / Math.min(l, w)), c = o.pts.reduce((s, p) => [s[0] + p[0] / o.pts.length, s[1] + p[1] / o.pts.length], [0, 0]); return o.pts.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]); }, forme = (m) => { g.beginPath(); if (o.pts) { bord(m).forEach((p) => g.lineTo(...p)); g.closePath(); } else if (!nat) g.rect(-l / 2 + m, -w / 2 + m, l - 2 * m, w - 2 * m); else { for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832, z = 0.94 + 0.04 * Math.sin(2 * a + f0) + 0.025 * Math.sin(3 * a + f0 * 2); g.lineTo(Math.cos(a) * (l / 2 - m) * z, Math.sin(a) * (w / 2 - m) * z); } g.closePath(); } };
      forme(0); g.fillStyle = nat ? "#8a7f63" : "#a9a496"; g.fill();
      if (!nat) { g.strokeStyle = "rgba(80,76,66,.45)"; g.lineWidth = 1.5; g.beginPath(); for (let x = -l / 2 + 30; x < l / 2; x += 30) { g.moveTo(x, -w / 2); g.lineTo(x, w / 2); } for (let y = -w / 2 + 30; y < w / 2; y += 30) { g.moveTo(-l / 2, y); g.lineTo(l / 2, y); } g.stroke(); }
      const eau = g.createRadialGradient(-l * 0.1, -w * 0.1, 0, 0, 0, Math.max(l, w) * 0.55); eau.addColorStop(0, nat ? "#2f6470" : "#3f8ea6"); eau.addColorStop(1, nat ? "#6fa39a" : "#86c3cf");
      g.save(); forme(B); g.fillStyle = eau; g.fill(); g.clip();
      g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * l * 0.8, y = (r() - 0.5) * w * 0.8; g.beginPath(); g.ellipse(x, y, 12 + r() * 16, 3 + r() * 3, 0, 3.4, 6); g.stroke(); }
      const n = Math.max(3, Math.min(14, Math.round((l * w) / (nat ? 5000 : 9000)))); // nénuphars
      for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 0.3 + r() * 0.42, x = Math.cos(a) * (l / 2 - B) * d, y = Math.sin(a) * (w / 2 - B) * d, q = 7 + r() * 6, b = r() * 6; g.fillStyle = i % 2 ? "#5f9a4c" : "#79b05c"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, q, b, b + 5.7); g.closePath(); g.fill(); if (i % 3 === 0) { g.fillStyle = "#f5d3e2"; g.beginPath(); g.arc(x + 2, y - 2, 4, 0, 7); g.fill(); g.fillStyle = "#f0c33c"; g.beginPath(); g.arc(x + 2, y - 2, 1.5, 0, 7); g.fill(); } }
      g.restore();
      if (nat && o.pts) { const P = bord(B * 0.5); P.forEach((p, i) => { const q = P[(i + 1) % P.length], n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (B * 1.6))); for (let k = 0; k < n; k++) { const t = (k + r() * 0.4) / n; g.fillStyle = ["#b8b2a2", "#9d9788", "#cbc6b8"][k % 3]; g.beginPath(); g.ellipse(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, B * (0.32 + r() * 0.2), B * (0.25 + r() * 0.15), r() * 3, 0, 7); g.fill(); } }); }
      else if (nat) for (let i = 0; i < 26; i++) { // cailloux et touffes de la berge
        const a = (i / 26) * 6.283 + r() * 0.15, x = Math.cos(a) * (l / 2 - B * 0.5) * 0.95, y = Math.sin(a) * (w / 2 - B * 0.5) * 0.95;
        if (i % 4 === 0) { g.strokeStyle = "#4c7f35"; g.lineWidth = 2; g.beginPath(); for (let j = 0; j < 7; j++) { const b = r() * 6.283; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * B * 0.9, y + Math.sin(b) * B * 0.9); } g.stroke(); }
        else { g.fillStyle = ["#b8b2a2", "#9d9788", "#cbc6b8"][i % 3]; g.beginPath(); g.ellipse(x, y, B * (0.32 + r() * 0.2), B * (0.25 + r() * 0.15), a, 0, 7); g.fill(); }
      }
    },
    arbuste(g, o) { g.drawImage(...massif(o)); },
    robinet(g, o) { point(g, o, "#2f7fb0", (g) => { g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(2, -4, 6, -0.5, 6, 3); g.arc(0, 3, 6, 0, Math.PI); g.bezierCurveTo(-6, -0.5, -2, -4, 0, -8); g.fill(); }); },
    elec(g, o) { point(g, o, "#e0a100", (g) => { g.beginPath(); for (const [x, y] of [[2, -9], [-5.5, 1.5], [-0.8, 1.5], [-2, 9], [5.5, -2.5], [0.8, -2.5]]) g.lineTo(x, y); g.closePath(); g.fill(); }); },
    vigne(g, o) {
      g.drawImage(...massif(o)); // piquets et fil par-dessus le feuillage
      if (o.w > o.l) g.rotate(Math.PI / 2); const l = Math.max(o.l, o.w), n = Math.max(1, Math.round(l / 250)); g.strokeStyle = "rgba(240,240,235,.75)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke();
      for (let i = 0; i <= n; i++) { const x = -l / 2 + 4 + ((l - 8) * i) / n; g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.arc(x + 2, 3, 5, 0, 7); g.fill(); g.fillStyle = "#b08a5c"; g.beginPath(); g.arc(x, 0, 5, 0, 7); g.fill(); }
      if (o.id !== "v") for (const x of piedsVigne(o)) { g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(x, 0, 8, 0, 7); g.fill(); g.fillStyle = "#4a3222"; g.beginPath(); g.arc(x, 0, 5.5, 0, 7); g.fill(); } // chaque pied, à sa place
    },
    bacrect(g, o) { PEINDRE.planche(g, o); },
    planche(g, o) { if (o.bac) ombre(g, o, 8 + Math.min(80, o.prof || 30) * 0.15 + (o.pieds ? 22 : 0)); const i = imagePlanche(o); g.drawImage(i, -long(o) / 2 - BORD, -larg(o) / 2 - BORD, long(o) + 2 * BORD, larg(o) + 2 * BORD); enSaison(g, o); proteges(g, o); },
    serre(g, o) { ombre(g, o, 16); g.fillStyle = M.chemin(); g.fillRect(-o.l / 2, -o.w / 2, o.l, o.w); g.fillStyle = "rgba(235,240,225,.35)"; g.fillRect(-o.l / 2, -o.w / 2, o.l, o.w); },
    vitres(g, o) {
      const l = o.l, w = o.w, d = g.createLinearGradient(-l / 2, -w / 2, l / 2, w / 2);
      d.addColorStop(0, "rgba(225,243,250,.42)"); d.addColorStop(0.45, "rgba(255,255,255,.12)"); d.addColorStop(0.55, "rgba(255,255,255,.3)"); d.addColorStop(1, "rgba(205,230,240,.26)");
      g.fillStyle = d; g.fillRect(-l / 2, -w / 2, l, w); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.beginPath();
      if (l >= w) { for (let x = 100; x < l - 20; x += 100) { g.moveTo(x - l / 2, -w / 2); g.lineTo(x - l / 2, w / 2); } g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); }
      else { for (let y = 100; y < w - 20; y += 100) { g.moveTo(-l / 2, y - w / 2); g.lineTo(l / 2, y - w / 2); } g.moveTo(0, -w / 2); g.lineTo(0, w / 2); }
      g.stroke(); g.strokeStyle = "#f4f7f5"; g.lineWidth = 8; g.strokeRect(-l / 2 + 4, -w / 2 + 4, l - 8, w - 8); g.strokeStyle = "rgba(50,80,85,.6)"; g.lineWidth = Math.max(2, l / 150); g.strokeRect(-l / 2, -w / 2, l, w);
    },
    arbre(g, o) { const d = o.l; ombre(g, o, Math.min(70, d * 0.13), true); g.save(); g.rotate(-rad(o) - penche(o)); g.drawImage(houppier(o), -d * 0.56, -d * 0.56, d * 1.12, d * 1.12); g.restore(); },
    haie(g, o) {
      ombre(g, o, 22); const l = o.l, w = o.w, r = hasard(graine(o.id)), b = Math.min(l, w) * 0.16; g.beginPath();
      for (const [n, f] of [[l, (t) => [t - l / 2, -w / 2 + b]], [w, (t) => [l / 2 - b, t - w / 2]], [l, (t) => [l / 2 - t, w / 2 - b]], [w, (t) => [-l / 2 + b, w / 2 - t]]]) for (let t = b; t < n; t += b * 1.5) { const [x, y] = f(t), q = b * (0.9 + r() * 0.35); g.moveTo(x + q, y); g.arc(x, y, q, 0, 7); }
      g.rect(-l / 2 + b, -w / 2 + b, Math.max(0, l - 2 * b), Math.max(0, w - 2 * b)); g.fillStyle = M.feuillage(); g.fill();
      g.fillStyle = "rgba(190,225,140,.16)"; g.fillRect(-l / 2 + b, -w / 2 + b, l - 2 * b, (w - 2 * b) * 0.45);
    },
    portail: porte, portillon: porte,
    treillis(g, o) { // droit : vu du dessus, une latte et ses croisillons (de face sur la vignette) ; arche et pont : des arceaux et des fils, on voit dessous
      const l = o.l, w = o.w, trait = (P, c, e) => { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); for (const [a, b, x, y] of P) { g.moveTo(a, b); g.lineTo(x, y); } g.stroke(); };
      if (o.aspect === "droit") {
        const h = o.id === "v" ? w : Math.max(w, 12), p = o.id === "v" ? 34 : h, L = []; g.save(); g.beginPath(); g.rect(-l / 2, -h / 2, l, h); if (o.id !== "v") { g.fillStyle = "rgba(20,30,10,.3)"; g.fillRect(-l / 2 + 8, -h / 2 + 8, l, h); g.fillStyle = "#6d4a2a"; g.fill(); } g.clip();
        for (let x = -l / 2 - h; x < l / 2 + h; x += p) L.push([x, -h / 2, x + h, h / 2], [x + h, -h / 2, x, h / 2]); trait(L, "rgba(45,28,10,.55)", o.id === "v" ? 9 : 4.5); trait(L, "#c79a64", o.id === "v" ? 6 : 2.8); g.restore();
        g.strokeStyle = "#8a5f38"; g.lineWidth = o.id === "v" ? 9 : 2; g.strokeRect(-l / 2 + 1, -h / 2 + 1, l - 2, h - 2); if (o.id !== "v") { const n = Math.max(1, Math.round(l / 150)); g.fillStyle = "#553718"; for (let i = 0; i <= n; i++) g.fillRect(-l / 2 + ((l - 9) * i) / n, -h / 2 - 2, 9, h + 4); }
        return;
      }
      const n = Math.max(4, Math.round((l * 1.4) / 22)), m = Math.max(2, Math.round(w / 18)), A = [], F = [], c = o.aspect === "arche" ? ["#5b3d20", "#c1925c"] : ["#2d3f35", "#8fae9c"], d = g.createLinearGradient(-l / 2, 0, l / 2, 0);
      for (const [q, a] of [[0, 0.34], [0.3, 0.08], [0.5, 0], [0.7, 0.08], [1, 0.34]]) d.addColorStop(q, `rgba(20,30,15,${a})`); g.fillStyle = d; g.fillRect(-l / 2, -w / 2, l, w); g.fillStyle = "rgba(255,255,240,.13)"; g.fillRect(-l * 0.14, -w / 2, l * 0.28, w); // bombé : clair au sommet, sombre aux pieds
      for (let i = 0; i <= n; i++) { const x = (l / 2) * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2)); A.push([x, -w / 2, x, w / 2]); } for (let i = 0; i <= m; i++) { const y = -w / 2 + (w * i) / m; F.push([-l / 2, y, l / 2, y]); }
      trait([...A, ...F], "rgba(15,20,10,.45)", 4); trait(A, c[1], 2); trait(F, c[1], 2); trait([F[0], F[m]], c[0], 7); trait([F[0], F[m]], c[1], 3.5);
      g.fillStyle = c[0]; for (const x of [-l / 2, l / 2 - 9]) for (const y of [-w / 2 - 2, w / 2 - 7]) g.fillRect(x, y, 9, 9);
    },
    cloture(g, o) {
      if (o.id === "v") return deFace(g, o.aspect, o.l, o.w); if (o.w > o.l) { g.rotate(Math.PI / 2); o = { ...o, l: o.w, w: o.l, rot: (o.rot || 0) + 90 }; }
      const m = o.aspect || "lisses", l = o.l, mince = { grillage: 5, rigide: 6, lames: 8, ganivelle: 7 }[m], w = mince ? Math.max(mince, 1.6 / (vue?.k || 1)) : o.w, n = Math.max(1, Math.round(l / (m === "mur" ? 1e6 : m === "ganivelle" ? 150 : 200))), pied = (c, e) => { g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(-l / 2 + ((l - e) * i) / n, -e / 2, e, e); };
      ombre(g, { ...o, w }, m === "grillage" ? 5 : 14);
      if (m === "mur") { const r = hasard(graine(o.id)); g.fillStyle = "#8e8779"; g.fillRect(-l / 2, -w / 2, l, w); for (let x = -l / 2, k = 0; x < l / 2; k++) { const e = 28 + r() * 22; g.fillStyle = ["#c9c1b0", "#bdb5a3", "#d3ccbc"][k % 3]; g.fillRect(x + 1, -w / 2 + 1.5, Math.min(e, l / 2 - x) - 2, w - 3); x += e; } return; }
      if (m === "grillage") { g.strokeStyle = "#54705f"; g.lineWidth = w * 0.55; g.setLineDash([9, 4]); g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke(); g.setLineDash([]); return pied("#2f4a3c", 9); }
      if (m === "ganivelle") { g.fillStyle = "#6f5437"; g.fillRect(-l / 2, -1, l, 2); g.fillStyle = "#b08b60"; for (let x = -l / 2; x < l / 2; x += 9) g.fillRect(x, -w / 2, 5, w); return pied("#5a4128", 9); }
      if (m === "rigide" || m === "lames") { g.fillStyle = m === "rigide" ? "#2f5442" : "#40484c"; g.fillRect(-l / 2, -w / 2, l, w); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(-l / 2, -w / 2, l, w * 0.3); return pied(m === "rigide" ? "#1f3a2d" : "#23292c", 11); }
      g.fillStyle = m === "panneau" ? "#8f6239" : "#a57c54"; g.fillRect(-l / 2, -w / 2, l, w); if (m === "panneau") { g.fillStyle = "#c08f5c"; g.fillRect(-l / 2, -w / 2, l, w * 0.4); } g.fillStyle = "#6f4f31"; for (let i = 0; i <= n; i++) g.fillRect(-l / 2 + ((l - 9) * i) / n, -w / 2 - 2, 9, w + 4);
    },
    poulailler(g, o) { // parc grillagé, abri dans un angle, et les poules à leur vraie taille
      const l = o.l, w = o.w, n = nbPoules(o.poules), r = hasard(graine(o.id)), { x: X, y: Y, l: b, w: h } = cabanePoules(o), G = X + b / 2 > l * 0.12 ? -1 : 1, R = G > 0 ? X + b : X - 34; // la rampe sort du côté où il y a de la place
      g.fillStyle = "rgba(168,140,88,.38)"; g.fillRect(-l / 2, -w / 2, l, w);
      for (let i = 0; i < Math.min(60, (l * w) / 7000); i++) { g.fillStyle = i % 3 ? "rgba(146,112,68,.28)" : "rgba(120,150,70,.4)"; g.beginPath(); g.ellipse((r() - 0.5) * (l - 40), (r() - 0.5) * (w - 40), 10 + r() * 20, 7 + r() * 13, r() * 3, 0, 7); g.fill(); }
      const poule = (x, y, a, t, k) => {
        g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = "rgba(30,30,10,.28)"; g.beginPath(); g.ellipse(3, 5, 19, 12, 0, 0, 7); g.fill();
        g.fillStyle = t[1]; g.beginPath(); g.moveTo(-10, -5); g.lineTo(-27, -8); g.lineTo(-25, 8); g.lineTo(-10, 5); g.fill(); g.fillStyle = t[0]; g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.fill();
        g.fillStyle = t[1]; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-3, s * 7, 11, 4, s * 0.15, 0, 7); g.fill(); }
        g.fillStyle = t[0]; g.beginPath(); g.arc(18, 0, 7, 0, 7); g.fill(); g.fillStyle = "#d6362b"; g.fillRect(13, -1.8, 10, 3.6); g.fillStyle = "#e8a93a"; g.beginPath(); g.moveTo(24, -2.4); g.lineTo(30, 0); g.lineTo(24, 2.4); g.fill(); g.restore();
      };
      const libres = []; for (let i = 0; i < n + (o.coq ? 1 : 0); i++) for (let k = 0, r = hasard(graine(o.id + "p" + i)); k < 90; k++) { const x = (r() - 0.5) * (l - 70), y = (r() - 0.5) * (w - 70); if (x > X - 45 && x < X + b + 45 && y > Y - 30 && y < Y + h + 30) continue; if (k < 70 && libres.some(([p, q]) => Math.hypot(p - x, q - y) < 52)) continue; libres.push([x, y, r() * 6.28]); break; } // chacune sa suite : déplacer la cabane ne dérange que celles qui gênent
      libres.forEach(([x, y, a], i) => (i === n ? poule(x, y, a, ["#b5471f", "#1f4038"], 1.35) : poule(x, y, a, [["#b9713a", "#8d4f25"], ["#f4efe4", "#d8d0bd"], ["#4a4340", "#2c2725"], ["#c98a4c", "#9b6231"]][i % 4], 1)));
      g.save(); g.translate(X + b / 2, Y + h / 2); toit(g, { type: "cabanon", l: b, w: h, aspect: "brun", rot: o.rot, id: o.id }); g.restore();
      g.fillStyle = "#c79a66"; g.fillRect(R, Y + h / 2 - 13, 34, 26); g.strokeStyle = "#8a6238"; g.lineWidth = 2; g.beginPath(); for (let x = 7; x < 34; x += 8) { g.moveTo(R + x, Y + h / 2 - 13); g.lineTo(R + x, Y + h / 2 + 13); } g.stroke();
      g.strokeStyle = "rgba(235,238,232,.85)"; g.lineWidth = 3; g.strokeRect(-l / 2 + 3, -w / 2 + 3, l - 6, w - 6); g.strokeStyle = "rgba(90,96,88,.7)"; g.lineWidth = 2; g.setLineDash([5, 5]); g.strokeRect(-l / 2 + 3, -w / 2 + 3, l - 6, w - 6); g.setLineDash([]);
      g.fillStyle = "#76552f"; for (const [L, W, t] of [[l, w, 0], [w, l, 1]]) { const m = Math.max(1, Math.round(L / 200)); for (let i = 0; i <= m; i++) for (const s of [-1, 1]) { const p = -L / 2 + 3 + ((L - 6) * i) / m, q = s * (W / 2 - 3); g.beginPath(); g.arc(t ? q : p, t ? p : q, 5.5, 0, 7); g.fill(); } }
    },
    compost(g, o) {
      ombre(g, o, 14); const l = o.l, w = o.w, r = hasard(graine(o.id)); g.fillStyle = "#8d6540"; g.fillRect(-l / 2, -w / 2, l, w); g.fillStyle = "#3f2f1e"; g.fillRect(-l / 2 + 8, -w / 2 + 8, l - 16, w - 16);
      for (let i = 0; i < 70; i++) { g.fillStyle = ["#6b4f2c", "#7f8f3a", "#a8743a", "#54401f", "#93803f", "#c2612f"][i % 6]; g.beginPath(); g.ellipse((r() - 0.5) * (l - 30), (r() - 0.5) * (w - 30), 4 + r() * 6, 3 + r() * 4, r() * 3, 0, 7); g.fill(); }
      g.strokeStyle = "#a97c52"; g.lineWidth = 3; g.strokeRect(-l / 2 + 2, -w / 2 + 2, l - 4, w - 4);
    },
    eau(g, o) {
      if (o.aspect === "carree") { ombre(g, o, 16); const l = o.l, w = o.w, b = Math.min(l, w) * 0.09, r = (x, y, a, h, q) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, a, h, q) : g.rect(x, y, a, h); g.fill(); }, d = g.createLinearGradient(-l / 2, -w / 2, l / 2, w / 2); d.addColorStop(0, "#a9d6e2"); d.addColorStop(1, "#4b8fa6"); g.fillStyle = "#35604a"; r(-l / 2, -w / 2, l, w, b); g.fillStyle = d; r(-l / 2 + b, -w / 2 + b, l - 2 * b, w - 2 * b, b * 0.7); return; }
      ombre(g, o, 16, true); const R = o.l / 2, d = g.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R); d.addColorStop(0, "#a9d6e2"); d.addColorStop(1, "#4b8fa6"); g.fillStyle = "#35604a"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = d; g.beginPath(); g.arc(0, 0, R * 0.84, 0, 7); g.fill();
    },
    puits(g, o) { // vu du dessus : margelle de pierres, eau sombre au fond, traverse en bois et seau
      ombre(g, o, 22, true); const R = o.l / 2, r = hasard(graine(o.id)), n = Math.max(9, Math.round(R / 5)), d = g.createRadialGradient(R * 0.12, R * 0.14, R * 0.05, 0, 0, R * 0.62);
      g.fillStyle = "#6f6b61"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, j = 1.2 / R; g.fillStyle = ["#b9b3a4", "#a8a294", "#c6c0b1", "#9d978a"][Math.floor(r() * 4)]; g.beginPath(); g.arc(0, 0, R * 0.97, a + j, b - j); g.arc(0, 0, R * 0.66, b - j, a + j, true); g.closePath(); g.fill(); }
      d.addColorStop(0, "#3f7488"); d.addColorStop(0.55, "#1d3f4d"); d.addColorStop(1, "#0d1a1f"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, R * 0.62, 0, 7); g.fill();
      g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(-R * 0.95, R * 0.02, R * 1.9, R * 0.16); g.fillStyle = "#7a5433"; g.fillRect(-R * 0.98, -R * 0.09, R * 1.96, R * 0.16); g.fillStyle = "#a87a4d"; g.fillRect(-R * 0.98, -R * 0.09, R * 1.96, R * 0.06);
      g.fillStyle = "#d9c79a"; g.fillRect(-R * 0.12, -R * 0.12, R * 0.24, R * 0.22); g.fillStyle = "#5b4025"; g.beginPath(); g.arc(0, R * 0.28, R * 0.17, 0, 7); g.fill(); g.fillStyle = "#86b4c2"; g.beginPath(); g.arc(0, R * 0.28, R * 0.12, 0, 7); g.fill();
    },
    banc(g, o) { // vu du dessus : dossier en haut, assise en bas ; en pierre, une dalle sans dossier
      const l = o.l, w = o.w, x = -l / 2, y = -w / 2; ombre(g, o, 9);
      if (o.aspect === "pierre") {
        const r = hasard(graine(o.id)); g.fillStyle = "#77736a"; g.fillRect(x, y, l, w); g.fillStyle = "#b9b4a7"; g.fillRect(x + 1.5, y + 1.5, l - 4, w - 4.5);
        for (let i = 0; i < (l * w) / 45; i++) { g.fillStyle = ["rgba(90,86,76,.28)", "rgba(255,255,250,.3)", "rgba(120,130,95,.25)"][i % 3]; g.beginPath(); g.arc(x + 4 + r() * (l - 9), y + 4 + r() * (w - 10), 0.6 + r() * 1.6, 0, 7); g.fill(); }
        g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 2, y + w - 5); g.lineTo(x + 2, y + 2); g.lineTo(x + l - 4, y + 2); g.stroke(); return;
      }
      const [fond, latte, clair] = { bois: ["#5d3f25", "#b07d4b", "#cb9a66"], metal: ["#1f2a2c", "#45575a", "#74888b"], autre: ["#8e8a80", "#dedace", "#f6f4ee"] }[o.aspect] || ["#5d3f25", "#b07d4b", "#cb9a66"];
      g.fillStyle = fond; g.fillRect(x + 3, y, l - 6, w);
      const n = Math.max(3, Math.round(w / 10)), p = w / n;
      for (let i = 0; i < n; i++) { g.fillStyle = latte; g.fillRect(x + 2, y + i * p + 0.8, l - 4, p - 2.2); g.fillStyle = clair; g.fillRect(x + 2, y + i * p + 0.8, l - 4, 1.2); }
      g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 2, y + p - 1, l - 4, 3.5); // ombre du dossier sur l'assise
      g.fillStyle = fond; for (const q of [x, x + l - 5]) g.fillRect(q, y, 5, w); g.fillStyle = clair; for (const q of [x + 1, x + l - 4]) g.fillRect(q, y + 1, 2, w - 2); // accoudoirs
    },
    autre(g, o) { ombre(g, o, 10); g.fillStyle = "#d9d3c4"; g.fillRect(-o.l / 2, -o.w / 2, o.l, o.w); g.strokeStyle = "#a59d89"; g.lineWidth = 4; g.strokeRect(-o.l / 2 + 2, -o.w / 2 + 2, o.l - 4, o.w - 4); },
  };
  const peindre = (g, o, quoi) => { g.save(); g.translate(o.x, o.y); g.rotate(rad(o));
    if (o.pts) { // coins libres : l'ombre, puis le dessin habituel découpé à la forme
      const trace = () => { g.beginPath(); o.pts.forEach((p) => g.lineTo(...p)); g.closePath(); }, h = { maison: 24, cabanon: 16, serre: 10 }[quoi];
      if (h) { g.save(); const a = -rad(o); g.translate((h * Math.cos(a) - h * Math.sin(a)) * 0.7, (h * Math.sin(a) + h * Math.cos(a)) * 0.7); trace(); g.fillStyle = "rgba(20,30,10,.35)"; g.fill(); g.restore(); }
      g.save(); trace(); g.clip(); PEINDRE[quoi](g, o); g.restore(); trace(); g.strokeStyle = { maison: "rgba(90,35,20,.8)", cabanon: "rgba(70,45,25,.8)", serre: "rgba(50,80,85,.8)" }[quoi] || "rgba(90,85,70,.55)"; g.lineWidth = quoi === "vitres" ? 6 : 4; g.stroke();
    } else PEINDRE[quoi](g, o);
    g.restore(); };

  /* ---------- Vue ---------- */
  const grand = matchMedia("(min-width: 821px), (max-height: 500px) and (orientation: landscape)"); // panneau à gauche sur grand écran ou téléphone couché, en bas sinon
  const visible = () => (papierV ? { haut: 0, bas: 6, gauche: 0 } : document.body.classList.contains("dicte") ? { haut: $("#ditGain").hidden ? 14 : 44, bas: 14, gauche: 0 } : epure() ? { haut: LH < 500 && LW > LH ? 8 : $("#epFin").offsetTop + $("#epFin").offsetHeight + 6, bas: LH - panneau.offsetTop + 8, gauche: 0 } : grand.matches ? { haut: 12, bas: 12, gauche: panneau.offsetLeft + panneau.offsetWidth + 10 } : { haut: 52, bas: panneau.offsetHeight + 8, gauche: 0 }); // zone non couverte
  const ecran = (x, y) => { const X = (x - vue.x) * vue.k, Y = (y - vue.y) * vue.k, c = Math.cos(ang), s = Math.sin(ang); return [X * c - Y * s + LW / 2, X * s + Y * c + LH / 2]; };
  const versSol = (dx, dy) => { const c = Math.cos(ang), s = Math.sin(ang); return [(dx * c + dy * s) / vue.k, (dy * c - dx * s) / vue.k]; }; // un déplacement à l'écran, en cm sur le terrain
  const monde = (px, py) => { const [x, y] = versSol(px - LW / 2, py - LH / 2); return [x + vue.x, y + vue.y]; };
  const decaler = (dx, dy) => { const [x, y] = versSol(dx, dy); vue.x += x; vue.y += y; };
  const cadreE = (o) => { const P = coins(o).map((p) => ecran(...p)), X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return { x1: Math.min(...X), x2: Math.max(...X), y1: Math.min(...Y), y2: Math.max(...Y) }; };
  // Ce que la vue doit pouvoir montrer : le terrain, et la photo tant qu'on trace dessus. (x, y) : son coin en haut à gauche.
  const zone = () => { const t = S().terrain; if (coinsP.zone()) return cadreForme(coinsP.zone()); if (!coinsP.enPhoto() || !S().calque) return { x: 0, y: 0, l: t.l, w: t.w }; const c = cadreForme([...coinsP.coinsPhoto(), ...(coinsP.cale() ? [[0, 0], [t.l, t.w]] : [])]); return c; };
  const zoomTout = () => { const t = zone(), v = visible(), c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang)); return (Math.min((LW - v.gauche - 16) / (t.l * c + t.w * s), (LH - v.haut - v.bas) / (t.l * s + t.w * c))) * (coinsP.actif() ? 0.84 : 1); };
  /* Quand le panneau ou la dictée ne laisse qu'une bande, faire tenir tout le terrain dedans le rendrait minuscule :
     on garde l'échelle du plan entier à l'écran, et on montre le milieu. Le bouton ⤢ (tout) montre vraiment tout. */
  const zoomPlein = () => { const t = zone(), c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang)), v = visible(), H = Math.max(LH, innerHeight * 0.7); return Math.min((LW - v.gauche - 16) / (t.l * c + t.w * s), (H - 70) / (t.l * s + t.w * c)); };
  function toutVoir(tout) { const t = zone(), v = visible(); vue = { k: tout ? zoomTout() : Math.max(zoomTout(), zoomPlein() * 0.9), x: t.x + t.l / 2, y: t.y + t.w / 2 }; decaler(-v.gauche / 2, -(v.haut - v.bas) / 2); dessinerBientot(); }
  function zoomer(f, px = LW / 2, py = LH / 2) {
    const [x, y] = monde(px, py), k = Math.max(zoomTout() * 0.7, Math.min(3, vue.k * f));
    vue.k = k; ancrer(x, y, px, py);
  }
  const ancrer = (x, y, px, py) => { const [dx, dy] = versSol(px - LW / 2, py - LH / 2); vue.x = x - dx; vue.y = y - dy; borner(); dessinerBientot(); };
  // Tourne le plan autour d'un point de l'écran : seule la vue change, pas les mesures ni les places.
  function pivoter(da, px, py) { const [x, y] = monde(px, py); ang = ((ang + da + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; ancrer(x, y, px, py); boussole(); }
  /* Comment montrer une planche ouverte pour que sa gauche soit celle du plan : elle a pu être tournée, et le terrain aussi.
     envers : la grille se montre à l'envers ; quart : la planche est debout sur le plan, sa gauche est alors le haut du plan. */
  function sensVu(p, a = ((S().sens || 0) * Math.PI) / 180) {
    if (!S().terrain) return { envers: false, quart: false };
    const s = Math.sin(rad(p) + a), c = Math.cos(rad(p) + a), quart = Math.abs(s) > Math.abs(c) + 0.01;
    return { quart, envers: (quart ? s : c) < 0 };
  }
  function dessinDroit(p) { // l'image d'une planche seule, dans le même sens que sur le plan imprimé
    const e = sensVu(p, 0).envers, i = imagePlanche({ ...p, id: "v", rot: e ? 180 : 0 }); if (!e) return i;
    const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.translate(c.width, c.height); g.rotate(Math.PI); g.drawImage(i, 0, 0); return c;
  }
  function finPivot() { // presque droit : on le met droit ; puis on garde le sens choisi
    const q = Math.PI / 2, d = Math.round(ang / q) * q; if (Math.abs(ang - d) < 0.14) { const v = visible(); pivoter(d - ang, (LW + v.gauche) / 2, (v.haut + LH - v.bas) / 2); if (Math.abs(ang) < 1e-6) ang = 0; }
    const g = Math.round((ang * 180) / Math.PI); if (g) S().sens = g; else delete S().sens; angI = ang; app.sauver(); boussole(); dessinerBientot();
  }
  function boussole() { const b = $("#planDroit"); b.hidden = Math.abs(ang) < 0.01;
    const n = $("#planNord"), su = nordSu(); n.classList.toggle("inconnu", !su); n.style.setProperty("--a", (su ? S().nord + (ang * 180) / Math.PI : 0) + "deg"); n.setAttribute("aria-label", su ? "Changer la direction du nord" : "Indiquer où est le nord"); }
  /* Le nord. S.nord : direction du nord sur le plan droit, en degrés (0 = haut, 90 = droite). */
  const nordSu = () => Number.isFinite(S().nord), CARDINAUX = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
  function petiteBoussole() { // sur le dossier imprimé ; à l'écran, c'est le bouton #planNord
    if (!nordSu()) return; const a = (S().nord * Math.PI) / 180 + ang, R = 13, x = LW - 27, y = 27;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(0, 0, R + 5, 0, 7); ctx.fill(); ctx.rotate(a);
    for (const [c, q] of [["#d9472b", -1], ["#9aa79a", 1]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, q * R); ctx.lineTo(4, 0); ctx.lineTo(-4, 0); ctx.fill(); }
    ctx.translate(0, -R + 1); ctx.rotate(-a); ctx.font = '700 9px "Outfit", system-ui, sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.strokeText("N", 0, 0); ctx.fillStyle = "#b3341c"; ctx.fillText("N", 0, 0); ctx.restore();
  }
  let nordE = 0; // pendant le réglage : le nord tel qu'on le voit à l'écran, en degrés
  function reglerNord(v) { nordE = ((Math.round(v) % 360) + 360) % 360; $("#nordAig").style.setProperty("--a", nordE + "deg"); const h = CARDINAUX[Math.round(((360 - nordE) % 360) / 45) % 8]; $("#nordTxt").innerHTML = `<span>Le haut de votre plan regarde vers <span class="insec">${/^[eo]/.test(h) ? "l'" : "le "}${h}.</span></span>`; const r = $("#nordRose"); r.setAttribute("aria-valuenow", nordE); r.setAttribute("aria-valuetext", $("#nordTxt").textContent); }
  function ouvrirNord() {
    const t = S().terrain; if (!t) return; app.ouvrirDlg("#nordDlg");
    const c = $("#nordPlan"), n = 360, g = c.getContext("2d"), i = image(n, n), e = (n * 0.98) / Math.hypot(i.width, i.height); c.width = c.height = n; g.translate(n / 2, n / 2); g.rotate(ang); g.scale(e, e); g.drawImage(i, -i.width / 2, -i.height / 2);
    $("#nordOter").hidden = !nordSu(); reglerNord((nordSu() ? S().nord : 0) + (ang * 180) / Math.PI);
  }
  { const r = $("#nordRose"); let tient = false;
    const viser = (ev) => { const b = r.getBoundingClientRect(), x = ev.clientX - b.left - b.width / 2, y = ev.clientY - b.top - b.height / 2; if (Math.hypot(x, y) > 12) reglerNord(Math.round((Math.atan2(x, -y) * 180) / Math.PI / 5) * 5); };
    r.addEventListener("pointerdown", (ev) => { if (ev.button > 0) return; ev.preventDefault(); tient = true; r.setPointerCapture?.(ev.pointerId); viser(ev); });
    r.addEventListener("pointermove", (ev) => { if (tient) viser(ev); }); for (const x of ["pointerup", "pointercancel"]) r.addEventListener(x, () => { tient = false; });
    r.addEventListener("keydown", (ev) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[ev.key]; if (d) { ev.preventDefault(); reglerNord(nordE + d); } }); }
  $("#planNord").onclick = ouvrirNord; $("#terNord").onclick = () => { $("#terrainDlg").close(); ouvrirNord(); };
  $("#nordOk").onclick = () => { app.memo(); S().nord = ((Math.round(nordE - (ang * 180) / Math.PI) % 360) + 360) % 360; $("#nordDlg").close(); app.finMemo(); app.rendre(); };
  $("#nordOter").onclick = () => { app.memo(); delete S().nord; $("#nordDlg").close(); app.rendre(); };
  function tournerVue(a) { const v = visible(); pivoter(a, (LW + v.gauche) / 2, (v.haut + LH - v.bas) / 2); finPivot(); toutVoir(); }
  // Tout point du terrain peut venir au milieu de la partie visible, même quand le panneau cache le bas.
  const borner = () => {
    const t = zone(), v = visible(), [dx, dy] = versSol(v.gauche / 2, (v.haut - v.bas) / 2);
    vue.x = Math.max(t.x + Math.min(0, -dx), Math.min(t.x + Math.max(t.l, t.l - dx), vue.x)); vue.y = Math.max(t.y + Math.min(0, -dy), Math.min(t.y + Math.max(t.w, t.w - dy), vue.y));
  };
  /* Pendant la dictée : la vue glisse tout près de ce qui vient de changer (des cases, une planche, un élément) et un halo le désigne.
     Z : [{ id, cases }], cases : null pour tout l'élément. Rien : tout le terrain. */
  const coinsZone = (o, cases) => { if (!cases?.length || !o.cols) return coins(o); const R = cases.map((c) => c[0]), C = cases.map((c) => c[1]), X = -long(o) / 2, Y = -larg(o) / 2, x1 = X + Math.min(...C) * 25, x2 = X + (Math.max(...C) + 1) * 25, y1 = Y + Math.min(...R) * 25, y2 = Y + (Math.max(...R) + 1) * 25; return [[x1, y1], [x2, y1], [x2, y2], [x1, y2]].map((p) => versMonde(o, ...p)); };
  let halo = null, vol = 0;
  function viser(Z, vite) {
    cancelAnimationFrame(vol); if (coinsP.actif()) coinsP.fermer(); if (!S().terrain || !mesurer()) return; const de = vue; let L = (Z || []).map((z) => ({ ...z, o: trouver(z.id) })).filter((z) => z.o); const dicte = document.body.classList.contains("dicte"); toutVoir(); let vers = vue; const rien = !L.length; if (rien && dicte) L = S().planches.filter((o) => Number.isFinite(o.x)).map((o) => ({ id: o.id, cases: null, o })); // rien de précis : les planches, d'assez près pour les lire
    if (L.length) {
      const v = visible(), c = Math.cos(ang), s = Math.sin(ang), air = L.some((z) => z.cases) ? 44 : 110 /* un élément entier : un peu de ce qu'il y a autour */, cadrer = (l) => { const P = l.flatMap((z) => coinsZone(z.o, z.cases)).map(([x, y]) => [x * c - y * s, x * s + y * c]), X = P.map((q) => q[0]), Y = P.map((q) => q[1]), x1 = Math.min(...X), x2 = Math.max(...X), y1 = Math.min(...Y), y2 = Math.max(...Y), a = (x1 + x2) / 2, b = (y1 + y2) / 2; return { k: Math.min(2.4, (LW - 24) / (x2 - x1 + air), (LH - v.haut - v.bas - 4) / (y2 - y1 + air * 0.7)), x: a * c + b * s, y: b * c - a * s }; };
      let q = cadrer(L); if (rien) for (const n of [6, 3, 1]) if (q.k < 0.28 && L.length > n) q = cadrer(L = L.slice(-n));
      if (L.length > 1 && q.k < 0.35) { const d = cadrer(L.slice(-1)); if (d.k > q.k * 1.3) { q = d; L = L.slice(-1); } } // plusieurs endroits trop loin les uns des autres : le dernier
      if (!dicte) q.k = Math.min(q.k, Math.max(0.5, q.k * 0.7)); vue = { ...q, k: Math.max(vue.k, q.k) }; decaler(0, -(v.haut - v.bas) / 2); vers = vue; }
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now(), d = vite || calme || !de ? 0 : 550; if (!vite) halo = L.length && !rien ? { L: L.map((z) => ({ id: z.id, cases: z.cases })), t: t0, calme } : null;
    let fini = false, der = ""; const ou = () => [vue.k, vue.x, vue.y].join(); if (de && d) vue = { ...de }; if (!vue) return; der = ou();
    const pas = (t) => { if (!vue) { halo = null; return; } /* le plan a changé de taille ou s'est fermé */ if (ou() !== der) fini = true; /* un doigt ou un aperçu a bougé la vue : on la lui laisse */ const a = d ? Math.min(1, Math.max(0, (t - t0) / d)) : 1, e = 1 - (1 - a) ** 3; if (!fini) vue = a < 1 ? { k: de.k * (vers.k / de.k) ** e, x: de.x + (vers.x - de.x) * e, y: de.y + (vers.y - de.y) * e } : { ...vers }; if (a >= 1) fini = true; der = ou(); dessiner(); if (a < 1 || (halo && t - halo.t < 1900)) vol = requestAnimationFrame(pas); else if (halo) { halo = null; dessiner(); } };
    pas(t0);
  }
  function dessinerHalo() {
    const a = halo && (performance.now() - halo.t) / 1800; if (!halo || a >= 1) return; for (const z of halo.L) { const o = trouver(z.id); if (!o) continue; const P = coinsZone(o, z.cases).map((p) => ecran(...p)), e = halo.calme ? 6 : 5 + 5 * Math.abs(Math.sin(a * 7));
    ctx.save(); ctx.globalAlpha = Math.min(1, 2 - 2 * a); ctx.strokeStyle = "#ffd84d"; ctx.lineWidth = e; ctx.lineJoin = "round"; ctx.beginPath(); if (T(o).rond && !z.cases) ctx.arc(...ecran(o.x, o.y), (long(o) / 2) * vue.k + 4, 0, 7); else { P.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); } ctx.stroke(); ctx.restore(); }
  }
  // Si l'élément choisi passe sous le panneau, on le ramène à l'écran.
  const NEUTRES = new Set(["fruitier", "feuillu", "sapin", "arbuste"]);
  const espece = (o) => (ESPECES[o.aspect] && !NEUTRES.has(o.aspect) ? ASPECTS_JARDIN[o.aspect].replace(/ \(.*/, "") : "");
  // Pour régler les coins d'un petit élément : on s'approche, sinon ses ronds se touchent et on ne peut pas en prendre un.
  function approcher(o) {
    if (!vue || !mesurer()) return; const c = cadreE(o), v = visible(), w = c.x2 - c.x1, h = c.y2 - c.y1, L = LW - v.gauche, H = LH - v.haut - v.bas; if (Math.min(long(o), larg(o)) * vue.k >= 110) return montrer(o);
    const f = Math.min((L - 150) / w, (H - 90) / h, 170 / (Math.min(long(o), larg(o)) * vue.k), 4 / vue.k); if (f <= 1) return montrer(o);
    vue = { k: vue.k * f, x: o.x, y: o.y }; decaler(-v.gauche / 2, -(v.haut - v.bas) / 2); dessinerBientot();
  }
  function montrer(o) {
    if (!vue) return; // carte jamais affichée : elle s'ouvrira sur tout le terrain
    const { x1, x2, y1, y2 } = cadreE(o), v = visible(), h = LH - v.bas; let sx = 0, sy = 0;
    if (x2 < v.gauche + 40 || x1 > LW - 40) sx = (x1 + x2) / 2 - (LW + v.gauche) / 2;
    if (y2 > h || y1 < v.haut) { if (y2 - y1 < h - v.haut) sy = y2 > h ? y2 - h + 10 : y1 - v.haut - 26; else sy = (y1 + y2) / 2 - (v.haut + h) / 2; }
    decaler(sx, sy);
  }
  function mesurer() {
    if (!boite.offsetParent && getComputedStyle(boite).position !== "fixed") return false;
    const r = boite.getBoundingClientRect(); if (!r.width || !r.height) return false;
    dpr = Math.min(3, devicePixelRatio || 1);
    if (r.width !== LW || r.height !== LH || toile.width !== Math.round(r.width * dpr)) { LW = r.width; LH = r.height; toile.width = Math.round(LW * dpr); toile.height = Math.round(LH * dpr); return "change"; }
    return true;
  }
  const mt = (cm) => (cm >= 100 ? (cm / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " m" : Math.round(cm) + " cm");
  const mesures = (o) => (T(o).rond ? "Ø " + mt(long(o)) : `${(long(o) / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} × ${(larg(o) / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} m`);
  function pastille(txt, x, y, fond = "#fff", encre = "#1f4d2b") {
    ctx.font = '600 12px "Outfit", system-ui, sans-serif'; const w = ctx.measureText(txt).width + 14;
    x = Math.max(w / 2 + 3, Math.min(LW - w / 2 - 3, x));
    ctx.fillStyle = "rgba(20,35,15,.25)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 9, w, 21, 10); ctx.fill();
    ctx.fillStyle = fond; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10.5, w, 21, 10.5); ctx.fill();
    ctx.fillStyle = encre; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y + 0.5);
  }
  function trait(a, b, coul, ep = 2) { ctx.strokeStyle = coul; ctx.lineWidth = ep; ctx.beginPath(); ctx.moveTo(...ecran(...a)); ctx.lineTo(...ecran(...b)); ctx.stroke(); }
  // Distances de l'élément choisi vers ses voisins (ou le bord du terrain), dans les quatre directions.
  function cotes(o) {
    const t = S().terrain, c = cadre(o), A = tous().filter((x) => x !== o && type(x) !== "arbre").map(cadre), out = [];
    const dirs = [["x1", "x2", "y1", "y2", -1], ["x2", "x1", "y1", "y2", 1], ["y1", "y2", "x1", "x2", -1], ["y2", "y1", "x1", "x2", 1]];
    dirs.forEach(([ici, face, b1, b2, s], i) => {
      let m = s < 0 ? c[ici] : (i < 2 ? t.l : t.w) - c[ici], u = [c[b1], c[b2]];
      if (t.pts) { const q = (u[0] + u[1]) / 2, z = i < 2 ? 0 : 1; m = Infinity; for (const [a, b] of cotesForme(t.pts)) { const p = a[1 - z], r = b[1 - z]; if (p > q === r > q) continue; const d = (a[z] + ((q - p) / (r - p)) * (b[z] - a[z]) - c[ici]) * s; if (d > -1 && d < m) m = d; } if (m === Infinity) m = 0; } // jusqu'au vrai bord du terrain
      for (const a of A) {
        const p1 = Math.max(a[b1], c[b1]), p2 = Math.min(a[b2], c[b2]); if (p2 - p1 < 5) continue;
        for (const bord of [face, ici]) { const d = (a[bord] - c[ici]) * s; if (d > 1 && d < m && (bord === face || (a[b1] <= c[b1] && a[b2] >= c[b2] && (a[face] - c[ici]) * s < 0))) { m = d; u = [p1, p2]; } }
      }
      if (m > 1 && m * vue.k > 16) { const q = (u[0] + u[1]) / 2, f = c[ici] + s * m; out.push([m, i < 2 ? [c[ici], q] : [q, c[ici]], i < 2 ? [f, q] : [q, f]]); }
    });
    return out;
  }
  const echelleCachee = () => {}; // tant que la photo n'est pas à l'échelle, celle du plan ne veut rien dire
  function dessinerBientot() { if (!prevu) prevu = requestAnimationFrame(() => { prevu = 0; dessiner(); }); }
  function dessiner() {
    if (saison && enDictee()) { saison = null; panneau.dataset.cle = ""; rendrePanneau(); }
    const t = S().terrain; if (!t) return;
    const m = mesurer(); if (!m) return;
    if (!vue) { const o = choisi && trouver(choisi); if (o && Number.isFinite(o.x)) return viser([{ id: o.id, cases: null }], true); toutVoir(); } // un élément choisi se montre de près
    composer(t); majGlisse();
  }
  // « Photo » seule : le dessin est caché, sauf pendant qu'on règle, pose ou dicte quelque chose.
  const enDictee = () => document.body.classList.contains("dicte");
  const photoSeule = () => coinsP.montree() && coinsP.vues() === "photo" && !saison && !choisi && !attente && !metre && !coinsP.actif() && !coinsP.enPhoto() && !document.body.classList.contains("dicte");
  /* « Avant / après » : à gauche de la poignée la vraie photo, à droite le dessin en pleines couleurs, au même endroit (comme sur le site).
     bord : place de la poignée, en part de la largeur du plan. Comme pour « Photo », on revient aux deux superposées dès qu'on règle, pose ou dicte. */
  let bord = null, balaye = 0;
  const glisse = () => coinsP.montree() && coinsP.vues() === "glisse" && !choisi && !attente && !metre && !lot && !coinsP.actif() && !coinsP.enPhoto() && !enDictee();
  function bornes() { const v = visible(), t = zone(), X = [[t.x, t.y], [t.x + t.l, t.y], [t.x + t.l, t.y + t.w], [t.x, t.y + t.w]].map((p) => ecran(...p)[0]), a = v.gauche || 0; return { a, b: LW, x1: Math.max(a, Math.min(...X)), x2: Math.min(LW, Math.max(...X)), y: (v.haut + LH - v.bas) / 2 }; }
  const bordX = () => { const q = bornes(); if (bord === null) bord = (q.x1 + (q.x2 - q.x1) * 0.42) / LW; return Math.max(q.a, Math.min(q.b, bord * LW)); };
  function majGlisse() {
    const h = $("#planGlisse"), oui = glisse(); if (h.hidden === oui) h.hidden = !oui; if (!oui) return;
    const q = bornes(), x = bordX(), n = Math.round(((x - q.a) / (q.b - q.a)) * 100), b = h.firstElementChild; h.style.left = x + "px"; b.style.top = q.y + "px"; b.style.marginLeft = Math.max(q.a + 30, Math.min(q.b - 30, x)) - x + "px"; // au bord, le rond reste attrapable
    b.setAttribute("aria-valuenow", n); b.setAttribute("aria-valuetext", n < 2 ? "Dessin" : n > 98 ? "Photo" : `Photo sur ${n} % de la largeur`);
  }
  // En arrivant : la photo entière, puis le dessin se dévoile.
  function balayer() { cancelAnimationFrame(balaye); bord = null; if (!glisse() || !vue) return; const q = bornes(), fin = bordX() / LW, de = q.x2 / LW; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return dessinerBientot(); const t0 = performance.now(), pas = (t) => { const a = Math.min(1, Math.max(0, (t - t0) / 1100)); bord = de + (fin - de) * (1 - (1 - a) ** 3); dessiner(); if (a < 1) balaye = requestAnimationFrame(pas); }; bord = de; balaye = requestAnimationFrame(pas); }
  {
    const h = $("#planGlisse"), b = h.firstElementChild; let ecart = null;
    const mener = (x) => { cancelAnimationFrame(balaye); const q = bornes(); bord = Math.max(q.a, Math.min(q.b, x)) / LW; dessinerBientot(); };
    b.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); ecart = pos(e)[0] - bordX(); b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => { if (ecart !== null && !double) mener(pos(e)[0] - ecart); });
    for (const f of ["pointerup", "pointercancel"]) b.addEventListener(f, () => { ecart = null; });
    b.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -99, End: 99 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); mener(bordX() + d * LW * 0.04); });
  }
  function composer(t, papier) {
    const k = vue.k * dpr, avantApres = !papier && glisse();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#cfdabd"; ctx.fillRect(0, 0, toileW.width, toileW.height);
    const co = k * Math.cos(ang), si = k * Math.sin(ang); ctx.setTransform(co, si, -si, co, (LW / 2) * dpr - vue.x * co + vue.y * si, (LH / 2) * dpr - vue.x * si - vue.y * co);
    const F = (!papier && coinsP.contour()) || t.pts, calque = papier ? photoV : coinsP.montree() && !avantApres, contour = () => { ctx.beginPath(); if (F) { F.forEach((p) => ctx.lineTo(...p)); ctx.closePath(); } else ctx.rect(0, 0, t.l, t.w); };
    const sol = ctx.getTransform(); if (avantApres) coinsP.dessinerPhoto(ctx);
    ctx.save(); contour(); ctx.fillStyle = M.herbe(); if (!calque) ctx.fill(); ctx.restore(); if (calque) coinsP.dessinerPhoto(ctx, papier);
    if (!papier && photoSeule()) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return echelle(); }
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = (t.pts ? 3 : 2) / vue.k; contour(); if (papier || !coinsP.regle()) ctx.stroke(); if (!papier && coinsP.regle()) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); coinsP.dessiner(ctx); return echelleCachee(); }
    const liste = tous(), etapes = liste.flatMap((o) => (type(o) === "serre" ? [[rangBas(o), o, "serre"], [rangHaut(o), o, "vitres"]] : [[rangBas(o), o, type(o)]])).sort((a, b) => a[0] - b[0]);
    const sel = choisi && trouver(choisi);
    // Arbre, arbuste ou petit fruit : transparent s'il passe au-dessus d'un autre élément, en pleine couleur sinon.
    const caches = etapes.map(([, o, q], i) => FEUILLES.has(q) && etapes.some(([, x, z], j) => j < i && z !== q && z !== "revetement" && z !== "vitres" && Number.isFinite(x.x) && survole(o, x)));
    const cE = new Map(), cadreV = (o) => cE.get(o) || (cE.set(o, cadreE(o)), cE.get(o)), dehors = (o) => { const c = cadreV(o); return c.x2 < -40 || c.y2 < -40 || c.x1 > LW + 40 || c.y1 > LH + 40; };
    for (const [i, [, o, q]] of etapes.entries()) { if (o.cols && dehors(o)) continue; if (caches[i] && o !== attente && !coinsP.enPhoto()) ctx.globalAlpha = 0.42; else if (o === attente) ctx.globalAlpha = 0.62; else if (calque) ctx.globalAlpha = coinsP.cale() ? 0.6 : coinsP.enPhoto() ? 0.35 : o === sel || o === coinsP.elt() ? 0.55 : 0.8; else if (q === "arbre" && sel && sel !== o && survole(o, sel)) ctx.globalAlpha = 0.5; peindre(ctx, o, q); ctx.globalAlpha = 1; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Noms, quand il y a la place
    ctx.font = '600 11.5px "Outfit", system-ui, sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    for (const o of liste) {
      if (o === sel || !(o.nom || espece(o) || o.litres || o.type === "autre") || (o.cols && dehors(o))) continue;
      const n = o.nom || espece(o) || (o.litres ? o.litres.toLocaleString("fr-FR") + " L" : T(o).nom), c = cadreV(o), lt = ctx.measureText(n).width + 4;
      if (c.x2 - c.x1 < lt && !(ang && o.cols && c.y2 - c.y1 > lt)) continue;
      const droit = Math.abs(Math.sin(2 * ang)) < 0.01, debout = c.x2 - c.x1 < lt, pl = !!o.cols && droit && !debout, x = (c.x1 + c.x2) / 2, yy = pl ? c.y2 + 9 : (c.y1 + c.y2) / 2;
      if (pl && liste.some((q) => { if (q === o || !q.cols) return false; const b = cadreV(q); return b.x1 < c.x2 && b.x2 > c.x1 && b.y1 >= c.y2 - 1 && b.y1 - c.y2 < 15; })) continue; // pas la place
      ctx.strokeStyle = "rgba(30,50,20,.75)"; ctx.lineWidth = 3; ctx.save(); ctx.translate(x, yy); if (debout) ctx.rotate(-Math.PI / 2); ctx.strokeText(n, 0, 0); ctx.fillStyle = "#fff"; ctx.fillText(n, 0, 0); ctx.restore(); // planche debout : son nom aussi
    }
    for (const o of liste) if (o.note && o !== sel) { // petit papier jaune sur les éléments annotés
      const c = ang ? cadreE(o) : null, [x, y] = c ? [(c.x1 + c.x2) / 2 + 6, (c.y1 + c.y2) / 2 - 6] : ecran(cadre(o).x2, cadre(o).y1); ctx.fillStyle = "rgba(30,40,15,.35)"; ctx.fillRect(x - 11, y - 1, 13, 13); ctx.fillStyle = "#ffd84d"; ctx.fillRect(x - 12, y - 3, 13, 13); ctx.strokeStyle = "#7a5c00"; ctx.lineWidth = 1.2; ctx.beginPath(); for (const q of [1, 4, 7]) { ctx.moveTo(x - 9.5, y + q - 0.5); ctx.lineTo(x - (q === 7 ? 5 : 2), y + q - 0.5); } ctx.stroke();
    }
    if (avantApres) { // par-dessus le dessin, la photo jusqu'à la poignée ; le contour du terrain passe d'un côté à l'autre
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, bordX(), LH); ctx.clip(); ctx.fillStyle = "#cfdabd"; ctx.fillRect(0, 0, LW, LH); ctx.setTransform(sol); coinsP.dessinerPhoto(ctx); ctx.restore();
      ctx.save(); ctx.setTransform(sol); ctx.strokeStyle = "#ffd84d"; ctx.lineWidth = 3 / vue.k; ctx.lineJoin = "round"; contour(); ctx.stroke(); ctx.restore();
    }
    for (const [a, b] of guides) trait(a, b, "#ffd84d", 1.5);
    if (!papier && coinsP.actif()) { coinsP.dessiner(ctx); return echelle(); }
    if (sel) {
      for (const [d, a, b] of cotes(sel)) { trait(a, b, "rgba(255,255,255,.95)", 2); if (d * vue.k > 34) { const [x, y] = ecran((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pastille(mt(d), x, y); } }
      const P = coins(sel).map((p) => ecran(...p));
      for (const [c, e] of [["rgba(20,40,20,.55)", 5], ["#fff", 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); if (T(sel).rond) ctx.arc(...ecran(sel.x, sel.y), ((T(sel).point ? taillePoint(sel) : long(sel)) / 2) * vue.k + (T(sel).point ? 4 : 0), 0, 7); else { (sel.pts ? sel.pts.map((p) => ecran(...versMonde(sel, ...p))) : P).forEach((p) => ctx.lineTo(...p)); ctx.closePath(); } if (sel === attente) ctx.setLineDash([9, 6]); ctx.stroke(); ctx.setLineDash([]); }
      if (!T(sel).point) { const [hx, hy] = poignee(sel); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1f4d2b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, 7); ctx.fill(); ctx.stroke(); }
      const yh = Math.min(...P.map((p) => p[1])), [xc, yc] = ecran(sel.x, sel.y); pastille(T(sel).point ? T(sel).nom : `${mesures(sel)} · ${m2(surface(sel))}`, xc, yh - 16 > 60 ? yh - 16 : yc, "#1f4d2b", "#fff");
    }
    if (papier) { petiteBoussole(); return echelle(); }
    if (lot) dessinerLot();
    dessinerHalo();
    for (const [, , d, a, b] of passages()) { trait(a, b, "#d9472b", 3); if (vue.k > 0.18) { const [x, y] = ecran((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pastille(mt(d), x, y, "#d9472b", "#fff"); } }
    dessinerMetre(); echelle();
  }
  // Tout le terrain sur une image, pour le dossier à imprimer. zone : seulement ce rectangle ; photo : avec la vue du ciel dessous, s'il y en a une.
  let photoV = false;
  function image(lMax, hMax, mois = null, { zone, photo } = {}) {
    const T0 = S().terrain, t = zone || T0, av = [ctx, LW, LH, dpr, vue, ang, angI, choisi, attente, guides, papierV], l0 = 640, h0 = (l0 * hMax) / lMax, k = Math.min((l0 - 12) / t.l, (h0 - 12) / t.w); let c;
    try { LW = t.l * k + 12; LH = t.w * k + 12; dpr = lMax / l0; papierV = true; moisVu = mois; [c, ctx] = feuille(LW * dpr, LH * dpr); toileW = c; vue = { k, x: (t.x || 0) + t.l / 2, y: (t.y || 0) + t.w / 2 }; ang = angI = 0; choisi = attente = null; guides = []; photoV = !!photo && coinsP.chargee(); composer(T0, true); const r = dpr; c.vers = (px, py) => [((px / c.width) * (t.l * k + 12) - 6) / k + (t.x || 0), ((py / c.height) * (t.w * k + 12) - 6) / k + (t.y || 0)]; c.de = (x, y) => [((x - (t.x || 0)) * k + 6) * r, ((y - (t.y || 0)) * k + 6) * r]; }
    finally { [ctx, LW, LH, dpr, vue, ang, angI, choisi, attente, guides, papierV] = av; toileW = toile; moisVu = null; photoV = false; }
    return c;
  }
  const photosPretes = (ids) => Promise.all([...new Set(ids)].filter((id) => id).map((id) => { photo(id); const i = images[id]; return i.complete ? 0 : new Promise((r) => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); setTimeout(r, 6000); }); }));
  // Essaie de poser ces planches sur le terrain ; renvoie celles qui tiennent. Le plan n'est pas changé.
  function placerTout(liste, seules) {
    const s = S(), av = s.planches, ok = []; try { s.planches = seules ? [] : [...av]; for (const p of liste) { s.planches.push(p); if (placer(p, true)) ok.push(p); else s.planches.pop(); } } finally { s.planches = av; } return ok;
  }
  const FEUILLES = new Set(["arbre", "arbuste", "petitfruit"]), vols = new Map();
  // Le feuillage passe-t-il vraiment au-dessus ? Formes exactes, même de biais ; un simple contact au bord ne compte pas. Gardé en mémoire : on redessine souvent.
  function survole(a, b) {
    if (Math.hypot(a.x - b.x, a.y - b.y) > (Math.hypot(long(a), larg(a)) + Math.hypot(long(b), larg(b))) / 2) return false;
    const cle = [a, b].map((o) => [type(o), o.x, o.y, long(o), larg(o), o.rot || 0, o.pts || ""].join()).join("|"); if (vols.size > 2000) vols.clear();
    if (!vols.has(cle)) vols.set(cle, chevauche(a.pts ? a : { ...a, l: a.l * 0.92, w: a.w * 0.92 }, b)); return vols.get(cle);
  }
  // La poignée s'écarte des petits éléments : au milieu, le doigt doit déplacer, pas agrandir.
  function poignee(o) {
    const [hx, hy] = coinPoignee(o), [cx, cy] = ecran(o.x, o.y), d = Math.hypot(hx - cx, hy - cy) || 1, m = Math.max(1, 38 / d);
    return [cx + (hx - cx) * m, cy + (hy - cy) * m];
  }
  const coinPoignee = (o) => (T(o).rond ? ecran(o.x, o.y).map((v) => v + long(o) * 0.354 * vue.k) : ecran(...versMonde(o, long(o) / 2, larg(o) / 2)));
  function echelle() {
    const pas = [50, 100, 200, 500, 1000, 2000, 5000].find((p) => p * vue.k >= 36) || 5000, w = pas * vue.k, v = visible(), y = LH - v.bas - 6, x = v.gauche + 12;
    for (const [c, e] of [["rgba(25,45,20,.7)", 5], ["#fff", 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y - 6); ctx.stroke(); }
    ctx.font = '600 12px "Outfit", system-ui, sans-serif'; ctx.textAlign = "center"; ctx.strokeStyle = "rgba(25,45,20,.7)"; ctx.lineWidth = 3; ctx.strokeText(mt(pas), x + w / 2, y - 10); ctx.fillStyle = "#fff"; ctx.fillText(mt(pas), x + w / 2, y - 10);
  }

  /* ---------- Mètre : 2 points pour une distance, 3 ou plus pour une surface ---------- */
  let metre = null; // [[x, y] en cm] pendant la mesure ; rien n'est gardé
  const m2 = (cm2) => (cm2 / 10000).toLocaleString("fr-FR", { maximumFractionDigits: cm2 < 1e6 ? 2 : 1 }) + " m²";
  const surface = (o) => (o.pts ? aireForme(o.pts) : T(o).rond ? (Math.PI * long(o) ** 2) / 4 : long(o) * larg(o));
  const airePoly = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const longueur = (P, ferme) => P.reduce((s, p, i) => { const q = P[i + 1] || (ferme && P[0]); return q ? s + Math.hypot(q[0] - p[0], q[1] - p[1]) : s; }, 0);
  function croise(P) { // deux côtés qui se coupent : la surface n'aurait pas de sens
    const c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), n = P.length;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const [a, b, d, e] = [P[i], P[i + 1], P[j], P[(j + 1) % n]]; if (c(a, b, d) * c(a, b, e) < 0 && c(d, e, a) * c(d, e, b) < 0) return true; }
    return false;
  }
  // Le point se colle au coin ou au bord le plus proche, pour mesurer juste avec un doigt.
  function coller(px, py) {
    const t = S().terrain, seuil = 14 / vue.k; let [x, y] = monde(px, py); x = Math.max(0, Math.min(t.l, x)); y = Math.max(0, Math.min(t.w, y));
    const F = [t.pts || [[0, 0], [t.l, 0], [t.l, t.w], [0, t.w]], ...tous().filter((o) => !T(o).rond).map(coins)]; let m = seuil, r = null;
    for (const f of F) for (const [a, b] of f) { const d = Math.hypot(a - x, b - y); if (d < m) { m = d; r = [a, b]; } }
    if (r) return r;
    for (const f of F) f.forEach((s, i) => { const q = f[(i + 1) % f.length], dx = q[0] - s[0], dy = q[1] - s[1], k = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1))), a = s[0] + k * dx, b = s[1] + k * dy, d = Math.hypot(a - x, b - y); if (d < m) { m = d; r = [a, b]; } });
    for (const o of tous()) if (T(o).rond && !T(o).point) { const dx = x - o.x, dy = y - o.y, n = Math.hypot(dx, dy) || 1, d = Math.abs(n - long(o) / 2); if (d < m) { m = d; r = [o.x + (dx / n) * (long(o) / 2), o.y + (dy / n) * (long(o) / 2)]; } }
    return r || [Math.round(x), Math.round(y)];
  }
  function sortirMetre(oui) { if (oui && choisi) choisir(null); metre = oui ? [] : null; $("#planMetre").setAttribute("aria-pressed", !!oui); rendrePanneau(); dessinerBientot(); }
  function dessinerMetre() {
    if (!metre?.length) return;
    const P = metre.map((p) => ecran(...p)), F = P.length > 2;
    if (F) { ctx.fillStyle = "rgba(255,216,77,.3)"; ctx.beginPath(); P.forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.fill(); }
    for (const [c, e] of [["rgba(40,35,0,.6)", 5], ["#ffd84d", 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); P.forEach((p) => ctx.lineTo(...p)); if (F) ctx.closePath(); ctx.stroke(); }
    for (const [x, y] of P) { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#7a5c00"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    metre.forEach((p, i) => { const j = i + 1 < metre.length ? i + 1 : F ? 0 : -1; if (j < 0) return; const q = metre[j], a = P[i], b = P[j]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 40) pastille(mt(Math.hypot(p[0] - q[0], p[1] - q[1])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, "#ffd84d", "#3d3000"); });
  }
  // Surfaces du jardin ; « libre » : ce qui n'est recouvert par rien (sous les arbres, c'est encore libre).
  function surfaces() {
    const t = S().terrain, O = tous(), s = (...q) => O.filter((o) => q.includes(type(o))).reduce((a, o) => a + surface(o), 0), plein = O.filter((o) => !["arbre", "robinet", "elec", "revetement", "treillis"].includes(type(o)));
    const pas = Math.max(10, Math.sqrt((t.l * t.w) / 12000)); let n = 0, libre = 0; for (let x = pas / 2; x < t.l; x += pas) for (let y = pas / 2; y < t.w; y += pas) { if (t.pts && !dansForme(t.pts, x, y, 0)) continue; n++; if (!plein.some((o) => contient(o, x, y))) libre++; }
    return [["Terrain", t.pts ? aireForme(t.pts) : t.l * t.w], ["Planches", s("planche")], ["Bacs", s("bac", "bacrect")], ["Serres", s("serre")], ["Maison, cabanon", s("maison", "cabanon")], ["Terrasse, allées", s("terrasse", "allee")], ["Revêtements", s("revetement")], ["Poulailler", s("poulailler")], ["Reste libre, environ", Math.round(((libre / (n || 1)) * (t.pts ? aireForme(t.pts) : t.l * t.w)) / 10000) * 10000]].filter(([, v]) => v > 0);
  }
  function panneauMetre() {
    const n = metre.length, x = n > 2 && croise(metre);
    return `<div class="ligne-nom"><b class="metre-titre">Mètre</b><button type="button" class="fermer" data-act="fermer" aria-label="Ranger le mètre">✕</button></div>
      ${n < 2 ? `<p class="mot">${n ? "Touchez un deuxième point." : "Touchez deux points du plan pour mesurer une distance, trois ou plus pour une surface."}</p>` : `<p class="metre-res">${n > 2 ? (x ? "<b>Les traits se croisent</b><small>Déplacez un point pour avoir la surface.</small>" : `<b>${m2(airePoly(metre))}</b><small>tour : ${mt(longueur(metre, true))}</small>`) : `<b>${mt(longueur(metre))}</b><small>Ajoutez un point pour une surface.</small>`}</p>`}
      ${n ? '<div class="actes"><button type="button" class="btn" data-act="moins">Retour</button><button type="button" class="btn" data-act="zero">Recommencer</button></div>' : ""}
      <details class="surfaces"${n || !grand.matches ? "" : " open"}><summary>Surfaces du jardin</summary><dl>${surfaces().map(([k, v]) => `<div><dt>${k}</dt><dd>${m2(v)}</dd></div>`).join("")}</dl></details>`;
  }

  /* ---------- Plusieurs éléments à la fois ---------- */
  let lot = null; // les éléments choisis ensemble (leurs id), ou rien
  const duLot = () => (lot ? tous().filter((o) => lot.has(o.id) && Number.isFinite(o.x)) : []);
  function avecContenu(L) { const A = new Set(L); for (const r of L) if (r.type === "serre") for (const q of tous()) if (q !== r && Number.isFinite(q.x) && contient(r, q.x, q.y) && long(q) * larg(q) < long(r) * larg(r)) A.add(q); return [...A]; } // une serre emmène ce qu'elle abrite
  function choisirLot(ids) { if (ids) choisir(null); lot = ids ? new Set(ids) : null; if (lot && metre) sortirMetre(false); $("#planLot").setAttribute("aria-pressed", !!lot); panneau.dataset.cle = ""; rendrePanneau(); dessinerBientot(); }
  const cadreLot = (L) => { const C = L.map(cadre); return { x1: Math.min(...C.map((c) => c.x1)), x2: Math.max(...C.map((c) => c.x2)), y1: Math.min(...C.map((c) => c.y1)), y2: Math.max(...C.map((c) => c.y2)) }; };
  const dansBornes = (d, a, b, T) => (b - a > T ? d : Math.max(-a, Math.min(T - b, d))); // le groupe garde sa forme : c'est lui, entier, qui s'arrête au bord
  function glisserLot(g) { const t = S().terrain, [u, v] = versSol(g.fx - g.px, g.fy - g.py), C = g.cadre, dx = Math.round(dansBornes(u + vue.x - g.vx, C.x1, C.x2, t.l) / 5) * 5, dy = Math.round(dansBornes(v + vue.y - g.vy, C.y1, C.y2, t.w) / 5) * 5; for (const [o, x, y] of g.L) { o.x = x + dx; o.y = y + dy; } }
  function finLot() { majSerres(); app.finMemo(); app.rendre(); }
  function tournerLot() { const L = avecContenu(duLot()); if (!L.length) return; app.memo(); const C = cadreLot(L), t = S().terrain, a = (C.x1 + C.x2) / 2, b = (C.y1 + C.y2) / 2; for (const o of L) { [o.x, o.y] = [a - (o.y - b), b + (o.x - a)]; if (!T(o).rond) o.rot = angleNet((o.rot || 0) + 90); } const N = cadreLot(L), dx = dansBornes(0, N.x1, N.x2, t.l), dy = dansBornes(0, N.y1, N.y2, t.w); for (const o of L) { o.x += dx; o.y += dy; } finLot(); }
  async function supprimerLot() {
    const L = duLot(), n = L.length; if (!n) return; if (!(await app.demander(`Supprimer ${n > 1 ? `ces ${n} éléments` : "cet élément"}${L.some((o) => o.cols && Object.keys(o.cases).length) ? ", avec les légumes" : ""} ?`))) return;
    const D = new Set(L.map((o) => o.id)); app.memo(); const s = S(); s.planches = s.planches.filter((x) => !D.has(x.id)); s.objets = (s.objets || []).filter((x) => !D.has(x.id)); majSerres(); app.finMemo(); choisirLot(null); app.rendre(); app.info(`${n} élément${n > 1 ? "s" : ""} supprimé${n > 1 ? "s" : ""}. « Annuler » pour revenir en arrière.`);
  }
  function panneauLot() { const n = duLot().length; return `<div class="ligne-nom"><strong class="nom">${n ? `${n} élément${n > 1 ? "s" : ""} choisi${n > 1 ? "s" : ""}` : "Choisir plusieurs éléments"}</strong><button type="button" class="fermer" data-lot="fin" aria-label="Fermer">✕</button></div><p class="mot">${n ? "Glissez l'un d'eux : tous suivent." : "Touchez-les un par un, ou entourez-les en glissant sur le plan."}</p><div class="actes lot"><button type="button" class="btn" data-lot="tout">Tout</button><button type="button" class="btn" data-lot="tourne"${n ? "" : " disabled"}>↻ 90°</button><button type="button" class="btn danger" data-lot="oter"${n ? "" : " disabled"}>Supprimer</button></div>`; }
  function clicLot(a) { if (a === "fin") return choisirLot(null); if (a === "tout") return choisirLot(duLot().length === tous().length ? [] : tous().map((o) => o.id)); if (a === "tourne") return tournerLot(); if (a === "oter") supprimerLot(); }
  function dessinerLot() {
    ctx.lineJoin = "round"; for (const o of duLot()) for (const [c, e] of [["rgba(20,40,20,.55)", 5], ["#ffd84d", 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = e; ctx.beginPath(); if (T(o).rond) ctx.arc(...ecran(o.x, o.y), ((T(o).point ? taillePoint(o) : long(o)) / 2) * vue.k + 2, 0, 7); else { (o.pts ? o.pts.map((p) => versMonde(o, ...p)) : coins(o)).forEach((p) => ctx.lineTo(...ecran(...p))); ctx.closePath(); } ctx.stroke(); }
    if (geste?.mode === "cadre" && geste.bouge) { const g = geste; ctx.fillStyle = "rgba(255,216,77,.2)"; ctx.fillRect(g.px, g.py, g.fx - g.px, g.fy - g.py); ctx.strokeStyle = "#ffd84d"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(g.px, g.py, g.fx - g.px, g.fy - g.py); ctx.setLineDash([]); }
  }
  $("#planLot").onclick = () => choisirLot(lot ? null : []);

  /* ---------- Gestes ---------- */
  const doigts = new Map(); let geste = null, pince = null;
  const pos = (e) => { const r = toile.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  // Le plus petit élément sous le doigt : une planche sous un arbre ou dans la serre reste accessible.
  function sous(px, py) {
    if (photoSeule()) return null; // rien à toucher : on regarde
    if (glisse() && px < bordX()) return null; // côté photo : rien à toucher non plus
    const [x, y] = monde(px, py), aire = (o) => long(o) * larg(o);
    for (const marge of [0, 12 / vue.k]) { const l = tous().filter((o) => contient(o, x, y, marge)).sort((a, b) => aire(a) - aire(b)); if (l[0]) return l.reduce((c, o) => ((o.ordre !== undefined || c.ordre !== undefined) && !loge(o, c) && !loge(c, o) && rangBas(o) > rangBas(c) ? o : c)); } // un ordre choisi : celui qu'on voit
    return null;
  }
  // À la souris : clic droit maintenu, puis glisser, tourne le plan librement ; ↻ maintenu le tourne en continu.
  const milieu = () => { const v = visible(); return [(LW + v.gauche) / 2, (v.haut + LH - v.bas) / 2]; };
  let volant = null, tours = null, finTours = -1e9, astuce = false;
  toile.addEventListener("contextmenu", (e) => e.preventDefault());
  function lacherVolant() { if (volant?.bouge) finPivot(); if (volant) toile.style.cursor = ""; volant = null; }
  function arreterTours() { if (!tours) return; clearTimeout(tours.minuteur); const { tourne } = tours; tours = null; if (tourne) { finTours = performance.now(); finPivot(); } }
  $("#planTourner").addEventListener("pointerdown", (e) => {
    if (e.button > 0 || !S().terrain) return; arreterTours(); const A = tours = { tourne: false };
    const pas = () => { if (tours !== A) return; const n = performance.now(); if (!A.tourne) { A.tourne = true; A.t = A.vu = n; } pivoter((((n - A.vu) / 1000) * Math.min(80, 20 + (n - A.t) * 0.025) * Math.PI) / 180, ...milieu()); A.vu = n; dessinerBientot(); A.minuteur = setTimeout(pas, 16); };
    A.minuteur = setTimeout(pas, 350);
  });
  for (const x of ["pointerup", "pointercancel", "blur"]) window.addEventListener(x, () => { arreterTours(); lacherVolant(); });
  toile.addEventListener("pointerdown", (e) => {
    if (e.button === 2 && S().terrain && !doigts.size) { e.preventDefault(); try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } volant = { x: e.clientX, bouge: false }; return; }
    if (!S().terrain || e.button > 0) return;
    e.preventDefault(); toile.focus({ preventScroll: true }); try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ }
    if (document.activeElement?.matches?.("input")) document.activeElement.blur();
    doigts.set(e.pointerId, pos(e)); if ((e.shiftKey || e.ctrlKey || e.metaKey) && !lot && !attente && !metre && !coinsP.actif() && doigts.size === 1) choisirLot(choisi ? [choisi] : []); // Maj + clic : un de plus
    commencer();
  });
  // La cabane des poules se prend à part dès qu'elle est assez grande à l'écran ; sinon le doigt déplace le parc entier.
  // « Placer la cabane » (cabaneP) : fiche réduite, vue de près ; on glisse la cabane, ou on touche l'endroit voulu.
  let cabaneP = null;
  function surCabane(o, x, y) { if (o.type !== "poulailler") return false; const c = cabanePoules(o), [a, b] = versLocal(o, x, y), m = cabaneP === o.id ? 14 / vue.k : 0; return (m || Math.min(c.l, c.w) * vue.k >= 26) && a > c.x - m && a < c.x + c.l + m && b > c.y - m && b < c.y + c.w + m; }
  function cabaneIci(o, px, py) { const [a, b] = versLocal(o, ...monde(px, py)), c = cabanePoules(o), f = (p, L) => (L ? Math.max(0, Math.min(1, p / L)) : 0); changer(o); o.cabane = cabanePoules(o, [f(a - c.l / 2 + o.l / 2 - 12, c.dx), f(b - c.w / 2 + o.w / 2 - 12, c.dy)]).place.map((q) => Math.round(q * 1000) / 1000); fini(o); }
  function bougerCabane(g, dx, dy) { const o = g.o, c = g.c0, [x, y] = versSol(dx, dy), a = -rad(o), u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a), f = (p, d, L) => (L ? Math.max(0, Math.min(1, p + d / L)) : 0); o.cabane = cabanePoules(o, [f(c.place[0], u, c.dx), f(c.place[1], v, c.dy)]).place.map((q) => Math.round(q * 1000) / 1000); }
  // Un doigt : choisir ou déplacer. Deux doigts : zoomer.
  const debutPince = (a, b) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return { a: Math.atan2(b[1] - a[1], b[0] - a[0]), tour: 0, d, d0: d, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; };
  /* La main tourne toujours un peu en zoomant : dès que les doigts s'écartent ou se rapprochent, c'est un zoom et le jardin ne tourne pas.
     Pour le tourner : pivoter les deux doigts en gardant leur écart. */
  function pincer(a, b) {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], an = Math.atan2(b[1] - a[1], b[0] - a[0]), da = ((an - pince.a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    let { tour, pivote, zoom, d0 } = pince; if (!pivote) { zoom ||= Math.abs(Math.log(d / d0)) > 0.14; tour += da; pivote = !zoom && Math.abs(tour) > 0.3; }
    decaler(pince.c[0] - c[0], pince.c[1] - c[1]); zoomer(d / pince.d, ...c); if (pince.pivote) pivoter(da, ...c); pince = { d, d0, c, a: an, tour, pivote, zoom };
  }
  // Après un zoom arrière, le jardin revient au milieu au lieu de rester dans un coin.
  function recentrer() {
    if (!vue || coinsP.actif() || doigts.size || double) return; const v = visible(), K = Math.max(zoomTout(), zoomPlein() * 0.9); if (vue.k > K * 1.06) return;
    const de = { ...vue }, t = zone(); vue = { k: vue.k > K * 0.94 ? K : vue.k, x: t.x + t.l / 2, y: t.y + t.w / 2 }; decaler(-v.gauche / 2, -(v.haut - v.bas) / 2); const vers = vue;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return dessinerBientot();
    vue = { ...de }; let der = vue; const t0 = performance.now(); cancelAnimationFrame(vol);
    const pas = (n) => { if (vue !== der || doigts.size || double) return; const a = Math.min(1, Math.max(0, (n - t0) / 220)), e = 1 - (1 - a) ** 3; der = vue = a < 1 ? { k: de.k + (vers.k - de.k) * e, x: de.x + (vers.x - de.x) * e, y: de.y + (vers.y - de.y) * e } : { ...vers }; dessiner(); if (a < 1) vol = requestAnimationFrame(pas); }; vol = requestAnimationFrame(pas);
  }
  // Un doigt sur le plan, l'autre sur la barre « Avant / après », un bouton ou le menu : on zoome quand même.
  let double = null;
  const deux = (e) => { const r = toile.getBoundingClientRect(); return [...e.touches].slice(0, 2).map((q) => [q.clientX - r.left, q.clientY - r.top]); };
  const suivreDeux = (e) => { if (!double) return; if (e.cancelable) e.preventDefault(); if (e.touches.length < 2 || !vue) return; pince = double; pincer(...deux(e)); double = pince; pince = null; };
  const finDeux = (e) => {
    if (!double) return; if (e.cancelable) e.preventDefault(); if (e.touches.length > 1) return; if (double.pivote) finPivot();
    double = null; boite.removeEventListener("touchmove", suivreDeux, true); setTimeout(recentrer, 0);
  };
  boite.addEventListener("touchstart", (e) => {
    if (double || e.touches.length !== 2 || !S().terrain || !vue) return; const L = [...e.touches].map((q) => q.target); if (L.every((q) => q === toile) || !L.every((q) => boite.contains(q))) return;
    e.preventDefault(); e.stopPropagation(); arreterTours(); annulerGeste(); doigts.clear(); pince = null; double = debutPince(...deux(e)); boite.addEventListener("touchmove", suivreDeux, { capture: true, passive: false });
  }, { capture: true, passive: false });
  for (const x of ["touchend", "touchcancel"]) boite.addEventListener(x, finDeux, { capture: true, passive: false });
  function commencer() {
    pince = null;
    if (doigts.size === 2) { annulerGeste(); const [a, b] = [...doigts.values()]; pince = debutPince(a, b); return; }
    if (doigts.size !== 1) return;
    if (coinsP.actif()) { const [px, py] = [...doigts.values()][0], h = coinsP.toucher(px, py); geste = { mode: h ? "coin" : "vue", h, px, py, bouge: false, vx: vue.x, vy: vue.y }; dessinerBientot(); return; }
    if (metre) { const [px, py] = [...doigts.values()][0]; let i = -1, m = 24; metre.forEach((p, j) => { const q = ecran(...p), d = Math.hypot(q[0] - px, q[1] - py); if (d < m) { m = d; i = j; } }); geste = { mode: i < 0 ? "vue" : "point", i, avant: metre[i], px, py, bouge: false, vx: vue.x, vy: vue.y }; return; }
    if (lot) { const [px, py] = [...doigts.values()][0], [x, y] = monde(px, py), sur = duLot().some((o) => contient(o, x, y, 8 / vue.k)), A = sur ? avecContenu(duLot()) : []; geste = { mode: sur ? "lot" : "cadre", px, py, fx: px, fy: py, bouge: false, vx: vue.x, vy: vue.y, L: A.map((o) => [o, o.x, o.y]), cadre: sur && cadreLot(A) }; return; }
    const [px, py] = [...doigts.values()][0], o = choisi && trouver(choisi), h = o && poignee(o), [x, y] = monde(px, py);
    const mode = o && cabaneP === o.id ? (surCabane(o, x, y) ? "cabane" : "vue") : o && !T(o).point && Math.hypot(h[0] - px, h[1] - py) < 20 ? "taille" : o && surCabane(o, x, y) ? "cabane" : o && contient(o, x, y, 14 / vue.k) ? "bouge" : "vue";
    geste = { mode, px, py, bouge: false, vx: vue.x, vy: vue.y, o, x0: o?.x, y0: o?.y, l0: o && long(o), w0: o && larg(o), c0: mode === "cabane" && cabanePoules(o), cab: o?.cabane };
  }
  // L'iPhone oublie parfois de dire qu'un doigt s'est relevé : on se fie au nombre de doigts vraiment posés,
  // sinon un doigt « fantôme » ferait zoomer avec un seul doigt.
  function compter(e) {
    if (e.type === "touchstart" && S().terrain) e.preventDefault(); // pas de zoom de la page ni de loupe
    const n = e.touches.length;
    if (doigts.size <= n) return;
    while (doigts.size > n) doigts.delete(doigts.keys().next().value); // les plus anciens sont les fantômes
    if (n) commencer(); else { const zoomait = !!pince; if (pince?.pivote) finPivot(); pince = null; if (geste) { annulerGeste(); dessinerBientot(); } if (zoomait) recentrer(); }
  }
  for (const t of ["touchstart", "touchmove", "touchend", "touchcancel"]) toile.addEventListener(t, compter, { passive: false });
  toile.addEventListener("pointermove", (e) => {
    if (volant) { const dx = e.clientX - volant.x; if (!volant.bouge && Math.abs(dx) < 5) return; if (!volant.bouge) toile.style.cursor = "ew-resize"; volant.bouge = true; volant.x = e.clientX; pivoter((dx * 0.4 * Math.PI) / 180, ...milieu()); dessinerBientot(); return; }
    if (!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, pos(e));
    if (pince && doigts.size >= 2) {
      pincer(...doigts.values()); return;
    }
    const g = geste; if (!g) return;
    const [px, py] = pos(e), dx = px - g.px, dy = py - g.py;
    g.fx = px; g.fy = py;
    if (!g.bouge) { if (Math.hypot(dx, dy) < 6) return; g.bouge = true; if (choisi) panneau.classList.add("discret"); if (g.mode === "lot") app.memo(); if (!["vue", "point", "coin", "lot", "cadre"].includes(g.mode)) { changer(g.o); prendre(g.o); } if (g.mode === "bouge" || g.mode === "lot") requestAnimationFrame(() => suivreBord(g)); }
    if (g.mode === "vue") { const [x, y] = versSol(dx, dy); vue.x = g.vx - x; vue.y = g.vy - y; borner(); }
    if (g.mode === "point") metre[g.i] = coller(px, py); if (g.mode === "coin") g.h.bouger(dx, dy);
    if (g.mode === "bouge" || g.mode === "lot") glisser(g); if (g.mode === "cabane") bougerCabane(g, dx, dy);
    if (g.mode === "taille") etirer(g, ...versSol(dx, dy), (dx + dy) / vue.k);
    dessinerBientot();
  });
  const glisser = (g) => { if (g.mode === "lot") return glisserLot(g); const [dx, dy] = versSol(g.fx - g.px, g.fy - g.py); g.o.x = g.x0 + dx + vue.x - g.vx; g.o.y = g.y0 + dy + vue.y - g.vy; aimanter(g.o); emporter(g.o); };
  // Un élément tenu près du bord fait avancer la carte.
  function suivreBord(g) {
    if (geste !== g) return;
    const v = visible(), B = 42, f = (p, a, b) => (p < a + B ? -Math.min(1, (a + B - p) / B) : p > b - B ? Math.min(1, (p - b + B) / B) : 0), x = vue.x, y = vue.y;
    decaler(f(g.fx, v.gauche, LW) * 7, f(g.fy, v.haut - 30, LH - v.bas) * 7); borner();
    if (vue.x !== x || vue.y !== y) { glisser(g); dessinerBientot(); }
    requestAnimationFrame(() => suivreBord(g));
  }
  function lacher(e, annule) {
    panneau.classList.remove("discret");
    if (!doigts.delete(e.pointerId)) return;
    if (pince) { // fin du zoom : le doigt qui reste continue à déplacer la vue
      const tourne = pince.pivote; pince = null; geste = null; if (tourne) finPivot();
      if (doigts.size === 1) { const [px, py] = [...doigts.values()][0]; geste = { mode: "vue", px, py, bouge: true, vx: vue.x, vy: vue.y, apres: true }; } else recentrer();
      return;
    }
    const g = geste; geste = null; guides = [];
    if (!g) return;
    if (coinsP.actif()) { if (!g.bouge && g.mode === "vue") coinsP.vide(g.px, g.py); rendrePanneau(); dessinerBientot(); return; }
    if (g.mode === "point" || metre) {
      if (!annule && !g.bouge && g.mode === "vue" && metre.length < 60) metre.push(coller(g.px, g.py));
      rendrePanneau(); dessinerBientot(); return;
    }
    if (g.mode === "lot" || g.mode === "cadre") {
      if (!g.bouge) { const o = !annule && sous(g.px, g.py); if (o) { if (!lot.delete(o.id)) lot.add(o.id); } }
      else if (g.mode === "lot") finLot(); else if (!annule) { const [a, b] = [g.px, g.fx].sort((x, y) => x - y), [c, d] = [g.py, g.fy].sort((x, y) => x - y); for (const o of tous()) if (Number.isFinite(o.x)) { const [x, y] = ecran(o.x, o.y); if (x >= a && x <= b && y >= c && y <= d) lot.add(o.id); } }
      rendrePanneau(); dessinerBientot(); return;
    }
    if (!g.bouge) { 
      if (annule) return;
      if (attente) { [attente.x, attente.y] = monde(g.px, g.py); aimanter(attente); guides = []; fini(attente); } // toucher ailleurs : l'aperçu y va
      else if (cabaneP && cabaneP === choisi && contient(trouver(choisi), ...monde(g.px, g.py), 0)) cabaneIci(trouver(choisi), g.px, g.py);
      else if (!cabaneP) choisir(sous(g.px, g.py));
      return;
    }
    if (g.mode !== "vue") { fini(g.o); if (g.mode !== "cabane") montrer(g.o); } dessinerBientot(); if (g.apres) recentrer();
  }
  toile.addEventListener("pointerup", (e) => lacher(e));
  toile.addEventListener("pointercancel", (e) => lacher(e, true));
  // Un deuxième doigt arrive : on voulait zoomer, l'élément revient où il était.
  function annulerGeste() {
    const g = geste; geste = null; guides = []; panneau.classList.remove("discret");
    if (g?.mode === "coin") { g.h.annuler(); return; }
    if (g?.mode === "lot" || g?.mode === "cadre") { if (g.bouge && g.mode === "lot") { for (const [o, x, y] of g.L) { o.x = x; o.y = y; } app.finMemo(); } return; }
    if (g?.mode === "point") { if (g.bouge && metre) metre[g.i] = g.avant; return; }
    if (g?.bouge && g.mode !== "vue") { g.o.x = g.x0; g.o.y = g.y0; if (g.mode === "bouge") emporter(g.o); else if (g.mode === "cabane") { if (g.cab) g.o.cabane = g.cab; else delete g.o.cabane; } else donnerTaille(g.o, g.l0, g.w0); if (g.o !== attente) app.finMemo(); }
  }
  toile.addEventListener("wheel", (e) => { if (!S().terrain) return; e.preventDefault(); zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), ...pos(e)); }, { passive: false });
  toile.addEventListener("keydown", (e) => {
    if (coinsP.actif()) { if (e.key === "Escape") { coinsP.fermer(); app.rendre(); } return; }
    if (metre && e.key === "Escape") return sortirMetre(false);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && !attente && tous().length) { e.preventDefault(); return choisirLot(tous().map((x) => x.id)); }
    if (lot) {
      const f = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key], L = avecContenu(duLot());
      if (f && L.length) { e.preventDefault(); app.memo(); const t = S().terrain, C = cadreLot(L), [x, y] = versSol(f[0] * vue.k, f[1] * vue.k), dx = dansBornes(x, C.x1, C.x2, t.l), dy = dansBornes(y, C.y1, C.y2, t.w); for (const q of L) { q.x += dx; q.y += dy; } finLot(); }
      if (e.key === "Escape") choisirLot(null); if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); supprimerLot(); } return;
    }
    const o = choisi && trouver(choisi); if (!o) return;
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (d) { e.preventDefault(); changer(o); prendre(o); const [x, y] = versSol(d[0] * vue.k, d[1] * vue.k); o.x += x; o.y += y; dansTerrain(o); emporter(o); fini(o); }
    if (e.key === "Enter" && attente) poser();
    if (e.key === "Escape") { if (saison) return finirSaison(); if (!choisi && epure()) return pleinEcran(false); choisir(null); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); if (o === attente) choisir(null); else supprimer(o); }
  });
  const dansTerrain = (o) => { const t = S().terrain; o.x = Math.max(0, Math.min(t.l, Math.round(o.x * 2) / 2)); o.y = Math.max(0, Math.min(t.w, Math.round(o.y * 2) / 2)); if (t.pts && !dansForme(t.pts, o.x, o.y)) [o.x, o.y] = bordForme(t.pts, o.x, o.y).map((v) => Math.round(v * 2) / 2); };
  // Les bords s'alignent sur ceux des voisins et du terrain ; sinon, pas de 10 cm.
  function aimanter(o) {
    guides = []; const t = S().terrain; if (SENS.has(o.type)) { const m = sensPoint({ ...o, sens: false }, S().objets), a = (m.rot * Math.PI) / 180; if (m.mur !== undefined && m.mur < Math.max(25, 12 / vue.k)) { o.x = m.x - Math.sin(a) * 6; o.y = m.y + Math.cos(a) * 6; return dansTerrain(o); } } if (PORTES.has(o.type)) dansTerrain(o); if (PORTES.has(o.type) && enfiler(o, Math.max(40, 24 / vue.k))) return; if (o.type === "treillis" && o.aspect === "pont" && relier(o, Math.max(70, 40 / vue.k))) return;
    if ((o.rot || 0) % 90 === 0) {
      const c = cadre(o), seuil = Math.min(15, 7 / vue.k), A = [{ x1: 0, x2: t.l, y1: 0, y2: t.w }, ...(t.pts || []).map(([x, y]) => ({ x1: x, x2: x, y1: y, y2: y })), ...tous().filter((x) => x !== o && !T(x).rond && (x.rot || 0) % 90 === 0).map(cadre)];
      for (const [a, b, u, v] of [["x1", "x2", "y1", "y2"], ["y1", "y2", "x1", "x2"]]) {
        let m = null;
        for (const q of A) for (const i of [a, b]) for (const j of [a, b]) { const d = q[j] - c[i]; if (Math.abs(d) < seuil && (!m || Math.abs(d) < Math.abs(m.d))) m = { d, pos: q[j], q }; }
        const axe = a[0];
        if (m) { o[axe] += m.d; const p1 = Math.min(m.q[u], c[u]), p2 = Math.max(m.q[v], c[v]); guides.push(axe === "x" ? [[m.pos, p1], [m.pos, p2]] : [[p1, m.pos], [p2, m.pos]]); }
        else { const b1 = c[a]; o[axe] += Math.round(b1 / 10) * 10 - b1; }
      }
    } else { o.x = Math.round(o.x / 10) * 10; o.y = Math.round(o.y / 10) * 10; }
    dansTerrain(o);
  }
  function donnerTaille(o, l, w) {
    if (o.rond) { o.cols = o.rows = Math.max(2, Math.min(40, Math.round(l / 25))); return; }
    if (o.cols) { o.cols = Math.max(1, Math.min(120, Math.round(l / 25))); o.rows = Math.max(1, Math.min(40, Math.round(w / 25))); return; }
    const R = (v, min) => Math.max(min, Math.min(PLAN_MAX, Math.round(v)));
    const L0 = o.l, W0 = o.w; if (o.haut && (o.type === "arbre" || o.type === "arbuste")) o.haut = Math.round((o.haut * Math.max(10, l)) / L0); delete o.auto; o.l = R(l, 10); o.w = T(o).rond ? o.l : R(w, 5); if (o.pts) o.pts = o.pts.map(([x, y]) => [(x * o.l) / L0, (y * o.w) / W0]);
  }
  function etirer(g, dx, dy, diag) {
    const o = g.o, a = -rad(o), lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), r = (v) => Math.max(10, Math.round(v / 10) * 10);
    if (T(o).rond) { donnerTaille(o, r(g.l0 + diag * 1.41), 0); return; }
    donnerTaille(o, o.cols ? g.l0 + lx : r(g.l0 + lx), o.cols ? g.w0 + ly : o.type === "cloture" || o.aspect === "droit" || PORTES.has(o.type) ? g.w0 : r(g.w0 + ly));
    // le coin opposé ne bouge pas
    const c = Math.cos(-a), s = Math.sin(-a), ex = (long(o) - g.l0) / 2, ey = (larg(o) - g.w0) / 2; o.x = g.x0 + ex * c - ey * s; o.y = g.y0 + ex * s + ey * c; dansTerrain(o);
  }

  /* ---------- Panneau du bas ---------- */
  function vignette(t, aspect) {
    return memoire("v" + t + aspect, () => {
      const [c, g] = feuille(120), D = TYPES_JARDIN[t], o = { id: "v", type: t, x: 0, y: 0, rot: 0, l: D.l, w: D.w, aspect: aspect || D.aspects?.[0] };
      if (["allee", "haie", "cloture", "vigne"].includes(t)) { o.l = 200; o.w = t === "cloture" ? 130 : 90; }
      if (String(aspect).startsWith("m:")) { g.translate(60, 60); g.scale(0.5, 0.5); deFace(g, aspect.slice(2), 200, 150, true); return c.toDataURL(); }
      if (t === "arbuste") o.l = o.w = 100;
      if (t === "portail") o.l = 200;
      if (t === "petitfruit" || t === "vigne") { const E = ESPECES[o.aspect]; o.l = t === "vigne" ? 170 : 110; o.w = t === "vigne" ? 70 : E.l > E.w ? 65 : 110; }
      if (t === "bac") { o.cols = o.rows = 4; o.rond = true; o.cases = {}; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o.cases[r + "," + k] = "laitue"; }
      if (t === "poulailler") { o.poules = 3; o.l = 320; o.w = 260; }
      if (t === "serre") { o.l = 260; o.w = 190; }
      if (t === "terrasse" || t === "revetement") { o.l = 220; o.w = 180; } if (t === "treillis") { o.l = 200; o.w = o.aspect === "droit" ? 150 : 120; }
      if (t === "planche" || t === "bacrect") { o.bac = t === "bacrect"; o.cols = 8; o.rows = 5; o.cases = {}; for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) o.cases[r + "," + k] = "laitue"; }
      const e = 104 / Math.max(long(o), larg(o)) * 0.92; g.translate(58, 57); g.scale(e, e); peindre(g, o, t); if (t === "serre") peindre(g, o, "vitres");
      return c.toDataURL();
    });
  }
  const esc = app.esc;
  // L'avertissement de passage, dans le panneau : rien ne se pose sur le plan. Seulement pour l'élément choisi ; le reste est dans « À vérifier ».
  const etroits = (o) => (o.cols ? passages().filter((p) => p[0] === o || p[1] === o) : []);
  const ligneAvis = (o) => { if (o === attente) return ""; /* en aperçu, l'étiquette rouge du plan suffit */ const P = etroits(o); if (!P.length) return ""; const [a, b, d] = P.reduce((x, y) => (y[2] < x[2] ? y : x)); return `<p class="avis-jardin" id="avisJardin"><span>Passage étroit : ${mt(d)} avec ${esc((a === o ? b : a).nom)}</span><button type="button" data-act="ignorer">Ignorer</button></p>`; };
  // Le panneau a grandi : l'élément choisi ne doit pas se retrouver caché derrière.
  // Fiche ouverte et peu de place : seuls le zoom, le micro et « Annuler » restent sur le plan
  const serrer = () => boite.classList.toggle("serree", !grand.matches && !epure() && !document.body.classList.contains("dicte") && !!choisi && panneau.classList.contains("ouvert") && boite.clientHeight - panneau.scrollHeight < 260);
  function rendrePanneau() { remplirPanneau(); serrer(); }
  function remplirPanneau() {
    const id = choisi, h = panneau.offsetHeight; ecrirePanneau(); if (choisi && choisi === id && panneau.offsetHeight > h && !geste && !coinsP.actif() && !document.body.classList.contains("dicte")) { const o = trouver(choisi); if (o) montrer(o); }
  }
  /* Plein écran : le plan prend tout l'écran, avec une barre en bas. L'élément choisi montre l'essentiel ; « Réglages » ouvre le reste. */
  const epure = () => document.body.classList.contains("epure"); let epAjout = false, epRegle = null;
  function pleinEcran(oui) {
    document.body.classList.toggle("epure", oui); epAjout = false; epRegle = null; saison = null; if (choisi) choisir(null);
    panneau.dataset.cle = ""; rendrePanneau(); dessiner(); toutVoir(true); (oui ? $("#epFin") : panneau.querySelector("[data-ep]"))?.focus({ preventScroll: true });
  }
  $("#epFin").onclick = () => pleinEcran(false);
  const NOMS_VUES = { dessin: "Dessin", deux: "Les deux", glisse: "Avant / après", photo: "Photo" };
  const barreEpure = () => `<div class="ep-barre"><button type="button" class="btn plein" data-ep="ajout" aria-expanded="${epAjout}">${epAjout ? "Fermer" : "＋ Ajouter"}</button><button type="button" class="btn" data-ep="dire">Dire</button><button type="button" class="btn" data-ep="lot" aria-label="Choisir plusieurs éléments"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M12 4h4M20 8V5.500A1.500 1.500 0 0 0 18.500 4M4 12v4M4 20h4M12 20h2" /><path d="m13 12 7.500 3-3.300 1.200L16 19.500z" fill="currentColor"/></svg></button>${cultivees().length ? '<button type="button" class="btn" data-ep="saison" aria-label="Voir la saison en mouvement">▶</button>' : ""}<button type="button" class="btn" data-ep="tout" aria-label="Voir tout le jardin">⤢</button></div>`;
  function clicEpure(q) {
    if (q === "ouvrir") return pleinEcran(true);
    if (q === "saison") return lancerSaison();
    if (q === "finsaison") return finirSaison();
    if (q === "vite") { vitesse = vitesse === 4 ? 1 : vitesse * 2; const b = $("#saisonVite"); b.textContent = "×" + vitesse; b.setAttribute("aria-label", `Vitesse : ${vitesse} fois`); return; }
    if (q === "jouer") { if (!saison) return; saison.joue = !saison.joue; if (saison.joue && saison.t > 11.85) saison.t = saison.de; instant = 0; majSaison(); if (saison.joue) requestAnimationFrame(avancer); return; }
    if (q === "lot") return choisirLot([]);
    if (q === "ajout") epAjout = !epAjout;
    if (q === "dire") return $("#planDire").click();
    if (q === "tout") return toutVoir(true);
    if (q === "regle") epRegle = epRegle === choisi ? null : choisi;
    panneau.dataset.cle = ""; rendrePanneau(); dessinerBientot();
  }
  function ecrirePanneau() {
    if (lot && (choisi || saison || metre || coinsP.actif())) { lot = null; $("#planLot").setAttribute("aria-pressed", false); panneau.dataset.cle = ""; }
    if (lot) { const c = "lot" + duLot().length; if (panneau.dataset.cle !== c) { panneau.dataset.cle = c; panneau.classList.remove("apercu", "deplie", "leger", "ep-ajout", "en-saison"); panneau.classList.add("ouvert"); panneau.innerHTML = panneauLot(); } return; }
    if (choisi !== epRegle && choisi) epRegle = null; if (saison && (choisi || metre || coinsP.actif())) { saison = null; panneau.dataset.cle = ""; }
    panneau.classList.toggle("en-saison", !!saison);
    if (saison) { if (panneau.dataset.cle !== "saison") { panneau.dataset.cle = "saison"; panneau.classList.remove("apercu", "deplie", "leger", "ep-ajout"); panneau.classList.add("ouvert"); saison.mois = -1; delete saison.vu; panneau.innerHTML = panneauSaison(); majSaison(); } return; }
    panneau.classList.toggle("leger", epure() && !!choisi && epRegle !== choisi && !metre && !coinsP.actif());
    if (coinsP.actif() && coinsP.perdu()) coinsP.oublier();
    $(".carte-jardin").classList.toggle("coins", coinsP.actif());
    if (coinsP.actif()) {
      const c = "coins" + coinsP.cle(); if (panneau.dataset.cle !== c) { panneau.dataset.cle = c; panneau.classList.remove("apercu", "deplie"); panneau.classList.add("ouvert"); panneau.innerHTML = coinsP.html(); }
      if (coinsP.ecrire()) { const z = panneau.querySelector("[data-coins=cote]"); z?.focus({ preventScroll: true }); z?.select(); } return;
    }
    if (metre) {
      const c = "metre" + JSON.stringify(metre) + JSON.stringify(tous().map((o) => [type(o), long(o), larg(o), o.x, o.y])); if (panneau.dataset.cle === c) return;
      panneau.dataset.cle = c; panneau.classList.remove("apercu", "deplie"); panneau.classList.add("ouvert"); panneau.innerHTML = panneauMetre(); return;
    }
    const o = choisi && trouver(choisi); if (choisi && !o) choisi = cabaneP = null;
    if (cabaneP && cabaneP === choisi) {
      if (panneau.dataset.cle === "cabane") return; panneau.dataset.cle = "cabane"; panneau.classList.remove("apercu", "deplie", "leger", "ep-ajout"); panneau.classList.add("ouvert");
      panneau.innerHTML = '<div class="ligne-nom"><b class="metre-titre">La cabane des poules</b></div><p class="mot">Glissez-la, ou touchez sa place dans le parc.</p><div class="actes"><button type="button" class="btn plein" data-act="cabane-fin">Terminé</button></div>'; return;
    }
    panneau.classList.toggle("apercu", !!attente);
    const cle = o ? (o === attente ? "a" : "o") + o.id + (o === attente ? "" : ligneOrdre(o)) + ligneAvis(o) + JSON.stringify([long(o), larg(o), o.rot, o.aspect, o.nom, o.modele, o.haut, o.sens, SENS.has(o.type) ? sensPoint(o, S().objets).mur !== undefined : 0, o.litres, o.abri, o.note, o.ne, o.auto, o.prof, o.bac, o.pieds, o.ecart, genreVu === o.id && o.cols ? app.autresGenre(o).length : 0, o.poules, o.coq, o.bord, o.type === "poulailler" ? recouvertes(o).map((p) => p.nom) : o.type === "serre" ? dansSerre(o).map((p) => [p.id, p.nom, p.cols, p.rows, Object.keys(p.cases).length > 0]) : 0, !!o.pts, o.cols ? app.manque(o) : "", o.cols ? app.aProteger(o) : 0]) : "liste" + epure() + cultivees().length;
    if (panneau.dataset.cle === cle) return;
    const defile = panneau.querySelector(".aspects")?.scrollLeft || 0; // la liste des espèces reste où elle était
    panneau.dataset.cle = cle; panneau.classList.toggle("ouvert", !!o); panneau.classList.remove("deplie");
    panneau.classList.toggle("ep-ajout", !o && epAjout);
    if (!o) {
      panneau.innerHTML = `${epure() ? barreEpure() : ""}<p class="mot">${cultivees().length ? '<button type="button" class="tout-voir" data-ep="saison">▶ Saison</button>' : "<span>Touchez un élément, ou ajoutez-en un.</span>"}<button type="button" class="tout-voir" data-ep="ouvrir">Plein écran</button><button type="button" class="tout-voir" data-tout="1" aria-expanded="false">Tout voir</button></p><div class="ajouts">${[...new Set([...PALETTE, ...Object.keys(TYPES_JARDIN)])].map((t) => [t, TYPES_JARDIN[t]]).map(([t, D]) => `<button type="button" data-ajout="${t}"><img src="${vignette(t)}" alt=""><span>${D.nom}</span></button>`).join("")}</div>`;
      return;
    }
    const t = type(o), v = (n) => +(n / 100).toFixed(2), pas = o.cols ? 0.25 : 0.1;
    const champ = (q, n, txt) => `<label><span>${txt}</span><input type="number" inputmode="decimal" data-champ="${q}" min="0.05" max="${PLAN_MAX / 100}" step="any" value="${v(n)}" aria-label="${txt} en mètres"></label>`;
    panneau.innerHTML = `${o === attente ? '<p class="mot"><b>Aperçu :</b> glissez-le à sa place.</p>' : ""}
      <div class="ligne-nom"><input class="nom" data-champ="nom" value="${esc(o.nom || "")}" placeholder="${ESPECES[o.aspect]?.re || ESPECES[o.aspect]?.fl ? espece(o) + " : quelle variété ?" : T(o).nom}" maxlength="40" aria-label="Nom">${o === attente ? "" : `<button type="button" class="btn-note" data-act="note">${o.note ? "Voir la note" : "+ Note"}</button>${o.cols ? '<button type="button" class="btn-note btn-terre" data-act="sol">Sol</button>' + `<button type="button" class="btn-note btn-pro${app.aProteger(o) ? " signal" : ""}" data-act="proteger">Protéger</button>` : ""}`}<button type="button" class="btn ep-regle" data-ep="regle" aria-expanded="${epRegle === o.id}">${epRegle === o.id ? "Réduire" : "Réglages"}</button><button type="button" class="fermer" data-act="fermer" aria-label="Fermer">✕</button></div>
      ${ligneAvis(o)}${o.cols ? boutonsGenre(o) + lienGenre(o) : ""}
      ${SENS.has(t) ? `<div class="angle"><span>Sens</span><button type="button" data-act="sens-45" aria-label="Tourner vers la gauche">↺</button><button type="button" data-act="sens45" aria-label="Tourner vers la droite">↻</button>${o.sens ? '<button type="button" data-act="sens0">Dos au mur</button>' : `<em>${sensPoint(o, S().objets).mur !== undefined ? "Dos au mur ✓" : "La pointe montre le devant."}</em>`}</div>` : ""}${T(o).point ? "" : `<div class="mesures">${T(o).rond ? champ("l", long(o), t === "arbre" ? "Largeur" : "Diamètre") : champ("l", long(o), PORTES.has(t) ? "Largeur" : "Longueur") + champ("w", larg(o), t === "cloture" || o.aspect === "droit" || PORTES.has(t) ? "Épaisseur" : "Largeur")}${["cloture", "haie", "maison", "cabanon"].includes(t) ? `<label><span>Hauteur</span><input type="number" inputmode="decimal" data-champ="haut" min="0.2" max="60" step="any" value="${o.haut ? v(o.haut) : ""}" placeholder="${{ cloture: v(HAUT_CLOTURE[o.aspect] || 130), haie: 1.6 }[t] || "?"}" aria-label="Hauteur en mètres"></label>` : ""}<em>m</em>${o.cols && estBac(o) ? `<label class="prof"><span>Prof. cm</span><input type="number" inputmode="numeric" data-champ="prof" min="5" max="200" value="${o.prof || ""}" placeholder="?" aria-label="Profondeur du bac en centimètres"></label>` : ""}${t === "arbre" ? `<label class="age"><span>Âge</span><input type="number" inputmode="numeric" data-champ="age" min="0" max="150" value="${Number.isFinite(o.ne) ? ageArbre(o) : ""}" placeholder="?" aria-label="Âge de l'arbre en années"><em>ans</em></label>` : ""}
        ${T(o).rond || !A_COINS.has(t) ? "" : '<button type="button" data-act="coins">Modifier les coins</button>'}</div>
      ${T(o).rond ? "" : `<div class="angle"><span>Angle</span><button type="button" data-act="tourne-1" aria-label="Un degré de moins">−</button><label><input type="text" inputmode="decimal" data-champ="rot" value="${String(angleNet(o.rot || 0)).replace(".", ",")}" maxlength="6" aria-label="Angle en degrés"><em>°</em></label><button type="button" data-act="tourne1" aria-label="Un degré de plus">+</button><button type="button" data-act="tourne15" aria-label="Tourner de 15 degrés">↻ 15°</button><button type="button" data-act="tourne90" aria-label="Tourner d'un quart de tour">↻ 90°</button></div>`}`}
      ${o === attente ? "" : ligneOrdre(o)}
      ${t === "arbre" ? ligneAge(o) : ""}${t === "vigne" ? ligneVigne(o) : ""}
      ${t === "revetement" ? `<label class="ligne-bord"><span>Contour</span><select data-bord>${["", ...Object.keys(BORDS)].map((b) => `<option value="${b}"${b === (o.bord || "") ? " selected" : ""}>${b ? BORDS[b][0] : "Aucun"}</option>`).join("")}</select></label>` : ""}
      ${T(o).aspects ? `<div class="aspects">${T(o).aspects.map((a) => `<button type="button" data-aspect="${a}" class="${a === o.aspect ? "sel" : ""}" aria-pressed="${a === o.aspect}"><img src="${vignette(t, a)}" alt="">${ASPECTS_JARDIN[a]}</button>`).join("")}</div>` : ""}
      ${t === "portail" ? `<div class="aspects">${Object.keys(MODELES_PORTAIL).map((m) => `<button type="button" data-modele="${m}" class="${m === (o.modele || "barreaux") ? "sel" : ""}" aria-pressed="${m === (o.modele || "barreaux")}"><img src="${vignette(t, "m:" + m)}" alt="">${MODELES_PORTAIL[m]}</button>`).join("")}</div>` : ""}
      ${ESPECES[o.aspect]?.re ? `<p class="mot recolte">Récolte : ${ESPECES[o.aspect].re}</p>` : ESPECES[o.aspect]?.fl ? `<p class="mot recolte">Floraison : ${ESPECES[o.aspect].fl}</p>` : ""}
      ${o.cols && o !== attente && app.manque(o) ? `<p class="mot manque">${esc(app.manque(o))}</p>` : ""}
      ${t === "poulailler" ? lignePoules(o) : ""}${t === "serre" ? (o === attente ? `<p class="mot">${o.dedans?.length ? "Ce qu'elle contient sera dupliqué aussi." : "Une fois posée, vous y ajouterez des planches."}</p>` : ligneSerre(o)) : ""}
      ${t === "eau" ? `<div class="ligne-eau"><label><span>Capacité</span><input type="number" inputmode="numeric" min="1" max="100000" step="any" data-champ="litres" value="${o.litres || ""}" placeholder="?" aria-label="Capacité en litres"><em>litres</em></label>${o === attente ? "" : '<button type="button" class="lien" data-act="eau">Combien en faut-il ?</button>'}</div>` : ""}
      <div class="actes">${o === attente ? '<button type="button" class="btn" data-act="fermer">Annuler</button><button type="button" class="btn plein" data-act="poser">Poser ici</button></div>' : `${o.cols ? '<button type="button" class="btn plein" data-act="planter">Planter</button>' : ""}<button type="button" class="btn" data-act="copier">Dupliquer</button><button type="button" class="btn danger" data-act="supprimer">Supprimer</button></div>`}`;
    const A = panneau.querySelector(".aspects"); if (A) A.scrollLeft = defile;
  }
  // La vigne : combien de place entre deux pieds, demandé dès qu'on la pose.
  function ligneVigne(o) {
    const n = piedsVigne(o).length, k = o.aspect === "kiwi";
    return `<div class="ligne-eau ligne-vigne"><label><span>Entre les pieds</span><input type="text" inputmode="decimal" maxlength="5" data-champ="ecart" value="${String(ecartVigne(o) / 100).replace(".", ",")}" aria-label="Distance entre les pieds en mètres"><em>m</em></label><span>${n} pied${n > 1 ? "s" : ""} sur ce rang</span></div><p class="mot">Conseillé : ${k ? "3 à 4 m pour un kiwi" : "1,20 à 1,50 m"}.</p>`;
  }
  // Le terrain vu dans le sens du parc : tourné d'un quart de tour, sa longueur suit la largeur du terrain.
  const terrainPour = (o) => { const t = S().terrain, q = (o.rot || 0) % 180; return q > 45 && q < 135 ? { l: t.w, w: t.l } : t; };
  const recouvertes = (o) => { const c = cadre(o); return S().planches.filter((p) => { if (!Number.isFinite(p.x)) return false; const d = cadre(p); return Math.min(c.x2, d.x2) - Math.max(c.x1, d.x1) > 5 && Math.min(c.y2, d.y2) - Math.max(c.y1, d.y1) > 5; }); };
  // Juste après avoir changé une planche : proposer la même chose pour les autres.
  let genreVu = null;
  function lienGenre(o) {
    const n = genreVu === o.id && o !== attente ? app.autresGenre(o).length : 0; if (!n) return "";
    return `<button type="button" class="lien tous-genre" data-act="genre-tous">${n === 1 ? "Changer aussi l'autre" : `Changer aussi les ${n} autres`} : ${{ sol: "au sol", bac: "en bac", haut: "en bac surélevé" }[genreDe(o)]}</button>`;
  }
  function ligneAge(o) {
    if (!Number.isFinite(o.ne)) return '<p class="mot">Donnez son âge : sa largeur sera estimée.</p>';
    const a = ageArbre(o), l = largeurAge(o.aspect, a), A = ANS_ADULTE[o.aspect] || 20, fin = a < A ? ` Adulte vers ${A} ans : ${mt(ESPECES[o.aspect]?.d || 400)}.` : " Il est adulte.";
    return o.auto ? `<p class="mot">Largeur estimée d'après son âge.${fin}</p>` : `<p class="mot">Largeur réglée par vous. <button type="button" class="lien" data-act="age">Mettre l'estimation : ${mt(l)}</button></p>`;
  }
  function lignePoules(o) {
    const n = nbPoules(o.poules), place = placePoules(surface(o) / 1e4), C = parcConseille(n, terrainPour(o)), R = recouvertes(o), petit = place < n, possible = (C.l * C.w) / 1e4 >= parcPoules(n) - 0.05;
    return `<div class="poules"><button type="button" data-act="poule-" aria-label="Une poule de moins"${n <= POULES_MIN ? " disabled" : ""}>−</button><b aria-live="polite">${n} poules</b><button type="button" data-act="poule+" aria-label="Une poule de plus"${n >= POULES_MAX ? " disabled" : ""}>＋</button><button type="button" class="coq" data-act="coq" aria-pressed="${!!o.coq}">Un coq</button><button type="button" class="aide-poules" data-act="poules">Conseils</button></div>${o === attente ? "" : `<button type="button" class="lien" data-act="cabane">Placer la cabane dans le parc</button>`}
      <p class="mot ${petit ? "manque" : "bien"}">${petit ? `Trop petit : ${m2(parcPoules(n) * 1e4)} conseillés.` : `Assez grand pour ${n} poules ✓ (${m2(parcPoules(n) * 1e4)} conseillés)`}${petit && possible ? ` <button type="button" class="lien" data-act="parc">Mettre ${mt(C.l)} × ${mt(C.w)}</button>` : petit ? " Votre terrain est trop petit pour autant de poules." : ""}</p>${R.length ? `<p class="mot manque">${R.length === 1 ? `Il recouvre ${esc(R[0].nom)}` : `Il recouvre ${R.length} planches`} : les poules mangeraient les légumes. Déplacez-le.</p>` : ""}`;
  }
  // Donne au parc sa taille conseillée ; en aperçu, essaie plusieurs formes pour le caser sans rien recouvrir.
  function parcPour(o, placer) {
    const t = S().terrain, n = nbPoules(o.poules);
    if (placer) for (const k of [1.5, 1, 2.5, 4]) { Object.assign(o, { rot: 0 }, parcConseille(n, t, k)); if (placeLogique(o, true)) return; }
    if (placer) { o.rot = 0; Object.assign(o, parcConseille(n, t)); if (!placeLogique(o)) auCentre(o); } else Object.assign(o, parcConseille(n, terrainPour(o)));
    const c = cadre(o); o.x += Math.max(0, -c.x1) - Math.max(0, c.x2 - t.l); o.y += Math.max(0, -c.y1) - Math.max(0, c.y2 - t.w); dansTerrain(o); // il reste dans le terrain
  }
  const tailleAdulte = (o) => { const E = ESPECES[o.aspect]; if (E) { o.l = Math.min(E.d || E.l, S().terrain.l); o.w = E.d ? o.l : Math.min(E.w, S().terrain.w); } suivreAge(o); };
  function choisir(o) { if (coinsP.actif()) coinsP.fermer(); if (metre && o) { metre = null; $("#planMetre").setAttribute("aria-pressed", false); } if (attente && o !== attente) { attente = null; app.majAnnuler(); } cabaneP = null; choisi = o ? o.id : null; rendrePanneau(); if (o) montrer(o); dessinerBientot(); }
  async function supprimer(o) {
    if (o.cols && Object.keys(o.cases).length && !(await app.demander(`Supprimer « ${o.nom} » et ses légumes ?`))) return;
    app.memo(); const s = S(); s.planches = s.planches.filter((x) => x.id !== o.id); s.objets = s.objets.filter((x) => x.id !== o.id); choisi = null; majSerres(); app.rendre();
  }
  // Une copie fidèle : légumes, terre, protection, angle, forme, note. Pas le passé de la planche, ni son plan de l'an prochain.
  const jumeau = (o) => { const n = JSON.parse(JSON.stringify(o)); n.id = app.uid(); delete n.suiv; delete n.hist; delete n.tu; delete n.abri; return n; };
  // Ce qu'il y a dans une serre, à recopier avec elle : [copie, place dans la serre, angle].
  function contenu(r) {
    prendre(r); const L = groupe.L.map(([q, ...ou]) => [jumeau(q), ...ou]), plus = {}; groupe = null;
    for (const [q] of L) if (q.cols) { const [m, i] = app.nouvellePlanche(q.rond, q.bac).nom.split(" "); q.nom = `${m} ${+i + (plus[m] = (plus[m] ?? -1) + 1)}`; } return L;
  }
  function installer(o, D) { const s = S(); for (const [q, x, y, a] of D) { [q.x, q.y] = versMonde(o, x, y); q.rot = (a + (o.rot || 0) + 720) % 360; if (q.cols) s.planches.push(q); else s.objets.push(q); } }
  // À la voix, « copie la planche 2 » : tout ce qu'a l'original, à la place demandée.
  function recopier(o, id, ou) {
    const r = trouver(id); if (!r) return placerObjet(o, ou); const { id: i, nom, x, y, ...tout } = jumeau(r); Object.assign(o, tout, o.cols || !nom ? {} : { nom });
    if (ou.vers) { placerObjet(o, ou); o.rot = r.rot || 0; dansTerrain(o); } else { o.x = o.y = NaN; poserPres(o, ou.pres || id, ou.cote, r.rot || 0); } if (r.type === "serre") installer(o, contenu(r));
  }
  function poser() {
    const o = attente; if (!o) return; const D = o.dedans || []; delete o.dedans;
    attente = null; app.memo(); const s = S(); if (o.cols) s.planches.push(o); else (s.objets ||= []).push(o);
    installer(o, D);
    majSerres(); app.rendre(); choisir(o.type === "serre" ? o : null); app.info(`Ajouté : ${(o.nom || T(o).nom)} ✔`);
  }
  function essayer(o) { attente = o; app.majAnnuler(); choisir(o); const c = vue ? cadreE(o) : cadre(o), v = visible(); if (vue && c.y2 - c.y1 > LH - v.haut - v.bas) toutVoir(true); } // trop grand pour la vue : on recule
  let auto = ""; // place choisie par l'appli, tant qu'on n'a pas déplacé l'élément
  /* Plan agrandi : le nouvel élément arrive là où l'on regarde, à la place libre la plus proche du milieu de l'écran, et la vue ne bouge pas.
     Terrain entier à l'écran : la place la plus logique (placeLogique). */
  const agrandi = () => !!vue && vue.k > zoomTout() * 1.2;
  function placerIci(o) {
    const v0 = visible(), [cx, cy] = monde((v0.gauche + LW) / 2, (v0.haut + LH - v0.bas) / 2); attente = o; choisi = o.id; o.x = o.y = 0; o.rot = 0; ecrirePanneau(); // le panneau de l'aperçu, pour savoir ce qui reste visible
    const v = visible(), W = LW - v.gauche, H = LH - v.haut - v.bas, voisine = o.cols && !o.rond && S().planches.filter((p) => !p.rond && Number.isFinite(p.x)).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0]; if (voisine) o.rot = (voisine.rot || 0) % 180;
    o.x = cx; o.y = cy; if (PORTES.has(o.type)) { neufs.add(o.id); if (!enfiler(o, Math.min(W, H) / 2 / vue.k)) dansTerrain(o); neufs.delete(o.id); return; }
    if (auSol(o) || (o.type === "treillis" && o.aspect === "pont" && relier(o, Math.max(W, H) / vue.k))) return dansTerrain(o); // sous ce qui est déjà là
    const A = genants(o), pas = Math.max(10, Math.min(W, H) / vue.k / 24), bon = (dur) => { const e = cadreE(o); return e.x1 >= v.gauche && e.x2 <= LW && e.y1 >= v.haut && e.y2 <= LH - v.bas && coins(o).every(([x, y]) => dansContour(x, y)) && dur.every((x) => distance(o, x)[0] > 9); };
    const surDalle = ["banc", "robinet", "elec", "eau", "autre"].includes(o.type) || (o.cols && genreDe(o) !== "sol"); // sur une terrasse, oui ; une planche ou un arbre, non
    for (const dur of [...(surDalle ? [] : [A]), A.filter((x) => !["allee", "terrasse"].includes(type(x)))]) for (let r = 0; r <= 24; r++) for (let i = 0, n = r ? r * 6 : 1; i < n; i++) { const a = (i / n) * 6.2832; o.x = Math.round((cx + r * pas * Math.cos(a)) / 5) * 5; o.y = Math.round((cy + r * pas * Math.sin(a)) / 5) * 5; if (bon(dur)) return; }
    [o.x, o.y] = monde(v.gauche + W / 2, v.haut + H / 2); dansTerrain(o); // plus de place libre à l'écran : au milieu, à glisser
  }
  function auCentre(o) {
    const v = visible(), t = S().terrain, [x, y] = monde((LW + v.gauche) / 2, (v.haut + LH - v.bas) / 2);
    o.x = Math.max(0, Math.min(t.l, x)); o.y = Math.max(0, Math.min(t.w, y));
    aimanter(o); guides = [];
  }
  // − et + de l'angle : rester appuyé tourne en continu, de plus en plus vite ; un seul « Annuler » pour tout le geste.
  let appui = null;
  function finAppui() {
    if (!appui) return; const { o, minuteur, tourne } = appui; clearTimeout(minuteur); appui = null; if (!tourne) return;
    finiAppui = performance.now(); panneau.dataset.cle = ""; fini(o); // le clic qui suit le relâchement ne compte pas
  }
  let finiAppui = -1e9;
  panneau.addEventListener("pointerdown", (e) => {
    const b = e.target.closest('[data-act="tourne1"], [data-act="tourne-1"]'), o = b && choisi && trouver(choisi); if (!o || e.button > 0) return; finAppui();
    const sens = b.dataset.act === "tourne1" ? 1 : -1, A = appui = { o, tourne: false };
    const pas = () => {
      if (appui !== A) return; if (trouver(o.id) !== o || choisi !== o.id) { appui = null; return; }
      if (!A.tourne) { A.tourne = true; A.t = A.vu = performance.now(); A.reste = 1; changer(o); prendre(o); }
      const t = performance.now(), v = Math.min(120, 25 + (t - A.t) * 0.03); A.reste += ((t - A.vu) / 1000) * v; A.vu = t; const n = Math.floor(A.reste); A.reste -= n; // degrés par seconde
      if (n) { o.rot = angleNet((o.rot || 0) + sens * n); emporter(o); const z = panneau.querySelector("[data-champ=rot]"); if (z) z.value = String(o.rot).replace(".", ","); dessinerBientot(); }
      A.minuteur = setTimeout(pas, 30);
    };
    A.minuteur = setTimeout(pas, 350);
  });
  for (const x of ["pointerup", "pointercancel", "blur"]) window.addEventListener(x, finAppui);
  panneau.addEventListener("contextmenu", (e) => { if (e.target.closest('[data-act^="tourne"]')) e.preventDefault(); });
  panneau.addEventListener("click", (e) => {
    if (performance.now() - finiAppui < 80) return;
    const b = e.target.closest("button"); if (!b) return;
    const s = S();
    if (coinsP.actif()) return coinsP.clic(b);
    if (b.dataset.lot) return clicLot(b.dataset.lot);
    if (b.dataset.ep) return clicEpure(b.dataset.ep);
    if (b.dataset.tout) { const o = panneau.classList.toggle("deplie"); b.textContent = o ? "Réduire" : "Tout voir"; b.setAttribute("aria-expanded", o); return; }
    if (b.dataset.ajout) {
      epAjout = false; const t = b.dataset.ajout, D = TYPES_JARDIN[t]; if ((s.objets || []).length >= 200) return app.info("200 éléments au maximum.");
      const ici = agrandi(); let o;
      if (t === "planche" || t === "bac" || t === "bacrect") { o = app.nouvellePlanche(t === "bac", t === "bacrect"); if (!ici && !placeLogique(o)) placer(o); }
      else { o = { id: app.uid(), type: t, rot: 0, l: Math.min(D.l, s.terrain.l), w: Math.min(D.w, s.terrain.w), aspect: D.aspects?.[0] }; if (D.rond) o.w = o.l; tailleAdulte(o); if (t === "poulailler") { o.poules = 3; if (ici) Object.assign(o, parcConseille(3, s.terrain)); else parcPour(o, true); } else if (!ici && !placeLogique(o)) auCentre(o); }
      if (ici) placerIci(o); auto = ici ? "" : [o.x, o.y].join(); essayer(o); return;
    }
    if (metre) { const a = b.dataset.act; if (a === "fermer") sortirMetre(false); if (a === "moins") metre.pop(); if (a === "zero") metre = []; if (a !== "fermer") { rendrePanneau(); dessinerBientot(); } return; }
    const o = choisi && trouver(choisi); if (!o) return;
    if (b.dataset.planter) { const p = trouver(b.dataset.planter); if (p) app.planter(p); return; }
    if (b.dataset.genre) { if (genreDe(o) === b.dataset.genre) return; changer(o); app.genre(o, b.dataset.genre); genreVu = o.id; fini(o); return; }
    if (b.dataset.act === "genre-tous") { const l = app.autresGenre(o), g = genreDe(o); app.memo(); for (const p of l) app.genre(p, g); app.rendre(); app.info(`${l.length} changement${l.length > 1 ? "s" : ""} ✔`); return; }
    if (b.dataset.aspect && o.type === "treillis") {
      if (o.aspect === b.dataset.aspect) return; changer(o); o.aspect = b.dataset.aspect; [o.l, o.w] = TREILLIS[o.aspect]; const seul = o.aspect === "pont" && !relier(o, Infinity); dansTerrain(o); fini(o); montrer(o);
      if (seul) app.info("Il faut deux bacs ou deux planches face à face, à moins de 3 m."); return;
    }
    if (b.dataset.modele) { changer(o); o.modele = b.dataset.modele; return fini(o); }
    if (b.dataset.aspect) { changer(o); o.aspect = b.dataset.aspect; if (o.aspect === "piscine" && !o.pts && o.l === 250 && o.w === 180) { o.l = Math.min(800, S().terrain.l * 0.6); o.w = o.l / 2; } if (o.type === "cloture") { if (o.aspect === "mur" && o.w < 15) o.w = 20; else if (o.aspect !== "mur" && o.w >= 15 && o.w <= 30) o.w = 10; } if (o.type === "eau") o.w = o.l; suivreAge(o); if (o === attente) { tailleAdulte(o); if (auto === [o.x, o.y].join() && placeLogique(o)) auto = [o.x, o.y].join(); } fini(o); if (o === attente) montrer(o); return; }
    const a = b.dataset.act;
    if (a === "fermer") choisir(null);
    if (a === "poser") poser();
    if (a === "ignorer") { if (o !== attente) app.memo(); for (const [x, y] of etroits(o)) (x.tu ||= []).push("p:" + y.nom); app.rendre(); rendrePanneau(); return dessinerBientot(); }
    if (a === "planter") app.planter(o);
    if (a === "supprimer") supprimer(o);
    if (/^sens/.test(a)) { changer(o); const d = +a.slice(4); if (d) { o.rot = angleNet(sensPoint(o, S().objets).rot + d); o.sens = true; } else delete o.sens; return fini(o); }
    if (/^tourne-?\d+$/.test(a)) return tournerDe(o, (o.rot || 0) + +a.slice(6));
    if (a === "dessus" || a === "dessous") return empiler(o, a === "dessus");
    if (a === "age") { changer(o); o.auto = true; suivreAge(o); panneau.dataset.cle = ""; return fini(o); }
    if (a === "coins") { if (o === attente) { poser(); choisir(o); } coinsP.ouvrir(o); return approcher(o); } // depuis l'aperçu : on le pose, puis on place ses coins
    if (a === "serre-bout") return void planterBout(o);
    if (a === "serre-une" || a === "serre-tout") return planterSerre(o, a === "serre-tout");
    if (a === "note") return app.noter(o);
    if (a === "eau") return app.eau();
    if (a === "poules") return app.poules(o);
    if (a === "cabane") { cabaneP = o.id; rendrePanneau(); approcher(o); return dessinerBientot(); }
    if (a === "cabane-fin") { cabaneP = null; rendrePanneau(); montrer(o); return dessinerBientot(); }
    if (a === "coq") { changer(o); if (o.coq) delete o.coq; else o.coq = true; fini(o); return; }
    if (a === "parc") { changer(o); parcPour(o, o === attente && auto === [o.x, o.y].join()); if (o === attente) auto = [o.x, o.y].join(); fini(o); montrer(o); return; }
    if (a === "poule-" || a === "poule+") {
      changer(o); o.poules = nbPoules(nbPoules(o.poules) + (a === "poule+" ? 1 : -1));
      if (o === attente && auto === [o.x, o.y].join()) { parcPour(o, true); auto = [o.x, o.y].join(); } // pas encore touché : la taille suit le nombre
      fini(o); if (o === attente) montrer(o); return;
    }
    if (a === "sol") return app.ouvrirSol(o);
    if (a === "proteger") return app.proteger(o);
    if (a === "copier") {
      const n = jumeau(o); if (o.type === "serre") n.dedans = contenu(o); else if (o.cols) n.nom = app.nouvellePlanche(o.rond, o.bac).nom;
      n.x = n.y = NaN; poserPres(n, o.id, "", o.rot || 0); // à côté de l'original, même angle
      essayer(n);
    }
  });
  panneau.addEventListener("change", (e) => {
    if (e.target.matches("select[data-bord]")) { const o = trouver(choisi); if (!o) return; changer(o); if (e.target.value) o.bord = e.target.value; else delete o.bord; return fini(o); }
    if (coinsP.actif()) return coinsP.change(e.target);
    const o = choisi && trouver(choisi), q = e.target.dataset.champ; if (!o || !q) return;
    if (q === "rot") { const v = parseFloat(e.target.value.replace(",", ".")); panneau.dataset.cle = ""; return Number.isFinite(v) && angleNet(v) !== angleNet(o.rot || 0) ? tournerDe(o, v) : rendrePanneau(); }
    changer(o);
    if (q === "nom") o.nom = e.target.value.trim() || (o.cols ? (estBac(o) ? "Bac" : "Planche") : undefined);
    else if (q === "haut") { const v = parseFloat(String(e.target.value).replace(",", ".")) * 100; delete o.mur; if (v > 0) o.haut = Math.round(Math.max(20, Math.min(6000, v))); else delete o.haut; }
    else if (q === "litres") { const v = litresCuve(e.target.value); if (v) o.litres = v; else delete o.litres; }
    else if (q === "ecart") { const v = parseFloat(e.target.value.replace(",", ".")) * 100; if (v > 0) o.ecart = Math.round(Math.max(30, Math.min(1000, v))); else delete o.ecart; }
    else if (q === "age") { const v = parseFloat(e.target.value.replace(",", ".")); if (v >= 0) mettreAge(o, v); else { delete o.ne; delete o.auto; } }
    else if (q === "prof") { const v = profBac(e.target.value); if (v) o.prof = v; else delete o.prof; }
    else {
      const cm = parseFloat(String(e.target.value).replace(",", ".")) * 100;
      if (cm > 0) donnerTaille(o, q === "l" ? cm : long(o), q === "w" ? cm : larg(o));
    }
    panneau.dataset.cle = ""; fini(o);
  });
  panneau.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
  $("#planMetre").onclick = () => sortirMetre(!metre);
  $("#planTourner").onclick = () => { if (performance.now() - finTours < 400) return; tournerVue(Math.PI / 2); if (!astuce) { astuce = true; app.info("Pour tourner librement : restez appuyé sur ↻, ou glissez sur le plan avec le clic droit."); } }; $("#planDroit").onclick = () => tournerVue(-ang);
  $("#zoomPlus").onclick = () => zoomer(1.5); $("#zoomMoins").onclick = () => { zoomer(1 / 1.5); recentrer(); }; $("#zoomTout").onclick = toutVoir;

  /* ---------- Coins libres et photo vue du ciel ---------- */
  const coinsP = creerCoins({ $, app: { ...app, fini, versJardin: () => app.versJardin(), deplacerTout(dx, dy) { for (const o of tous()) if (Number.isFinite(o.x)) { o.x += dx; o.y += dy; dansTerrain(o); } majSerres(); } }, S, tous, ecran, versSol, versMonde, versLocal, contient, dansTerrain, ranger: () => { for (const p of S().planches) if (Number.isFinite(p.x) && !Object.keys(p.cases).length) placeLogique(p, true); }, pastille, mt, m2, esc, coins, k: () => vue?.k || 1, nom: (o) => o.nom || T(o).nom, nouveau: (type) => ({ id: app.uid(), type, rot: 0, l: 100, w: 100, ...(TYPES_JARDIN[type].aspects ? { aspect: TYPES_JARDIN[type].aspects[0] } : {}) }), redessiner: () => { boutonPhoto(); dessinerBientot(); }, panneau: () => rendrePanneau(), recadrer: () => { if (S().terrain && mesurer()) toutVoir(true); } });
  function boutonPhoto() { const b = $("#planPhoto"); const sans = S().terrain && !S().exemple && !coinsP.enPhoto() && !coinsP.actif() && (!S().calque || coinsP.manque()); if (sans) { b.hidden = false; b.dataset.vue = "manque"; b.textContent = NOMS_VUES.glisse; b.setAttribute("aria-label", "Avant / après : ajouter la photo aérienne"); b.title = "Comparer avec la photo aérienne"; return; } b.hidden = !S().calque || !coinsP.aPhoto() || coinsP.enPhoto(); const v = coinsP.vues(); b.dataset.vue = v; b.textContent = NOMS_VUES[v]; b.setAttribute("aria-label", `Vue : ${NOMS_VUES[v]}. Toucher pour changer`); b.title = "Dessin, les deux, avant / après ou photo"; }
  const vueSuivante = () => { const V = Object.keys(NOMS_VUES); return V[(V.indexOf(coinsP.vues()) + 1) % V.length]; };
  addEventListener("mister-photo", (e) => { if (e.detail.pid === S().pid) coinsP.relire(); });
  // Pas de photo pour ce potager, ou pas sur cet appareil : on propose de la chercher.
  async function chercherPhoto() {
    const perdue = !!S().calque; if (await app.demander(perdue ? "La photo aérienne de ce potager n'est pas sur cet appareil. La chercher à nouveau avec votre adresse ?" : "Pour comparer avant et après, il faut la photo aérienne de votre terrain. La chercher avec votre adresse ? Votre plan sera posé dessus.")) ciel.ouvrir();
  }
  $("#planPhoto").onclick = (e) => { if (e.currentTarget.dataset.vue === "manque") return chercherPhoto(); const v = vueSuivante(); changerVue(v); };
  function changerVue(v) { if ((v === "photo" || v === "glisse") && choisi && !attente) choisir(null); coinsP.voir(v); boutonPhoto(); if (v === "glisse") balayer(); }
  $("#terPhoto").onclick = () => $("#terFichier").click();
  $("#terFichier").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) { $("#terrainDlg").close(); if (choisi) choisir(null); coinsP.choisirPhoto(f); } });
  const ciel = creerCiel({ $, esc, m2, ouvrirDlg: app.ouvrirDlg, poserVue: (x) => { if (choisi) choisir(null); coinsP.poserVue(x); } });
  $("#terCiel").onclick = () => { $("#terrainDlg").close(); ciel.ouvrir(); };
  $("#terCielVide").onclick = () => ciel.ouvrir(); $("#terAutre").onclick = () => { $("#terrainDlg").close(); app.nouveauPotager(); };
  $("#terSansPhoto").onclick = () => { coinsP.retirer(); $("#terSansPhoto").hidden = true; app.info("Photo retirée ✔"); };
  $("#terRecaler").onclick = () => { $("#terrainDlg").close(); if (choisi) choisir(null); coinsP.recaler(); };
  $("#terCoins").onclick = () => { $("#terrainDlg").close(); choisir(null); app.versJardin(); coinsP.ouvrir(null); toutVoir(true); };
  /* ---------- Taille du terrain ---------- */
  let formeT = "rect"; // la forme choisie dans la fenêtre ; « libre » : celle qui est déjà tracée
  $("#terFormes").innerHTML = Object.entries(FORMES_TERRAIN).map(([c, [n, F]]) => `<button type="button" data-forme="${c}"><svg viewBox="-2 -2 36 28" aria-hidden="true"><polygon points="${F.map(([x, y]) => [x * 32, y * 24].join()).join(" ")}"/></svg>${n}</button>`).join("");
  const montrerForme = (c) => { formeT = c; for (const b of $("#terFormes").children) b.setAttribute("aria-pressed", b.dataset.forme === c); $("#terAide").hidden = c === "rect" || c === "libre"; };
  $("#terFormes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) montrerForme(b.dataset.forme); });
  function ouvrirTerrain(neuf) { const t = S().terrain; neuf ||= !t && !S().exemple && S().planches.every((p) => !Object.keys(p.cases).length); $("#terDebut").innerHTML = app.optionsDebut(S().debut || (neuf ? app.ceMois() : "")); $("#terL").value = t ? t.l / 100 : ""; $("#terW").value = t ? t.w / 100 : ""; $("#terTitre").textContent = t ? "Mon terrain" : "Quelle taille fait votre terrain ?"; $("#terOk").textContent = t ? "Valider" : "Créer mon jardin"; $("#terErreur").hidden = true; montrerForme(t?.pts ? "libre" : "rect"); $("#terCoins").hidden = $("#terAutre").hidden = !t || !!S().exemple; $("#terSansPhoto").hidden = $("#terRecaler").hidden = !coinsP.aPhoto(); }
  $("#btnTerrain").onclick = () => { ouvrirTerrain(); app.ouvrirDlg("#terrainDlg"); };
  $("#terCreer").onclick = () => $("#btnTerrain").onclick();
  $("#terrainForm").addEventListener("submit", (e) => {
    e.preventDefault(); const L = parseFloat($("#terL").value.replace(",", ".")), W = parseFloat($("#terW").value.replace(",", "."));
    if (!(L >= 2 && L <= PLAN_MAX / 100 && W >= 2 && W <= PLAN_MAX / 100)) { $("#terErreur").textContent = "Indiquez deux nombres entre 2 et 200 mètres."; $("#terErreur").hidden = false; return; }
    $("#terErreur").hidden = true; app.memo(); const s = S(); const neuve = formeT !== "rect" && formeT !== "libre"; if (formeT === "rect" && s.terrain) delete s.terrain.pts; mettreTerrain(L * 100, W * 100, neuve ? formeT : ""); if ($("#terDebut").value) s.debut = $("#terDebut").value; else delete s.debut;
    $("#terrainDlg").close(); vue = null; app.versJardin(); if (neuve) { coinsP.ouvrir(null); toutVoir(true); } // on ajuste les coins tout de suite
  });
  $("#terFermer").onclick = () => $("#terrainDlg").close();

  // La carte occupe tout ce qui reste de l'écran. Clavier ouvert : on n'y touche pas. Sur iPhone, innerHeight reste raccourci un moment
  // après la fermeture du clavier : on prend la plus grande des deux hauteurs, et on remesure une fois le clavier parti.
  const saisie = () => panneau.contains(document.activeElement) && document.activeElement.matches("input");
  function ajuster() {
    const E = Math.max(innerHeight, document.documentElement.clientHeight);
    if (!saisie()) boite.style.height = Math.max(E < 500 ? 170 : 330, E - boite.getBoundingClientRect().top - scrollY - (innerWidth > 820 && E > 500 ? 24 : 0)) + "px";
    serrer();
  }
  const surPlanOuvert = () => document.body.dataset.vue === "plan" && document.body.dataset.plan === "jardin";
  for (const x of ["gesturestart", "gesturechange"]) document.addEventListener(x, (e) => e.preventDefault(), { passive: false }); // Safari : deux doigts ne grossissent pas la page
  let tAjuste = 0;
  const ajusterBientot = () => { clearTimeout(tAjuste); tAjuste = setTimeout(() => { if (!S().terrain || !boite.offsetParent || saisie()) return; ajuster(); if (mesurer()) dessinerBientot(); }, 350); };
  panneau.addEventListener("focusout", ajusterBientot); window.visualViewport?.addEventListener("resize", ajusterBientot);

  function rendre() {
    const t = S().terrain; $("#terrainVide").hidden = !!t;
    if (!t) { choisi = attente = saison = null; vue = null; document.body.classList.remove("epure"); return; }
    if (!pince) { const a = ((S().sens || 0) * Math.PI) / 180; if (Math.abs(a - ang) > 0.01) { ang = a; vue = null; } angI = ang; boussole(); }
    preparer();
    if (!surPlanOuvert()) return;
    rendrePanneau();
   
    ajuster();
    const l = LW, k = grand.matches; mesurer(); if (l !== LW || k !== cote) vue = null; cote = k; // écran tourné : on recadre
    boutonPhoto(); dessinerBientot();
  }
  document.fonts?.ready.then(dessinerBientot);
  function versZone(z) { if (!S().terrain || !mesurer()) return; const v = visible(), c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang)); vue = { k: Math.min(2, (LW - v.gauche - 16) / (z.l * c + z.w * s), (LH - v.haut - v.bas) / (z.l * s + z.w * c)), x: z.x + z.l / 2, y: z.y + z.w / 2 }; vue.k = Math.max(vue.k, zoomTout()); decaler(-v.gauche / 2, -(v.haut - v.bas) / 2); dessinerBientot(); }
  const cadreDe = (o) => { const c = cadre(o); return [c.x1, c.y1, c.x2, c.y2]; };
  return { cadreDe, contient, versZone, attendPhoto: () => !!S().calque && !coinsP.chargee(), parLeCiel: ciel.ouvrir, aCetteAdresse: ciel.ouvrirA, reconnaitre: ciel.reconnaitre, poserVus: coinsP.poserVus, passages, vignette, poserObjet: (o) => placeLogique(o, true), image, photosPretes, placer: placerTout, sensVu, dessinPlanche: dessinDroit, poserPres, recopier, regler, dansLaSerre, agencerSerre, contour: () => S().terrain?.pts, tourDuTerrain, tailleDite, choisi: () => choisi || "", nouvelObjet, placerObjet, mettreTerrain, nomType, reperes, nomDe: (o) => o.nom || espece(o) || T(o).nom, ouvrir: (o) => { if (trouver(o.id)) choisir(o); }, rendre, preparer, viser, toutVoir, recadrer() { vue = null; dessinerBientot(); }, demanderTaille: () => { ouvrirTerrain(true); app.ouvrirDlg("#terrainDlg"); }, enAttente: () => !!attente, abandonner: () => { if (!attente) return false; choisir(null); return true; }, essais: { lot: () => lot && [...lot], choisir, ecran, tous, passages, vue: () => vue, choisi: () => choisi, dessiner, placer } };
}
