"use strict";
{
/* ---------- Réglages de base ---------- */
const mobile = matchMedia("(max-width: 820px)");
const PAS = 4; // carrés par mètre : le plan est une grille de 25 cm
const CASE_M2 = 1 / (PAS * PAS);
const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const MOIS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const CLE = "planif-potager-v2";
const $ = (s) => document.querySelector(s);
const fmt = (n, d = 0) => n.toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });
// Une estimation, lisible même toute petite : une seule case de mâche donne 40 g et 70 centimes.
const kgEst = (k) => (k > 0.0005 && k < 0.995 ? fmt(Math.max(5, Math.round(k * 200) * 5)) + " g" : fmt(k, k ? 1 : 0) + " kg");
const eurEst = (e) => fmt(e, e > 0.004 && e < 0.995 ? 2 : 0);
const kgBandeau = (k) => (k > 0.004 && k < 0.995 ? fmt(k, 2) : k < 9.95 ? (Math.round(k * 10) / 10).toLocaleString("fr-FR") : fmt(k));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
// Photos détourées (img/<id>.webp) ; les autres cultures gardent leur emoji.
const PHOTOS = new Set(["ail", "aubergine", "betterave", "blette", "chou-fleur", "concombre", "courge", "courgette", "echalote", "haricot", "laitue", "pdt", "pois", "poivron", "tomate",
  ...CREDITS.map((c) => c.id)]);
const ico = (c) => (PHOTOS.has(c.idb) ? `<img src="img/${c.idb}.webp" alt="" draggable="false">` : c.e);

/* ---------- État : planches de cases, chaque case = id de culture ---------- */
const premiereVisite = !charger();
/* L'adresse écrite sur la page de présentation (../mister-potager/adresse.js) : lue une fois, puis effacée. Jamais enregistrée avec le potager. */
let adresse = null;
try { const k = "planif-potager-adresse", a = JSON.parse(sessionStorage.getItem(k)); sessionStorage.removeItem(k); if (a && Math.abs(a.lon) <= 180 && Math.abs(a.lat) <= 90 && Date.now() - a.t < 6e5) adresse = a; } catch { /* rien */ }
let S = charger() || exemple();
let duo = "", duoDe = ""; // légume associé à celui qu'on plante, et celui pour lequel on l'a choisi
let choix = ""; // culture à planter, ou "" : toucher le plan sélectionne
let ouverte = null; // planche ouverte depuis le jardin
let peint = false;

function exemple() {
  const s = { pid: Date.now(), climat: "par", grille: 25, exemple: true, planches: [], terrain: { l: 1400, w: 1150 } };
  // Chaque bloc : culture, première colonne, première ligne, longueur, largeur (en carrés de 25 cm).
  const P = (nom, cols, blocs) => {
    const p = { id: uid(), nom, cols, rows: 4, cases: {} };
    for (const [id, c, r, w, h] of blocs) for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) p.cases[i + "," + j] = id;
    s.planches.push(p);
  };
  P("Planche 1", 16, [["tomate", 0, 0, 12, 2], ["poivron", 12, 0, 4, 2], ["basilic", 0, 2, 6, 2], ["carotte", 6, 2, 4, 2], ["aubergine", 10, 2, 6, 2]]);
  P("Planche 2", 16, [["carotte", 0, 0, 8, 2], ["laitue", 8, 0, 4, 2], ["betterave", 12, 0, 4, 4], ["oignon", 0, 2, 8, 2], ["radis", 8, 2, 4, 2]]);
  P("Planche 3", 16, [["haricot", 0, 0, 6, 4], ["courgette", 6, 0, 4, 4], ["courge", 10, 0, 6, 4]]);
  P("Carré d'hiver", 8, [["poireau", 0, 0, 8, 2], ["chou", 0, 2, 8, 2]]);
  // Le jardin autour, en centimètres : centre x, y puis longueur, largeur.
  [[1040, 210], [1000, 560], [1000, 720], [900, 880]].forEach(([x, y], i) => Object.assign(s.planches[i], { x, y, rot: 0 }));
  s.planches[0].serre = s.planches[0].abri = true;
  s.objets = [["maison", 400, 230, 720, 400, "tuile", "Maison"], ["terrasse", 400, 505, 500, 150, "dalles"], ["allee", 700, 810, 100, 460, "beton"], ["serre", 1040, 210, 600, 260],
    ["arbre", 210, 840, 340, 340, "fruitier", "Pommier"], ["arbre", 480, 930, 220, 220, "fruitier", "Prunier"], ["haie", 700, 1105, 1380, 70], ["compost", 1090, 890, 100, 100], ["eau", 70, 480, 80, 80]]
    .map(([type, x, y, l, w, aspect, nom]) => ({ id: uid(), type, x, y, l, w, rot: 0, aspect, nom }));
  return s;
}
// « Planche 9 » : toujours au-dessus du plus grand numéro déjà donné, pour que chaque nom désigne une seule planche.
function nomLibre(mot, liste = S.planches) {
  const n = liste.map((p) => +(new RegExp("^" + mot + " (\\d{1,4})$", "i").exec(p.nom.trim())?.[1] || 0));
  return mot + " " + (Math.max(0, ...n) + 1);
}
// Remet d'équerre des données lues (navigateur ou fichier) : tout ce qui est inattendu est écarté.
function nettoyer(s) {
  if (!s || !Array.isArray(s.planches)) return null;
  const ent = (v, max) => Math.max(1, Math.min(max, Math.round(v) || 1));
  const jour = /^\d{4}-\d{2}-\d{2}$/;
  const fin = s.grille === 25, k = fin ? 1 : 2; // avant la v24, une case faisait 50 cm
  const J = nettoyerJardin(s);
  const cases = (l) => Object.fromEntries(Object.entries(l || {}).map(([k, v]) => [k, v && typeof v === "object" ? v.p : v]).filter(([k, v]) => /^\d+,\d+$/.test(k) && connue(v)));
  const net = {
    ...(s.an > 2000 && s.an < 2200 ? { an: Math.round(s.an) } : {}), ...(/^20\d\d-(0[1-9]|1[0-2])$/.test(s.debut) ? { debut: s.debut } : {}), pid: s.pid > 0 ? Math.round(s.pid) : Date.now(), ...(s.titre ? { titre: String(s.titre).slice(0, 30) } : {}), grille: 25, terrain: J.terrain, objets: J.objets, ...(typeof s.nord === "number" && Number.isFinite(s.nord) ? { nord: ((Math.round(s.nord) % 360) + 360) % 360 } : {}), ...(Number.isFinite(+s.sens) && Math.round(s.sens) % 360 ? { sens: Math.round(s.sens) % 360 } : {}),
    ...(J.calque ? { calque: J.calque } : {}), ...(nettoyerEau(s.eau) ? { eau: nettoyerEau(s.eau) } : {}), ...(nettoyerLieu(s.lieu) ? { lieu: nettoyerLieu(s.lieu) } : {}), climat: ["string", "number"].includes(typeof s.climat) ? s.climat : "par",
    planches: s.planches.filter((p) => p && typeof p === "object").map((p) => ({
      id: uid(), nom: String(p.nom || "Planche").slice(0, 40), cols: ent(p.cols * k, 120), rows: ent(p.rows * k, 40), serre: !!p.serre, ...(p.rond ? { rond: true, rows: ent(p.cols * k, 40), cols: ent(p.cols * k, 40) } : {}), ...J.place(p), ...(p.bac && !p.rond ? { bac: true } : {}), ...(p.modele ? { modele: true } : {}), ...((p.bac || p.rond) && p.pieds ? { pieds: true } : {}), ...((p.bac || p.rond) && profBac(p.prof) ? { prof: profBac(p.prof) } : {}), ...(p.abri ? { abri: true } : {}), ...(nettoyerProtec(p.protec).length ? { protec: nettoyerProtec(p.protec) } : {}), ...(p.note ? { note: String(p.note).slice(0, 1000) } : {}), ...(Array.isArray(p.tu) && p.tu.length ? { tu: p.tu.slice(-60).map((x) => String(x).slice(0, 200)) } : {}), ...(Object.hasOwn(EXPOS, p.expo) ? { expo: p.expo } : {}), ...(nettoyerSol(p.sol) ? { sol: nettoyerSol(p.sol) } : {}),
      // v1 : une case était un objet { p: culture }
      cases: cases(p.cases), ...(p.sous && typeof p.sous === "object" && Object.keys(cases(p.sous)).length ? { sous: cases(p.sous) } : {}), ...(p.apres && typeof p.apres === "object" && Object.keys(cases(p.apres)).length ? { apres: cases(p.apres) } : {}), ...(p.suiv && typeof p.suiv === "object" ? { suiv: cases(p.suiv) } : {}),
      ...(Array.isArray(p.hist) && p.hist.length ? { hist: p.hist.filter((h) => h && h.an > 2000 && h.an < 2200).slice(0, 5).map((h) => ({ an: Math.round(h.an), cases: cases(h.cases), ...(h.apres ? { apres: cases(h.apres) } : {}) })) } : {}),
    })),
    recoltes: (Array.isArray(s.recoltes) ? s.recoltes : []).filter((r) => r && Object.hasOwn(CULTURE, r.c) && !CULTURE[r.c].variete && r.g > 0 && jour.test(r.d)).map((r) => ({ id: uid(), c: r.c, g: +r.g, d: r.d, ...(r.n > 0 ? { n: Math.min(999, Math.round(r.n)) } : {}), ...(r.v && nomVariete(r.v) ? { v: nomVariete(r.v) } : {}) })),
    ...(Array.isArray(s.depenses) && s.depenses.length ? { depenses: nettoyerDepenses(s.depenses, uid) } : {}),
    ...(nettoyerJeu(s.jeu) ? { jeu: nettoyerJeu(s.jeu) } : {}),
    ...(Array.isArray(s.journal) ? { journal: nettoyerJournal(s.journal) } : {}),
    notes: (Array.isArray(s.notes) ? s.notes : []).filter((n) => n && n.t && jour.test(n.d)).map((n) => ({ id: uid(), t: String(n.t).slice(0, 1000), d: n.d })),
    faits: Object.fromEntries(Object.entries(s.faits || {}).filter(([k, v]) => jour.test(v))),
  };
  // deux planches du même numéro (possible jusqu'à la v33) : la plus récente en reçoit un nouveau
  net.planches.forEach((p, i) => { const m = /^(planche|bac) \d+$/i.exec(p.nom.trim()); if (m && net.planches.slice(0, i).some((q) => q.nom.trim().toLowerCase() === p.nom.trim().toLowerCase())) p.nom = nomLibre(m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), net.planches); });
  if (!fin) net.planches.forEach(affiner);
  if (s.exemple) net.exemple = true;
  return net;
}
// Ancien plan en cases de 50 cm : chaque case devient quatre carrés de 25 cm. Là où des gros légumes
// étaient trop serrés, on garde ceux qui tiennent à leur vraie taille et on libère la bande restante.
function affiner(p) {
  const fines = {};
  for (const [k, id] of Object.entries(p.cases)) {
    const [r, c] = k.split(",").map(Number);
    for (const i of [0, 1]) for (const j of [0, 1]) fines[(2 * r + i) + "," + (2 * c + j)] = id;
  }
  p.cases = fines;
  const liste = plants(p), entiers = new Set(liste.filter((t) => !t.etroit).map((t) => t.id));
  for (const t of liste) if (t.etroit && entiers.has(t.id)) for (const k of casesDe(t)) delete p.cases[k];
}
function charger() {
  try {
    for (const cle of [CLE, "planif-potager-v1"]) {
      const brut = localStorage.getItem(cle), lu = JSON.parse(brut);
      // Copie de secours du plan d'origine avant de le convertir à la grille de 25 cm.
      if (lu && lu.grille !== 25 && !localStorage.getItem("planif-potager-avant-v24")) localStorage.setItem("planif-potager-avant-v24", brut);
      const s = nettoyer(lu);
      if (s) return s;
    }
  } catch { /* stockage indisponible ou illisible */ }
  return null;
}
let alerteStockage = false;
function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); }
  catch { if (!alerteStockage) { alerteStockage = true; setTimeout(() => info("Attention : ce navigateur n'enregistre pas votre potager (navigation privée ?)."), 300); } }
}
const planVide = () => ({ pid: S.pid, ...(S.titre ? { titre: S.titre } : {}), climat: S.climat, ...(S.debut && !S.exemple ? { debut: S.debut } : {}), grille: 25, recoltes: S.recoltes || [], ...(S.depenses ? { depenses: S.depenses } : {}), notes: S.notes || [], ...(S.journal && !S.exemple ? { journal: S.journal } : {}), ...jeuGarde(S), faits: {}, terrain: null, objets: [], planches: [{ id: uid(), nom: "Planche 1", cols: 16, rows: 4, cases: {} }] });

/* ---------- Climats de France ----------
   Les dates de chaque légume sont dans data.js (DATES). gel, gelA : dernières et premières gelées, relevés de Météo-France
   1996-2025 (docs/SOURCES.md), « parfois » : une année sur dix, dans les coins les plus froids.
   dP, dA : écart des gelées de printemps et d'automne, en mois, avec le Bassin parisien (protections contre le froid).
   ete : été trop chaud pour salades et épinards ; hiver : doux, normal ou rude ;
   f : facteur de rendement des légumes d'été ; abri : légumes d'été à cultiver sous serre ou tunnel. */
const ZONES = [
  { id: "med", nom: "Méditerranéen", ou: "Provence, Languedoc, Roussillon, Côte d'Azur, Corse", gel: "mi-mars, parfois mi-avril", gelA: "fin novembre, parfois début novembre", dP: -0.75, dA: 0.75, ete: true, hiver: "doux", f: 1.15, abri: [] },
  { id: "atl", nom: "Littoral atlantique", ou: "Pays basque, Landes, Charente-Maritime, Vendée, sud Bretagne", gel: "fin mars, parfois début mai", gelA: "mi-novembre, parfois fin octobre", dP: -0.5, dA: 0.5, ete: false, hiver: "doux", f: 1, abri: [] },
  { id: "so", nom: "Sud-Ouest", ou: "Gironde, Toulouse, Gers, Lot-et-Garonne, Périgord", gel: "début avril, parfois début mai", gelA: "début novembre, parfois mi-octobre", dP: -0.5, dA: 0.25, ete: true, hiver: "normal", f: 1.1, abri: [] },
  { id: "rhone", nom: "Vallée du Rhône", ou: "Drôme, Ardèche, Lyon, plaine de l'Isère", gel: "début avril, parfois début mai", gelA: "début novembre, parfois mi-octobre", dP: -0.25, dA: 0, ete: true, hiver: "normal", f: 1.1, abri: [] },
  { id: "oce", nom: "Océanique", ou: "Bretagne, Normandie, Pays de la Loire, Nord, Picardie", gel: "mi-avril, parfois mi-mai", gelA: "mi-novembre, parfois mi-octobre", dP: 0, dA: 0.25, ete: false, hiver: "normal", f: 0.85, abri: ["melon"] },
  { id: "par", nom: "Bassin parisien et Centre", ou: "Île-de-France, Centre-Val de Loire, Poitou, Limousin, Saône, Loire, Aveyron", gel: "mi-avril, parfois mi-mai", gelA: "début novembre, parfois mi-octobre", dP: 0, dA: 0, ete: false, hiver: "normal", f: 1, abri: [] },
  { id: "cont", nom: "Semi-continental", ou: "Alsace, Lorraine, Champagne, Bourgogne, Franche-Comté", gel: "mi-avril, parfois mi-mai", gelA: "fin octobre, parfois début octobre", dP: 0.25, dA: -0.25, ete: false, hiver: "rude", f: 1, abri: [] },
  { id: "mont", nom: "Moyenne montagne (500-1000 m)", ou: "Massif central, Jura, Vosges, piémonts alpins et pyrénéens", gel: "fin avril, parfois fin mai", gelA: "fin octobre, parfois début octobre", dP: 0.5, dA: -0.5, ete: false, hiver: "rude", f: 0.8, abri: ["aubergine", "poivron", "melon"] },
  { id: "haut", nom: "Haute montagne (> 1000 m)", ou: "Alpes, Pyrénées, hauts plateaux", gel: "début mai, parfois mi-juin", gelA: "mi-octobre, parfois mi-septembre", dP: 1, dA: -1, ete: false, hiver: "rude", f: 0.6, abri: ["aubergine", "poivron", "melon", "tomate", "concombre", "courge", "mais", "basilic"] },
];
// Les anciennes versions gardaient un simple décalage chiffré.
const zone = () => ZONES.find((z) => z.id === S.climat) || ZONES.find((z) => z.id === ({ "-0.5": "so", "0": "par", "0.5": "cont", "1": "mont" }[String(S.climat)])) || ZONES[5];
// Légumes d'été, tués par le gel : jamais dehors avant la fin des gelées.
const ETE = new Set(["tomate", "aubergine", "poivron", "courgette", "concombre", "courge", "melon", "haricot", "mais", "basilic", "capucine"]);
// Légumes qui montent en graine ou brûlent en plein été dans le Sud.
const FRAIS = new Set(["laitue", "epinard", "radis", "roquette", "pois"]);
// Sous serre ou tunnel non chauffé : +40 % de rendement pour les légumes d'été, plus besoin du conseil « sous abri » (dates : sousSerre).
function zoneS(serre) {
  const z = zone();
  if (!serre) return z;
  return { ...z, f: z.f * 1.4, abri: [] };
}
const rendement = (c, serre) => c.rdt * (ETE.has(c.idb) ? zoneS(serre).f : 1);
const abri = (c, serre) => zoneS(serre).abri.includes(c.idb);
const nomL = (l) => esc(l.c.nom) + (l.serre ? ' <em class="tag-serre">serre</em>' : "") + (l.c.lien ? ` <em class="tag-suite">${apres.etiquette(l.c)}</em>` : "");

/* ---------- Calendrier adapté au climat ---------- */
// Segments [début, fin[ sur l'axe 0-12 (0 = 1er janvier) pour une action (sa, sd, pl, re), lus dans DATES puis nuancés :
// climats qui partagent une colonne, et culture sous serre ou tunnel non chauffé.
const RESEME = new Set(["laitue", "epinard", "radis", "roquette", "mache", "navet"]); // semés à l'automne : sous serre, semis et récolte glissent d'un mois
const CHALEUR = new Set(["tomate", "aubergine", "poivron", "melon", "mais"]); // mûrissent plus tard quand l'été est frais
function nuance(c, action, [a, b], z) {
  const ete = ETE.has(c.idb), re = action === "re";
  // Vallée du Rhône : même fin des gelées que le Sud-Ouest, mais fin d'hiver plus froide.
  if (z.id === "rhone" && !ete && action !== "sa" && a < (re ? 5.5 : 3)) return [Math.min(a + 0.5, b - 0.5), b];
  if (z.id === "oce" && re) { if (CHALEUR.has(c.idb)) return [a + 0.5, b]; if (!ete && b > 9 && b < 12) return [a, b + 0.5]; }
  return [a, b];
}
function sousSerre(c, action, [a, b], z) {
  const reseme = RESEME.has(c.idb), ete = ETE.has(c.idb);
  if (c.idb === "fraisier" || (action !== "re" && a >= 9 && !reseme)) return [a, b];
  if (reseme && a >= (action === "re" ? 7.5 : 6)) return [a + 1, b + 1];
  // Dans l'Est et en montagne, une bâche seule n'arrête pas les fortes gelées tardives : on n'avance que de quinze jours.
  const avance = (ete ? COLONNES[z.id] > 2 : COLONNES[z.id] < 2 && action === "re") ? 0.5 : 1; // au sud, on sème déjà tôt dehors
  if (action !== "re") return [Math.max(action === "sa" ? 0 : 1, a - avance), reseme && b >= 7 ? b + 1 : Math.max(b - 0.5, a)];
  if (a >= 8) return [ete ? a - 0.5 : a, b + 0.5];
  return [a - avance, b + (b >= 8 ? 0.5 : -0.5)];
}
function calSeg(c, action, serre) {
  const z = zone(); let L = (c[action] || [])[COLONNES[z.id]] || [];
  const possible = (x) => !(action === "sd" && z.id === "rhone" && x[0] >= 9 && ["pois", "feve"].includes(c.idb)); // pas de semis d'avant l'hiver dans le Rhône
  // Littoral atlantique : étés assez doux pour semer et couper des salades sans arrêt.
  if (z.id === "atl" && c.idb === "laitue" && action !== "sa" && !serre) L = [[L[0][0], L[L.length - 1][1]]];
  L = L.filter(possible).map((x) => nuance(c, action, x, z));
  if (serre) {
    L = L.map((x) => sousSerre(c, action, x, z));
    const r = action === "re" ? 1 : 0; // trop chaud sous la bâche : rien à semer de la mi-juin à la fin août
    if (FRAIS.has(c.idb)) L = L.flatMap(([a, b]) => (b <= 5.5 + r || a >= 8 + r / 2 ? [[a, b]] : [[a, 5.5 + r], [8 + r / 2, b]]).filter(([x, y]) => y - x > 0.6));
  }
  return recolle(L.filter(([a, b]) => b - a > 0.2)).flatMap(([a, b]) => (b > 12 ? [[a, 12], [0, Math.min(b - 12, a)]] : [[a, b]])).sort((x, y) => x[0] - y[0]);
}
// sa : semis au chaud (en godets, à l'intérieur) ; sd : semis en place ; sem : les deux réunis.
const calPlein = (c, serre) => { if (c.lien) return apres.calendrier(c, serre); const [sa, sd, pla, rec] = ["sa", "sd", "pl", "re"].map((k) => calSeg(c, k, serre)); return { sa, sd, sem: recolle([...sa, ...sd]), pla, rec }; };
/* ---------- Démarrage du potager ----------
   S.debut = "AAAA-MM" ; absent : le potager existe depuis longtemps. La première année, on ne sème, ne plante et ne récolte
   que ce qui est possible depuis ce mois-là. Les années suivantes, tout redevient normal. */
const avantDebut = () => !!S.debut && isoJour().slice(0, 7) < S.debut;
// Position du démarrage par rapport au 1er janvier de l'année `an`, en mois (négatif : une année d'avant).
const posDebut = (an) => { const [y, m] = S.debut.split("-").map(Number); return (y - an) * 12 + m - 1; };
const debutLong = (d) => { const [y, m] = d.split("-").map(Number); return `${MOIS_LONG[m - 1]} ${y}`; };
// Recolle les morceaux : ceux qui se touchent, et celui qui passe le Nouvel An (il finit alors après 12).
function recolle(segs, tour) {
  const s = segs.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < s.length; i++) if (s[i][0] <= s[i - 1][1] + 0.01) { s[i - 1][1] = Math.max(s[i - 1][1], s[i][1]); s.splice(i--, 1); }
  if (tour && s.length > 1 && s[0][0] <= 0.01 && s[s.length - 1][1] >= 11.99) { const d = s.shift(); s[s.length - 1][1] = 12 + d[1]; }
  return s;
}
const couper = (segs, a, b) => segs.map(([x, y]) => [Math.max(x, a), Math.min(y, b)]).filter(([x, y]) => y - x > 0.15);
function cal(c, serre, an = anPlan()) {
  const C = calPlein(c, serre), x0 = S.debut ? posDebut(an) : -99; if (x0 <= -12) return C;
  const mises = [...recolle(C.pla, true), ...recolle(C.sd, true)], R = recolle(C.rec, true), rec = [];
  // Première récolte possible après chaque plantation faite depuis le démarrage : même délai qu'en saison normale.
  const pretes = mises.flatMap(([p, q]) => { const t = R.flatMap(([a]) => [a, a + 12, a + 24]).filter((a) => a >= p + 0.7); return t.length ? [-12, 0].filter((k) => q + k > x0 + 0.15).map((k) => Math.max(p + k, x0) + Math.min(...t) - p) : []; });
  for (const [a, b] of R) for (const k of [-12, 0]) { const t = pretes.filter((x) => x < b + k - 0.2); if (t.length) rec.push([Math.max(a + k, Math.min(...t)), b + k]); else if (!AU_FIL.has(c.idb)) for (const x of pretes) if (x >= a + k && x <= b + k + 1) { rec.push([x, x + 0.7]); break; } } // planté tard : récolté un peu après la saison
  const sa = couper(C.sa, avantDebut() ? x0 - 3 : x0, 12), sd = couper(C.sd, x0, 12);
  return { sa, sd, sem: recolle([...sa, ...sd]), pla: couper(C.pla, x0, 12), rec: couper(recolle(rec), 0, 12) };
}
const calAuj = (c, serre) => cal(c, serre, auj().getFullYear());
// Cueillis au fil des semaines : une saison raccourcie donne moins. Les autres (choux, racines…) donnent leur récolte entière, plus tard.
const AU_FIL = new Set(["tomate", "aubergine", "poivron", "courgette", "concombre", "melon", "haricot", "basilic", "fraisier", "laitue", "epinard", "radis", "roquette", "persil", "blette", "aneth"]);
function part(c, serre) { return partAn(c, serre) * (c.lien ? apres.reste(c, serre) : 1); }
function partAn(c, serre) {
  if (!S.debut || posDebut(anPlan()) <= -12) return 1;
  const n = (l) => l.reduce((a, [x, y]) => a + y - x, 0), t = n(calPlein(c, serre).rec), v = n(cal(c, serre).rec); return !t ? 1 : AU_FIL.has(c.idb) ? Math.min(1, v / t) : v ? 1 : 0;
}
// Démarré trop tard pour ce légume cette année : plus rien à semer, à planter ni à récolter.
const tropTard = (c, serre) => { if (!S.debut) return false; const C = cal(c, serre); return !C.sd.length && !C.pla.length && !C.rec.length; };
function optionsDebut(v) {
  const d = new Date(), L = []; for (let i = -12; i <= 12; i++) { const x = new Date(d.getFullYear(), d.getMonth() + i, 1); L.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`); }
  if (v && !L.includes(v)) { L.push(v); L.sort(); }
  return `<option value="">Il y a plus d'un an</option>` + L.map((m) => { const t = debutLong(m); return `<option value="${m}"${m === v ? " selected" : ""}>${t[0].toUpperCase() + t.slice(1)}</option>`; }).join("");
}
const ceMois = () => isoJour().slice(0, 7);
const demarrage = { optionsDebut, ceMois, debutLong, tropTard, posDebut, part }; // pour les autres fichiers
function poids(segs) {
  const w = new Array(12).fill(0);
  for (const [a, b] of segs) for (let i = 0; i < 12; i++) w[i] += Math.max(0, Math.min(b, i + 1) - Math.max(a, i));
  return w;
}
// À la quinzaine près : « mi-mai → mi-juin », « avril → mai » (mois entiers), « début mai », « fin mai ».
function periode(segs) {
  const s = segs.map(([a, b]) => { const d = Math.round(a * 2) / 2; return [d, Math.max(d + 0.5, Math.round(b * 2) / 2)]; }).sort((a, b) => a[0] - b[0]);
  if (!s.length) return "—";
  for (let i = 1; i < s.length; i++) if (s[i][0] <= s[i - 1][1]) { s[i - 1][1] = Math.max(s[i - 1][1], s[i][1]); s.splice(i--, 1); }
  if (s.length > 1 && s[0][0] <= 0 && s[s.length - 1][1] >= 12) { const p = s.shift(); s[s.length - 1][1] = p[1] + 12; }
  const nom = (i) => MOIS_LONG[((i % 12) + 12) % 12];
  return s.map(([a, b]) => {
    const d = Math.floor(a), f = Math.ceil(b) - 1, md = a > d, mf = b < f + 1;
    if (d === f) return (md ? "fin " : mf ? "début " : "") + nom(d);
    return `${md ? "mi-" : ""}${nom(d)} → ${mf ? "mi-" : ""}${nom(f)}`;
  }).join(", ");
}
// Dans un mois donné, le geste ne commence ou ne finit parfois qu'au milieu : le dire évite de planter trop tôt.
function moitie(segs, m) {
  const x = segs.map(([a, b]) => [Math.max(a, m), Math.min(b, m + 1)]).filter(([a, b]) => b - a > 0.1); if (!x.length) return "";
  return Math.min(...x.map(([a]) => a)) > m + 0.3 ? "après le 15" : Math.max(...x.map(([, b]) => b)) < m + 0.7 ? "avant le 15" : "";
}

/* ---------- Calculs ---------- */
function casesValides(p) {
  return Object.entries(p.cases).filter(([k, id]) => { const [r, c] = k.split(",").map(Number); return r < p.rows && c < p.cols && !hors(p, r, c) && CULTURE[id]; });
}
// Bac rond : les carrés dont le centre tombe hors du cercle n'existent pas.
function hors(p, r, c) { const n = p.cols / 2; return !!p.rond && Math.hypot(r + 0.5 - n, c + 0.5 - n) > n; }
function surface(p) { let n = 0; for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) if (!hors(p, r, c)) n++; return n; }
/* ---------- Place réelle des plants ----------
   Le plan est enregistré carré par carré (25 cm). Un gros légume (`place`) couvre plusieurs carrés ;
   les autres se posent carré par carré, avec `par` plants dans chacun.
   `sous` : les petits légumes associés, au pied d'un gros plant ; mêmes clés que `cases`. */
// (Des `function`, pas des `const` : la conversion des anciens plans s'en sert dès le chargement.)
// bloc : pour ranger tout un potager, les petits légumes vont par 50 × 50 cm.
function placeDe(c, bloc) { return c.place || (bloc ? [2, 2] : [1, 1]); }
function emprise(c, bloc) { return placeDe(c, bloc)[0] * placeDe(c, bloc)[1]; }
const nbPlants = (c, carres) => (c.place ? 1 : c.par * carres);
// Forme du plant, pliée à la taille de la planche.
function forme(c, p, bloc) {
  const A = emprise(c, bloc);
  let h = Math.min(placeDe(c, bloc)[1], p.rows), w = Math.min(Math.ceil(A / h), p.cols);
  if (w * h < A) h = Math.min(Math.ceil(A / w), p.rows);
  if (p.rond) { // la plus grande place qui tient dans le cercle
    const tient = (i, j) => { for (let r = 0; r + j <= p.rows; r++) for (let c = 0; c + i <= p.cols; c++) if (!hors(p, r, c) && !hors(p, r, c + i - 1) && !hors(p, r + j - 1, c) && !hors(p, r + j - 1, c + i - 1)) return true; return false; };
    let m = null;
    for (let i = 1; i <= w * h; i++) for (let j = 1; i * j <= w * h; j++) if (tient(i, j) && (!m || i * j > m[0] * m[1] || (i * j === m[0] * m[1] && Math.abs(i - j) < Math.abs(m[0] - m[1])))) m = [i, j];
    if (!tient(w, h)) return m || [1, 1];
  }
  return [w, h];
}
// Découpe la planche en plants : { id, r, c, w, h, etroit }.
function plants(p, bloc) {
  const vus = new Set(), out = [];
  const libre = (id, r, c, w, h) => {
    if (r + h > p.rows || c + w > p.cols) return false;
    for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) if (hors(p, i, j) || vus.has(i + "," + j) || p.cases[i + "," + j] !== id) return false;
    return true;
  };
  for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
    const id = p.cases[r + "," + c], cu = CULTURE[id];
    if (!cu || hors(p, r, c) || vus.has(r + "," + c)) continue;
    const A = emprise(cu, bloc);
    let t = [1, 1];
    if (A > 1) {
      const [w, h] = forme(cu, p, bloc), essais = [];
      for (let i = 1; i <= A; i++) for (let j = 1; i * j <= A; j++) essais.push([i, j]);
      essais.sort((a, b) => b[0] * b[1] - a[0] * a[1] || Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1]));
      t = [[w, h], ...essais].find(([i, j]) => libre(id, r, c, i, j));
    }
    for (let i = r; i < r + t[1]; i++) for (let j = c; j < c + t[0]; j++) vus.add(i + "," + j);
    out.push({ id, r, c, w: t[0], h: t[1], etroit: A > 2 && (t[0] * t[1] < A * 0.6 || (Math.min(...t) < 2 && Math.min(p.rows, p.cols) > 1)) });
  }
  return out;
}
function casesDe(t) {
  const l = [];
  for (let i = t.r; i < t.r + t.h; i++) for (let j = t.c; j < t.c + t.w; j++) l.push(i + "," + j);
  return l;
}

/* ---------- Associations ---------- */
const petit = (id) => emprise(CULTURE[id]) <= 2;
// Les petits légumes encore au pied d'un gros plant : { "ligne,colonne": culture }.
function sousDe(p) { return Object.fromEntries(Object.entries(p.sous || {}).filter(([k, id]) => { const h = CULTURE[p.cases[k]]; return h && CULTURE[id] && !petit(h.id) && petit(id) && h.idb !== CULTURE[id].idb; })); }
const plantsSous = (p) => (p.sous ? plants({ ...p, cases: sousDe(p) }).map((t) => ({ ...t, sous: true })) : []);
const tousPlants = (p) => [...plants(p), ...plantsSous(p)];
// Où les mettre : dans les coins de la place du gros plant, en bas d'abord.
function pied(t, id, p) {
  const l = t.w > 1 ? Math.min(emprise(CULTURE[id]), t.w) : 1, A = t.w * t.h, n = A >= 16 ? 4 : A >= 6 && t.w >= 2 * l ? 2 : A >= 3 ? 1 : 0, bas = t.r + t.h - 1, fin = t.c + t.w - l, out = {};
  for (const [r, c] of [[bas, t.c], [bas, fin], [t.r, t.c], [t.r, fin]].slice(0, n)) for (let j = c; j < c + l; j++) if (!hors(p, r, j)) out[r + "," + j] = id;
  return out;
}
const PARTAGE = 0.5; // un carré partagé avec un gros plant rend moitié moins

function bilan(planches = S.planches) {
  const par = {};
  let total = 0, occ = 0;
  for (const p of planches) {
    total += surface(p);
    const ligne = (id) => { const c = apres.de(id); return (par[c.id + (p.serre ? "|s" : "")] ||= { c, serre: !!p.serre, n: 0, plants: 0, vars: {} }); };
    occ += casesValides(p).length;
    for (const [, id] of apres.casesAn(p)) ligne(id).n++;
    for (const id of Object.values(sousDe(p))) ligne(id).n += PARTAGE;
    for (const t of apres.plantsAn(p)) { const x = ligne(t.id), n = nbPlants(CULTURE[t.id], t.w * t.h), v = CULTURE[t.id].variete || ""; x.plants += n; x.vars[v] = (x.vars[v] || 0) + n; }
  }
  const lignes = Object.values(par).map((x) => {
    const surf = x.n * CASE_M2, kg = surf * rendement(x.c, x.serre) * part(x.c, x.serre);
    return { c: x.c, serre: x.serre, surf, plants: x.plants, vars: x.vars, kg, eur: kg * x.c.prix };
  }).sort((a, b) => b.kg - a.kg);
  const mois = Array.from({ length: 12 }, () => []);
  for (const l of lignes) {
    const w = poids(cal(l.c, l.serre).rec), t = w.reduce((a, b) => a + b, 0);
    if (t) w.forEach((x, i) => x && mois[i].push({ l, kg: (l.kg * x) / t }));
  }
  return { lignes, mois, surf: occ * CASE_M2, total: total * CASE_M2, kg: lignes.reduce((a, l) => a + l.kg, 0), eur: lignes.reduce((a, l) => a + l.eur, 0) };
}
const base = (id) => CULTURE[id]?.idb;
const ennemis = (x, y) => { const a = base(x), b = base(y); return a !== b && !!a && !!b && (CULTURE[a].ennemis.includes(b) || CULTURE[b].ennemis.includes(a)); };
const amis = (x, y) => { const a = base(x), b = base(y); return !!a && !!b && (CULTURE[a].amis.includes(b) || CULTURE[b].amis.includes(a)); };
// Les avertissements que l'on a choisi d'ignorer, gardés avec la planche (p.tu) : « c:ail,pois », « e:tomate », « s:… », « p:Planche 2 ».
const cleC = (a, b) => "c:" + [base(a), base(b)].sort().join(), estTu = (p, cle) => !!p.tu?.includes(cle);
function conflits(planches = S.planches, tous = false) {
  const cases = new Set(), paires = new Map();
  for (const p of planches) for (const [k, a] of casesValides(p)) {
    const [r, c] = k.split(",").map(Number);
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const b = p.cases[(r + dr) + "," + (c + dc)];
      if (r + dr < p.rows && c + dc < p.cols && ennemis(a, b) && (tous || !estTu(p, cleC(a, b)))) {
        cases.add(p.id + k); cases.add(p.id + (r + dr) + "," + (c + dc));
        paires.set([a, b].sort().join("|"), [a, b]);
      }
    }
  }
  for (const p of planches) for (const [k, a] of Object.entries(sousDe(p))) {
    const [r, c] = k.split(",").map(Number);
    for (const v of [k, r + "," + (c + 1), r + "," + (c - 1), r + 1 + "," + c, r - 1 + "," + c]) if (ennemis(a, p.cases[v]) && (tous || !estTu(p, cleC(a, p.cases[v])))) { cases.add(p.id + k); cases.add(p.id + v); paires.set([a, p.cases[v]].sort().join("|"), [a, p.cases[v]]); }
  }
  return { cases, paires: [...paires.values()] };
}

// L'année du plan : celle qu'on a choisie, sinon l'année en cours, ou la suivante à partir de septembre.
function anPlan() { const d = new Date(), a = d.getFullYear(), n = S.an >= a ? S.an : d.getMonth() >= 8 ? a + 1 : a; if (!S.debut) return n; const [y, m] = S.debut.split("-").map(Number); return Math.max(n, m >= 9 ? y + 1 : y); }
/* ---------- Rendu ---------- */
const m2 = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
/* ---------- À vérifier ----------
   Tout ce qui cloche, dit partout de la même façon : où, quoi, que faire. Dans une planche : seulement ce qui la concerne.
   Pour tout le potager : la carte « À vérifier » de « Au jardin ». */
function verifsDe(p) {
  const bas = (id) => nomBas(CULTURE[racine(id)]), maj = (t) => t[0].toUpperCase() + t.slice(1), L = [], m = sol.manque(p);
  if (m) L.push({ p, cle: "s:" + m, i: "☀️", t: m, q: "Choisissez une place plus ensoleillée, ou changez l'exposition dans « Sol et soleil »." });
  const vus = new Set();
  for (const [a, b] of conflits([p], true).paires) { const k = cleC(a, b); if (vus.has(k)) continue; vus.add(k); L.push({ p, cle: k, i: ico(CULTURE[a]), t: `${maj(bas(a))} et ${bas(b)} se gênent.`, q: "Éloignez-les : ils sont marqués d'un point rouge." }); }
  for (const id of new Set(plants(p).filter((t) => t.etroit).map((t) => racine(t.id)))) L.push({ p, cle: "e:" + id, i: ico(CULTURE[id]), t: `${maj(bas(id))} à l'étroit.`, q: `${espace(CULTURE[id])}. Enlevez le plant entouré de pointillés orange, ou agrandissez.` });
  return L;
}
function rendreVerifs() {
  const ligne = (x, lieu, voir) => `<li><i>${x.i}</i><div>${lieu ? `<small>${esc(lieu)}</small>` : ""}<b>${x.t}</b><span>${x.q}</span></div><div class="verif-b">${voir ? `<button type="button" class="btn" data-voir="${x.lieu ? "" : x.p.id}" aria-label="Voir : ${esc(lieu)}">Voir</button>` : ""}<button type="button" class="lien" data-tait="${x.p.id}" data-cle="${esc(x.cle)}" aria-label="Ignorer : ${esc(x.t.replace(/<[^>]+>/g, ""))}">Ignorer</button></div></li>`;
  const vus = S.planches.flatMap(verifsDe), tout = vus.filter((x) => !estTu(x.p, x.cle)), ici = S.terrain ? tout.filter((x) => x.p.id === ouverte) : tout, seule = S.terrain || S.planches.length < 2, bloc = $("#alerte");
  bloc.hidden = !ici.length;
  bloc.innerHTML = ici.length ? `<h3>À vérifier${S.terrain ? ` dans ${esc(ici[0].p.nom)}` : ""}</h3><ul>${ici.map((x) => ligne(x, seule ? "" : x.p.nom)).join("")}</ul>` : "";
  const P = S.terrain ? jardin.passages(true) : [], couloirs = P.map(([a, b, d]) => ({ p: a, cle: "p:" + b.nom, i: "↔️", lieu: "Plan du jardin", t: `Passage étroit entre ${esc(a.nom)} et ${esc(b.nom)} : ${Math.round(d)} cm.`, q: "Écartez-les un peu pour pouvoir circuler." })), l = S.exemple ? [] : [...tout, ...couloirs.filter((x) => !estTu(x.p, x.cle))], nTus = S.exemple ? 0 : [...vus, ...couloirs].filter((x) => estTu(x.p, x.cle)).length;
  $("#verifs").hidden = !l.length && !nTus; $("#verifs").classList.toggle("discret", !l.length);
  $("#verifs").innerHTML = (l.length ? `<h2>À vérifier</h2><ul class="verifs">${l.map((x) => ligne(x, x.lieu || x.p.nom, true)).join("")}</ul>` : "") + (nTus ? `<p class="tus">${nTus > 1 ? `${nTus} avertissements ignorés` : "1 avertissement ignoré"} <button type="button" class="lien" data-revoir="1">${nTus > 1 ? "Les revoir" : "Le revoir"}</button></p>` : "");
}
for (const z of ["#verifs", "#alerte"]) $(z).addEventListener("click", (e) => {
  if (e.target.closest("[data-revoir]")) { memo(); for (const p of S.planches) delete p.tu; return rendre(); }
  const b = e.target.closest("[data-tait]"), p = b && S.planches.find((x) => x.id === b.dataset.tait); if (!p) return;
  memo(); p.tu = [...(p.tu || []), b.dataset.cle]; rendre(); info("Avertissement ignoré");
});
$("#verifs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-voir]"); if (!b) return;
  const p = S.planches.find((x) => x.id === b.dataset.voir); $('.onglet[data-v="plan"]').click();
  if (!S.terrain) return void document.querySelector(`#jardin [data-id="${b.dataset.voir}"]`)?.scrollIntoView({ block: "center" });
  if (p) ouvrirPlanche(p); else versJardin();
});
function rendre() {
  jardin.preparer(); // place les nouvelles planches, met à jour celles qui sont sous une serre
  if (ouverte && !S.planches.some((p) => p.id === ouverte)) ouverte = null;
  document.body.dataset.plan = S.terrain && !ouverte ? "jardin" : "planche";
  $("#retour").hidden = !S.terrain;
  for (const p of S.planches) if (p.sous) { p.sous = sousDe(p); if (!Object.keys(p.sous).length) delete p.sous; } // plus de gros plant : plus d'associé
  S.planches.forEach(apres.ranger);
  journal.suivre(); jeu.suivre();
  sauver();
  const B = bilan(), K = conflits();
  $("#zoneNom").textContent = zone().nom.replace(/ \(.*\)/, "") + " ▾";
  $("#annee").textContent = anPlan(); $("#potTitre").textContent = potagers.nomDe(S); { const n = potagers.majNom(); $("#plusPotagersD").textContent = n > 1 ? `Vous en avez ${n} : passer de l'un à l'autre` : "En ajouter un deuxième, sans toucher au premier"; }
  $("#bandeau").innerHTML = `
    <div><b><i id="cptKg">${kgBandeau(B.kg)}</i><small> kg</small></b><span>de légumes estimés</span></div>
    <div><b><i id="cptEur">${eurEst(B.eur)}</i><small> €</small></b><span>au prix du bio au marché</span></div>
    <div><b>${m2(B.surf)}<small> m²</small></b><span>cultivés sur ${m2(B.total)}&nbsp;m²</span></div>`;
  $("#exemple").hidden = !S.exemple; $("#modele").hidden = !!S.exemple || !S.planches.some((p) => p.modele);
  if (!cpt || cpt.pid !== S.pid) cpt = { pid: S.pid, kg: B.kg, eur: B.eur }; // un autre potager : pas de défilement
  rendrePastilles(); rendreFiche(); rendreJardin(); jardin.rendre();
  rendreVerifs();
  rendreCalendrier(B); rendreRecoltes(B); depenses.rendre(B); rendreAuJardin(B); jeu.rendre();
  $("#plusSuiteT").textContent = `${suite.pret() ? "Mon plan" : "Préparer l'année"} ${anPlan() + 1}`; $("#plusSuiteD").textContent = suite.pret() ? "Il est prêt : le revoir, ou le commencer" : "Chaque légume change de place tout seul";
}

const sansAccent = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const trouves = () => { const q = sansAccent($("#cherche").value.trim()); return q ? CULTURES.filter((c) => sansAccent(c.nom).includes(q) || variantes(c.id, q).length) : CULTURES; };
const variantes = (id, q) => (q.length < 3 ? [] : (VARIETES[id] || []).filter((v) => sansAccent(v.n).includes(q)));
function rendrePastilles() {
  const liste = trouves();
  $("#pastilles").innerHTML = `<button class="pas gomme ${choix === "" ? "sel" : ""}" data-id=""><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5 18.5 12l-5.6 1.2L16 20l-2.8 1.2-3-6.7L6 18z"/></svg></i><span>Choisir</span></button><button class="pas gomme loupe" data-loupe="1"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></i><span>Chercher</span></button>` +
    (liste.length ? "" : `<p class="vide">Aucun légume ne correspond.</p>`) +
    liste.map((c) => `<button class="pas ${base(choix) === c.id ? "sel" : ""}" data-id="${c.id}" style="--c:${c.c}" title="${esc(c.nom)}"><i>${ico(c)}</i><span>${esc(c.nom.split(" (")[0])}</span></button>`).join("");
}

function rendreFiche() {
  if (base(choix) !== duoDe) duo = duoDe = ""; // un autre légume : l'association ne vaut plus
  const c = CULTURE[choix], port = $("#port"), g = c && CULTURE[c.idb + "-v"];
  port.hidden = !c;
  // légumes qui grimpent : au sol ou sur treillis ; et la variété, pour tous
  if (c) port.innerHTML = (g ? [[c.idb, c.idb === "haricot" ? "Nain" : "Au sol"], [g.id, c.idb === "haricot" ? "À rames" : "Sur treillis"]].map(([id, t]) => `<button type="button" data-port="${id}" aria-pressed="${id === racine(choix)}">${t}</button>`).join("") : "") + `<button type="button" class="choix-var" data-var="1" aria-label="Choisir la variété">${c.variete ? esc(c.variete) : "Variété"} ▾</button><button type="button" class="choix-var choix-duo" data-duo="1" aria-label="${duo ? `Associé à : ${nomBas(CULTURE[duo])}. Changer` : "Associer à un autre légume"}">${duo ? `<span class="mini">${ico(CULTURE[duo])}</span>+ ${nomBas(CULTURE[duo])}` : "Associer"} ▾</button>`;
  $("#fiche").innerHTML = c ? ficheHTML(c) + `<button type="button" class="voir" id="btnFiche" aria-label="Fiche complète : ${esc(c.nom)}"><span class="court"><b>${esc(c.nom.split(" (")[0])}</b>${c.re.length ? " · récolte " + periode(cal(c).rec) : ""}</span><span>Voir la fiche ›</span></button>` : `<p class="note">Touchez un plant pour le sélectionner, ou choisissez un légume à ajouter.</p>`;
}
const nomBas = (c, v = c.variete) => esc((c.court || c.nom.split(" (")[0]).toLowerCase() + (v ? " " + v : ""));
const nomC = (c) => esc(c.nom.split(" (")[0]);
// Petite fiche, à côté du plan sur ordinateur.
function ficheHTML(c) {
  const noms = (ids) => ids.filter((i) => CULTURE[i]).map((i) => `<span title="${esc(CULTURE[i].nom)}">${ico(CULTURE[i])}</span>`).join("") || "—";
  const C = calPlein(c), Cs = calPlein(c, true);
  const ligne = (t, segs) => (segs.length ? `<div><dt>${t}</dt><dd>${periode(segs)}</dd></div>` : "");
  return `
    <h3><i style="--c:${c.c}">${ico(c)}</i>${esc(c.nom)}</h3>
    <dl>
      ${ligne("Semer au chaud", C.sa)}${ligne("Semer en place", C.sd)}${ligne("Planter", C.pla)}${ligne("Récolter", C.rec)}${abri(c) ? `<div class="abri"><dt>Conseil</dt><dd>sous serre ou tunnel dans votre climat</dd></div>` : ""}<div class="ligne-serre"><dt>Sous serre</dt><dd>${[Cs.sem.length ? "semis " + periode(Cs.sem) : "", Cs.pla.length ? "plantation " + periode(Cs.pla) : "", Cs.rec.length ? "récolte " + periode(Cs.rec) : ""].filter(Boolean).join(" · ")}</dd></div>
      <div><dt>Espace</dt><dd>${espace(c)}</dd></div>
      <div><dt>Bien à côté de</dt><dd class="emo">${noms(c.amis)}</dd></div>
      <div><dt>À éloigner de</dt><dd class="emo">${noms(c.ennemis)}</dd></div>
    </dl>`;
}
function espace(c) {
  if (c.place) {
    const [a, b] = c.place.map((n) => n * 25), m = (n) => fmt(n / 100, n % 100 ? 1 : 0);
    return "1 plant prend " + (b >= 100 ? `${m(a)}\u00a0×\u00a0${m(b)}\u00a0m` : a >= 100 ? `${m(a)}\u00a0m\u00a0×\u00a0${b}\u00a0cm` : `${a}\u00a0×\u00a0${b}\u00a0cm`);
  }
  return `${c.par} plant${c.par > 1 ? "s" : ""} par carré de 25\u00a0cm`;
}
// Grande fiche : tout sur un écran de téléphone. L'année en frise, les voisins sur deux colonnes.
const MOIS_COURT = { janvier: "janv.", "février": "févr.", juillet: "juil.", septembre: "sept.", octobre: "oct.", novembre: "nov.", "décembre": "déc." };
const periodeCourte = (segs) => periode(segs).replace(/[a-zûé]+/g, (m) => MOIS_COURT[m] || m);
let ficheSerre = false;
let ficheId = "";
function ouvrirFiche(id = choix) {
  if (!CULTURE[id]) return;
  ficheId = id;
  ficheSerre = false;
  rendreGrandeFiche();
  ouvrirDlg("#ficheDlg");
}
function rendreGrandeFiche() {
  const c = CULTURE[ficheId], C = calPlein(c, ficheSerre);
  const etapes = ACTIONS.map(([k, coul, , verbe]) => (!C[k].length ? "" : `<li class="${coul}${etat(C[k]).oui ? " moment" : ""}">
      <div class="quoi"><b>${verbe}</b><span>${periodeCourte(C[k])}</span></div>
      <div class="annee">${C[k].map(([a, b]) => `<i style="left:${(a / 12) * 100}%;width:${((b - a) / 12) * 100}%"></i>`).join("")}<u style="left:${(posAn() / 12) * 100}%"></u></div></li>`)).join("");
  const precisions = [ACTIONS.some(([k]) => etat(C[k])?.oui) ? `<span class="pastille-moment">En vert</span> : c'est le moment.` : "", C.sa.length ? "Au chaud : en godets, à l'intérieur." : ""].filter(Boolean);
  const colonne = (titre, ids, k) => { const l = ids.filter((i) => CULTURE[i]); return `<div class="${k}"><h3>${titre}</h3>${l.length ? `<ul>${l.map((i) => `<li><span class="mini">${ico(CULTURE[i])}</span>${nomC(CULTURE[i])}</li>`).join("")}</ul>` : `<p>Aucun en particulier</p>`}</div>`; };
  const choixLieu = [[false, "Plein air"], [true, "Serre"]].map(([v, t]) => `<button type="button" data-serre="${v ? 1 : ""}" aria-pressed="${v === ficheSerre}">${t}</button>`).join("");
  $("#ficheTout").innerHTML = `
    <div class="fiche-tete"><i style="--c:${c.c}">${ico(c)}</i><div><h2>${esc(c.nom)}</h2><p>${c.detail ? esc(c.detail) + " · " : ""}${espace(c)}</p></div><button class="rond" value="ok" aria-label="Fermer la fiche">✕</button></div>
    <div class="quand-tete"><h3>Quand ?</h3><div class="lieux">${choixLieu}</div></div>
    ${!ficheSerre && abri(c) ? `<p class="abri-note">Dans votre climat, mieux vaut une serre ou un tunnel.</p>` : ""}
    <div class="lettres" aria-hidden="true">${MOIS.map((m, i) => `<span class="${i === auj().getMonth() ? "cur" : ""}">${m[0]}</span>`).join("")}</div>
    <ul class="etapes">${etapes}</ul>
    ${precisions.map((t) => `<p class="precision">${t}</p>`).join("")}
    <div class="cotes">${colonne("Bons voisins", c.amis, "bon")}${colonne("À éloigner", c.ennemis, "mauvais")}</div>`;
}
$("#ficheTout").addEventListener("click", (e) => {
  const b = e.target.closest("[data-serre]");
  if (!b) return;
  ficheSerre = !!b.dataset.serre;
  rendreGrandeFiche();
  $(`#ficheTout [data-serre="${b.dataset.serre}"]`).focus({ preventScroll: true });
});
// Safari place le curseur sur le premier bouton et fait défiler la fenêtre jusqu'à lui : on repart du haut.
function ouvrirDlg(id) {
  const d = $(id);
  d.tabIndex = -1;
  d.showModal();
  d.focus({ preventScroll: true });
  d.scrollTop = 0;
}
/* Toucher à côté d'une fenêtre la ferme. Pas la dictée (le plan reste utilisable à côté) ni l'accueil ;
   et rien de tapé ne se perd : une note ou une récolte commencée reste ouverte. */
{ let dehors = null; const ecrit = new WeakSet(), GARDE = ["noteDlg", "recolteDlg", "terrainDlg", "faireDlg", "retDlg"];
  const aCote = (e) => { const d = e.target; if (!(d instanceof HTMLDialogElement) || !d.open || ["ditDlg", "accueil"].includes(d.id)) return null; const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom ? d : null; };
  addEventListener("pointerdown", (e) => { dehors = aCote(e); }, true);
  addEventListener("input", (e) => { const d = e.target.closest?.("dialog"); if (d && GARDE.includes(d.id)) ecrit.add(d); }, true);
  addEventListener("close", (e) => ecrit.delete(e.target), true);
  addEventListener("click", (e) => { const d = aCote(e); if (!d || d !== dehors) return; dehors = null; if (ecrit.has(d)) return info("Enregistrez ou annulez d'abord."); if (d.dispatchEvent(new Event("cancel", { cancelable: true }))) d.close(); }, true); }
$("#port").addEventListener("click", (e) => { if (e.target.closest("[data-duo]")) return ouvrirAsso(choix, duo, false, (id) => { duo = id; duoDe = id ? base(choix) : ""; rendreFiche(); rendreJardin(); if (id) info(petit(id) === petit(choix) ? `Un rang de chaque : touchez la planche` : `${avecPied(petit(id) ? choix : id, petit(id) ? id : choix)}. Touchez la planche`); }); const b = e.target.closest("[data-port]"); if (b) { const v = CULTURE[choix].variete; choix = v && base(choix) !== "haricot" ? avecVariete(b.dataset.port, v) : b.dataset.port; connue(choix); rendreFiche(); rendreJardin(); } if (e.target.closest("[data-var]")) ouvrirVarietes(choix, (id) => { choix = id; rendreFiche(); rendreJardin(); }); });
$("#fiche").addEventListener("click", (e) => { if (e.target.closest("#btnFiche")) ouvrirFiche(); });

// Sur téléphone, les cases rétrécissent pour qu'une planche longue tienne dans l'écran.
const etroit = () => largeurPage() <= 340;
const largeurPage = () => document.documentElement.clientWidth; // Safari fausse innerWidth quand on zoome
const tailleCase = (p) => (mobile.matches ? Math.max(etroit() ? 7 : 8.5, Math.min(largeurPage() > 600 ? 21 : 30, Math.floor(((largeurPage() - (etroit() ? 36 : 80)) / p.cols) * 2) / 2)) : S.terrain ? Math.max(22, Math.min(40, Math.floor((Math.min(1240, largeurPage() - 60) - 390) / p.cols))) : 22);
// Position des petits plants dans une case, en %, et leur taille.
const SEMIS = { 2: [56, [[0, 50], [100, 50]]], 3: [54, [[50, 0], [0, 100], [100, 100]]], 4: [52, [[0, 0], [100, 0], [0, 100], [100, 100]]], 5: [42, [[0, 0], [100, 0], [50, 50], [0, 100], [100, 100]]], 6: [40, [[0, 10], [50, 10], [100, 10], [0, 90], [50, 90], [100, 90]]] };
function dessinPlant(t) {
  const c = CULTURE[t.id], n = nbPlants(c, t.w * t.h);
  if (n === 1 || !PHOTOS.has(c.idb)) return ico(c);
  const u = `url(img/${c.idb}.webp)`;
  if (!SEMIS[n]) { const g = Math.ceil(Math.sqrt(n)); return `<span class="semis" style="background:${u} 0 0/${100 / g}% ${100 / g}%"></span>`; }
  const [taille, pos] = SEMIS[n];
  return `<span class="semis" style="background:${pos.map(([x, y]) => `${u} ${x}% ${y}%/${taille}% no-repeat`).join(",")}"></span>`;
}
// Ce que contient chaque case : le plant est dessiné dans sa première case et déborde sur les suivantes.
function dessin(p, K) {
  const out = {};
  for (const t of plants(p)) {
    const cu = CULTURE[t.id], cs = casesDe(t);
    let cls = "plante" + (emprise(cu) > 6 ? " grande" : "");
    if (cs.some((k) => K.cases.has(p.id + k))) cls += " mal";
    if (cu.treillis) cls += " treillis";
    if (t.etroit && !estTu(p, "e:" + racine(t.id))) cls += " etroit";
    if (essais[p.id] && cs.some((k) => essais[p.id].base[k] !== t.id)) cls += " attente";
    if (pris.has(p.id + "|" + t.r + "," + t.c)) cls += " pris";
    if (CULTURE[choix] && t.id !== choix) cls += amis(choix, t.id) ? " ami" : ennemis(choix, t.id) ? " ennemi" : "";
    cs.forEach((k, i) => { out[k] = { nom: cu.nom, html: i ? "" : `<div class="${cls}" style="--w:${t.w};--h:${t.h};--c:${cu.c}">${dessinPlant(t)}${cu.variete && t.w > 1 ? `<span class="nom-var">${esc(cu.variete)}</span>` : ""}</div>` }; });
  }
  const S0 = sousDe(p), neuf = essais[p.id];
  for (const t of plantsSous(p)) casesDe(t).forEach((k, i) => {
    const d = out[k], cu = CULTURE[t.id]; if (!d) return;
    d.nom += " et " + cu.nom.toLowerCase();
    if (!i) d.html += `<div class="plante sous${neuf && neuf.sous0?.[k] !== S0[k] ? " attente" : ""}${K.cases.has(p.id + k) ? " mal" : ""}" style="--w:${t.w};--h:${t.h};--c:${cu.c}">${dessinPlant(t)}</div>`;
  });
  return out;
}
const kgDe = (p) => { const un = (id) => CASE_M2 * rendement(CULTURE[id], p.serre) * part(CULTURE[id], p.serre); return apres.casesAn(p).reduce((a, [, id]) => a + un(id), 0) + Object.values(sousDe(p)).reduce((a, id) => a + PARTAGE * un(id), 0); };
function rendreJardin() {
  menage();
  const planches = S.terrain ? S.planches.filter((p) => p.id === ouverte) : S.planches, K = conflits(planches.map(vuDe));
  rendreBarre();
  $("#jardin").innerHTML = planches.map((q) => {
    const p = vuDe(q);
    const D = dessin(p, K), sens = jardin.sensVu(q);
    let cells = "";
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      const k = r + "," + c, d = D[k];
      cells += hors(p, r, c) ? "<div></div>" : `<div class="case" data-p="${p.id}" data-k="${k}" ${d ? `title="${esc(d.nom)}"` : ""}>${d ? d.html : ""}</div>`;
    }
    return `<article class="planche${p.serre ? " serre" : ""}${p.rond ? " circulaire" : ""}${estBac(p) ? "" : " ausol"}${sens.envers ? " envers" : ""}${(p.protec || []).map((x) => " pro-" + x.t).join("")}" data-id="${p.id}" style="--case:${tailleCase(p)}px">
      <header>
        <input class="nom" value="${esc(p.nom)}" data-a="nom" aria-label="Nom">
        <span class="taille"><input type="number" min="0.5" max="30" step="0.5" value="${p.cols / PAS}" data-a="l" aria-label="${p.rond ? "Diamètre" : "Longueur"} en mètres">${p.rond ? "" : "×"}<input ${p.rond ? "hidden" : ""} type="number" min="0.5" max="10" step="0.5" value="${p.rows / PAS}" data-a="w" aria-label="Largeur en mètres">m</span>
        <button class="suppr" data-a="suppr" aria-label="Supprimer la planche">✕</button>
      </header>
      ${boutonsGenre(p)}
      <div class="bac"><div class="grille" style="grid-template-columns:repeat(${p.cols},var(--case))">${cells}</div></div>${sens.quart ? '<p class="sens-plan"><span>← haut du plan</span><span>bas du plan →</span></p>' : ""}
      <footer><span class="kg-p">≈ ${kgEst(kgDe(p))}</span><button type="button" class="btn-sol" data-a="sol">Sol et soleil</button><button type="button" class="btn-sol btn-pro${protege.signal(q) ? " signal" : ""}" data-a="proteger">Protéger</button>${casesValides(q).length ? '<button type="button" class="btn-sol btn-apres" data-a="apres">Et après ?</button>' : ""}<label class="interrupteur"><input type="checkbox" data-a="serre" ${p.serre ? "checked" : ""}><span>Sous serre</span></label></footer>${sol.resume(q) ? `<p class="sol-resume">${esc(sol.resume(q))}</p>` : ""}${protege.resume(q) ? `<p class="sol-resume">${esc(protege.resume(q))}</p>` : ""}${apres.resume(q) ? `<p class="sol-resume">${apres.resume(q)}</p>` : ""}
    </article>`;
  }).join("") + (S.terrain ? "" : `<button class="ajout" id="ajout"><span>＋</span>Ajouter une planche</button>`);
  compter();
}

// Le mois montré est un vrai mois : année × 12 + mois. On part d'aujourd'hui, même si le plan porte déjà sur l'an prochain.
const ceMoisN = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
let moisN = ceMoisN();
const bornesMois = () => { const a = new Date().getFullYear(); return [a * 12, (Math.max(a, anPlan()) + 1) * 12 + 11]; };
function changerMois(n) { moisN += n; rendreCalendrier(bilan()); }
function rendreCalendrier(B) {
  const an = anPlan(), tard = B.lignes.filter((l) => tropTard(l.c, l.serre)), nomsTard = [...new Set(tard.map((l) => nomC(l.c).toLowerCase()))];
  const tot = {}; for (const l of B.lignes) if (!tard.includes(l)) (tot[l.c.idb + (l.c.treillis ? "-v" : "")] ||= { c: l.c, n: 0 }).n += l.plants;
  $("#prevoir").hidden = !Object.keys(tot).length; $("#prevoirListe").innerHTML = Object.values(tot).sort((x, y) => x.c.nom.localeCompare(y.c.nom)).map(({ c, n }) => `<li><span class="mini">${ico(c)}</span><b>${nomC(c)}</b><span>${aPrevoir(c, n)}</span></li>`).join("");
  const [premier, dernier] = bornesMois(); moisN = Math.max(premier, Math.min(dernier, moisN)); const m = moisN % 12, anM = Math.floor(moisN / 12);
  $("#titreMois").textContent = `${moisN === ceMoisN() ? "Ce mois-ci, en " : "En "}${MOIS_LONG[m]} ${anM}`; $("#moisAvant").disabled = moisN === premier; $("#moisApres").disabled = moisN === dernier;
  const t = [];
  for (const l of B.lignes) {
    const C = cal(l.c, l.serre, anM);
    for (const [k, coul, titre] of ACTIONS) if (poids(C[k])[m] > 0.1) t.push([k, coul, titre, l, k === "rec" ? "" : moitie(C[k], m)]);
  }
  $("#mois").innerHTML = t.length ? ACTIONS.map(([k, coul, titre]) => { const x = t.filter((y) => y[0] === k); return x.length ? `<div class="groupe"><h3>${titre}</h3><div class="chips">${x.map((y) => puce(y[3], coul, k, y[4])).join("")}</div></div>` : ""; }).join("") : `<p class="note">${B.lignes.length ? (S.debut && m < posDebut(anM) ? `Votre potager démarre en ${debutLong(S.debut)}.` : "Rien à faire pour vos cultures ce mois-là.") : "Placez des légumes sur le plan pour voir quoi faire."}</p>`;
  const now = new Date(), pos = ((now.getMonth() + (now.getDate() - 1) / 31) / 12) * 100;
  const bar = (k, segs) => segs.map(([a, b]) => `<i class="${k}" style="left:${(a / 12) * 100}%;width:${((b - a) / 12) * 100}%"></i>`).join("");
  const lignes = [...B.lignes].sort((a, b) => a.c.nom.localeCompare(b.c.nom) || a.serre - b.serre);
  $(".legende").hidden = !B.lignes.length;
  $("#frise").innerHTML = (B.lignes.length ? `<div class="ligne tete"><span></span><div class="axe">${MOIS.map((x) => `<em><span class="l">${x}</span><span class="c">${x[0]}</span></em>`).join("")}</div></div>` : "") +
    (lignes.length ? lignes.map((l) => { const C = cal(l.c, l.serre); return `<div class="ligne"><span><i style="--c:${l.c.c}">${ico(l.c)}</i><span>${nomL(l)}</span></span><div class="axe">${bar("sem", C.sem)}${bar("pla", C.pla)}${bar("rec", C.rec)}${S.debut && an !== now.getFullYear() ? "" : `<b style="left:${pos}%"></b>`}</div></div>`; }).join("")
      : '<p class="note">Placez des légumes sur le plan pour voir leur calendrier.</p>') +
    (nomsTard.length ? `<p class="note">Potager démarré en ${debutLong(S.debut)} : trop tard en ${an} pour ${nomsTard.join(", ")}. Ce sera pour ${an + 1}.</p>` : "");
}

let recVue = "venir";
// Quand récolter ; la première année, peut-être rien avant l'an prochain.
const quandRec = (l) => { const r = cal(l.c, l.serre).rec; return r.length || !l.c.rdt || !S.debut ? periode(r) : tropTard(l.c, l.serre) ? `trop tard pour ${anPlan()}` : `première récolte en ${anPlan() + 1}`; };
// Barres par mois : [[{ kg, c (couleur), info }]]. Échelle à gauche : 2 à 5 graduations rondes, la dernière dépasse la plus haute barre.
function tracerGraph(mois, cur) {
  const tot = mois.map((x) => x.reduce((a, y) => a + y.kg, 0)), max = Math.max(...tot) || 1;
  const dix = 10 ** Math.floor(Math.log10(max / 4)), pas = [1, 2, 5, 10].map((n) => n * dix).find((n) => max / n <= 4.001);
  const haut = Math.ceil(max / pas - 0.001) * pas, nbPas = Math.round(haut / pas);
  $("#graph").innerHTML = `<div class="echelle" aria-hidden="true">${Array.from({ length: nbPas + 1 }, (_, i) => `<span style="bottom:${(i / nbPas) * 100}%">${fmt(i * pas, pas < 0.1 ? 2 : pas < 1 ? 1 : 0)}${i === nbPas ? " kg" : ""}</span>`).join("")}</div>` + tot.map((t, i) => `<div class="col" aria-label="${MOIS_LONG[i]} : ${fmt(t, 1)} kg"><div class="pile">${mois[i].map((x) => `<i style="height:${(x.kg / haut) * 100}%;--c:${x.c}" data-info="${x.info}"></i>`).join("")}</div><span class="m ${i === cur ? "cur" : ""}"><span class="l">${MOIS[i]}</span><span class="c">${MOIS[i][0]}</span></span></div>`).join("");
}
const lignesVar = (l) => `<ul class="par-var">${l.map(([v, d, kg]) => `<li><span>${v ? esc(v) : "Variété non précisée"}<small>${d}</small></span><b>${kg}</b></li>`).join("")}</ul>`;
function rendreRecoltes(B) {
  for (const b of document.querySelectorAll("[data-rec]")) b.setAttribute("aria-pressed", b.dataset.rec === recVue);
  const fait = recVue === "fait"; $("#recAnnees").innerHTML = "";
  $("#graphTitre").textContent = fait ? "Kilos récoltés chaque mois" : "Kilos à récolter chaque mois";
  $("#recNote").textContent = fait ? "Pour corriger ou supprimer une récolte : « Mon carnet de récolte », dans « Au jardin »." : "Estimations moyennes d'un potager amateur ; valeur au prix des légumes bio au marché. Le poids par variété est réparti selon le nombre de plants.";
  if (fait) return rendreFaites(B);
  const tot = B.mois.map((x) => x.reduce((a, y) => a + y.kg, 0));
  const max = Math.max(...tot) || 1;
  // Les meilleurs mois : un seul, ou plusieurs qui se suivent. Sinon on ne dit rien.
  const top = tot.flatMap((t, i) => (t >= max * 0.95 ? [i] : [])), suite = top[top.length - 1] - top[0] === top.length - 1;
  const quand = !suite || !B.kg ? "" : top.length === 1 ? `, surtout en ${MOIS_LONG[top[0]]}` : `, surtout de ${MOIS_LONG[top[0]]} à ${MOIS_LONG[top[top.length - 1]]}`, premiere = S.debut && posDebut(anPlan()) > 0 ? ` Première année : compté depuis le démarrage, en ${debutLong(S.debut)}.` : "";
  const forts = tot.filter((x) => x >= max * 0.15).length;
  $("#resume").innerHTML = B.kg ? `Environ <b>${kgEst(B.kg / Math.max(1, forts * 4.3))} par semaine</b> pendant ${forts} mois${quand.replace(/de (?=[ao])/, "d'")}.${premiere}` : B.lignes.length && premiere ? `Pas de récolte en ${anPlan()} : ce potager démarre en ${debutLong(S.debut)}.` : "Placez des légumes sur le plan pour estimer vos récoltes.";
  $("#graph").hidden = $("#graphTitre").hidden = !B.kg; // potager vide : pas de grand cadre blanc
  tracerGraph(B.mois.map((m) => m.sort((a, b) => b.kg - a.kg).map((x) => ({ kg: x.kg, c: x.l.c.c, info: `${x.l.c.e} ${esc(x.l.c.nom)}${x.l.serre ? " (serre)" : ""} : ${kgEst(x.kg)}` }))), new Date().getMonth());
  const an = String(new Date().getFullYear()), reel = {};
  for (const r of S.recoltes || []) if (r.d.startsWith(an)) reel[r.c] = (reel[r.c] || 0) + r.g / 1000;
  const vus = new Set();
  $("#liste").innerHTML = B.lignes.map((l) => {
    const r = !vus.has(l.c.idb) && reel[l.c.idb]; vus.add(l.c.idb); // récolte réelle affichée une fois par légume
    const vs = Object.entries(l.vars).sort((a, b) => !a[0] - !b[0] || b[1] - a[1]), n = vs.reduce((a, [, x]) => a + x, 0) || 1;
    return `<li><i style="--c:${l.c.c}">${ico(l.c)}</i><div><b>${nomL(l)}</b><small>${fmt(l.plants)} plant${l.plants > 1 ? "s" : ""} · ${quandRec(l)}${abri(l.c, l.serre) ? " · sous abri conseillé" : ""}</small>${r ? `<small class="reel">déjà récolté : ${kgEst(r)}</small>` : ""}</div><strong>${kgEst(l.kg)}</strong>${vs.some(([v]) => v) ? lignesVar(vs.map(([v, x]) => [v, `${fmt(x)} plant${x > 1 ? "s" : ""}`, kgEst((l.kg * x) / n)])) : ""}</li>`;
  }).join("");
}
// Ce qui a vraiment été cueilli, par légume puis par variété.
function rendreFaites(B) {
  const { annees, an, ici } = anneesRec(), liste = recoltes().filter((r) => r.d.startsWith(an)).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  $("#recAnnees").innerHTML = boutonsAn(annees, an);
  const kg = liste.reduce((a, r) => a + r.g / 1000, 0), eur = liste.reduce((a, r) => a + (r.g / 1000) * CULTURE[r.c].prix, 0);
  $("#resume").innerHTML = liste.length ? `<b>${kgTxt(Math.round(kg * 1000))}</b> récoltés en ${an}, soit environ ${fmt(eur)} € au prix du bio au marché.` : `Rien de noté en ${an}. Dans « Au jardin », touchez « J'ai récolté » à chaque cueillette.`;
  $("#graph").hidden = $("#graphTitre").hidden = !liste.length;
  const par = {}; for (const r of liste) { const x = (par[r.c] ||= { c: CULTURE[r.c], g: 0, vars: {}, l: [] }), v = (x.vars[r.v || ""] ||= { g: 0, n: 0, fois: 0 }); x.g += r.g; x.l.push(r); v.g += r.g; v.n += r.n || 0; v.fois++; }
  const L = Object.values(par).sort((a, b) => b.g - a.g), rangV = (x) => Object.entries(x.vars).sort((a, b) => !a[0] - !b[0] || b[1].g - a[1].g);
  // Même couleur par légume, de plus en plus claire d'une variété à l'autre
  tracerGraph(MOIS.map((_, m) => L.flatMap((x) => rangV(x).map(([v], i) => ({ kg: x.l.filter((r) => +r.d.slice(5, 7) === m + 1 && (r.v || "") === v).reduce((a, r) => a + r.g / 1000, 0), c: i ? `color-mix(in srgb, ${x.c.c} ${Math.max(30, 100 - i * 25)}%, white)` : x.c.c, v }))
    .filter((y) => y.kg).map((y) => ({ ...y, info: `${x.c.e} ${esc(x.c.nom)}${y.v ? " " + esc(y.v) : ""} : ${kgTxt(Math.round(y.kg * 1000))}` })))), an === ici ? new Date().getMonth() : -1);
  const prevu = {}; if (an === ici && !S.exemple) for (const l of B.lignes) prevu[l.c.idb] = (prevu[l.c.idb] || 0) + l.kg;
  const det = (n, fois) => `${fois} cueillette${fois > 1 ? "s" : ""}${n ? ` · ${n} pièce${n > 1 ? "s" : ""}` : ""}`;
  $("#liste").innerHTML = L.map((x) => {
    const vs = rangV(x), n = vs.reduce((a, [, v]) => a + v.n, 0);
    return `<li><i style="--c:${x.c.c}">${ico(x.c)}</i><div><b>${esc(x.c.nom)}</b><small>${det(n, x.l.length)}${prevu[x.c.idb] ? ` · ${kgEst(prevu[x.c.idb])} prévus` : ""}</small></div><strong>${kgTxt(x.g)}</strong>${vs.some(([v]) => v) ? lignesVar(vs.map(([v, y]) => [v, det(y.n, y.fois), kgTxt(y.g)])) : ""}
      <details class="dates"><summary>Voir les dates</summary>${x.l.map((r) => `<p><span>${jourTxt(r.d)}${r.v ? ` · ${esc(r.v)}` : ""}</span><b>${kgTxt(r.g)}</b></p>`).join("")}</details></li>`;
  }).join("");
}
$(".deux-vues").addEventListener("click", (e) => { const b = e.target.closest("[data-rec]"); if (b) { recVue = b.dataset.rec; rendreRecoltes(bilan()); } });
$("#recAnnees").addEventListener("click", (e) => { const b = e.target.closest("[data-an]"); if (b) { anVu = b.dataset.an; toutVoir = false; const B = bilan(); rendreRecoltes(B); rendreCarnet(B); } });

/* ---------- Jardin entier (jardin.js) et planche ouverte ---------- */
const nouvellePlanche = (rond, bac) => (rond ? { id: uid(), nom: nomLibre("Bac"), cols: 4, rows: 4, rond: true, cases: {} } : bac ? { id: uid(), nom: nomLibre("Bac"), cols: 8, rows: 4, bac: true, cases: {} } : { id: uid(), nom: nomLibre("Planche"), cols: 16, rows: 4, cases: {} });
const apres = creerApres({ $, esc, ico, etat: () => S, plein: calPlein, recolle, periode, debutTxt: (x) => debutTxt(x), posAn: () => posAn(), anPlan, avantDebut, casesValides, tousPlants, plants, casesDe, nbPlants, ennemis, auFil: AU_FIL, rendement, part, kgEst, nomBas, nomC, CASE_M2, memo, rendre, info: (t) => info(t), ouvrirDlg: (d) => ouvrirDlg(d), auj: () => auj() });
const protege = creerProtege({ $, esc, etat: () => S, casesValides: apres.casesAn, zone, cal: calPlein, calAuj: (c, s) => calAuj(c, s), avantDebut: () => avantDebut(), isoJour: () => isoJour(), jourTxt: (d) => jourTxt(d), posAn: () => posAn(), moisTxt: (x) => MOIS_LONG[((Math.floor(x + 0.05) % 12) + 12) % 12], memo, rendre, info: (t) => info(t), ouvrirDlg: (d) => ouvrirDlg(d) });
const poules = creerPoules({ $, ouvrirDlg: (d) => ouvrirDlg(d) });
// Récolté dans l'année, au prix du bio, en euros
const valeurRec = (an) => (S.recoltes || []).filter((r) => r.d.startsWith(String(an))).reduce((a, r) => a + (r.g / 1000) * CULTURE[r.c].prix, 0);
const depenses = creerDepenses({ $, etat: () => S, esc, uid, isoJour: () => isoJour(), jourTxt: (d) => jourTxt(d), valeur: valeurRec, anPlan, memo, rendre, info: (t) => info(t), demander: (t) => demander(t), ouvrirDlg });
const journal = creerJournal({ $, etat: () => S, esc, plants: tousPlants, nbPlants, isoJour: () => isoJour(), jourTxt: (d) => jourTxt(d), kgTxt: (g) => kgTxt(g), nomEl: (o) => jardin.nomDe(o), memo, rendre, demander: (t) => demander(t) });
const sol = creerSol({ $, esc, etat: () => S, casesValides, nomLibre: (m) => nomLibre(m), isoJour: () => isoJour(), jourTxt: (d) => jourTxt(d), memo, rendre, info: (t) => info(t), ouvrirDlg: (d) => ouvrirDlg(d) });
const jardin = creerJardin({ ...demarrage, nouveauPotager: () => potagers.ouvrir(true), etat: () => S, culture: (id) => CULTURE[id], plants: tousPlants, plantsAn: apres.plantsAn, nbPlants, esc, uid, memo, finMemo: () => finMemo(), majAnnuler, rendre, info, demander, ouvrirDlg, planter: ouvrirPlanche, versJardin, noter: (el) => ouvrirNote({ el }), ouvrirSol: (p) => sol.ouvrir(p), genre: (p, g) => sol.genre(p, g), autresGenre: (p) => sol.autresGenre(p), manque: (p) => sol.manque(p), proteger: (p) => protege.ouvrir(p), poules: (o) => poules.conseils(o), eau: () => eau.ouvrir(), pousse: (id, serre, m) => pousse(CULTURE[id], serre, m), gestes: (P, m) => gestes(P, m), kgMois, aProteger: (p) => protege.signal(p),
  sauver: () => sauver(), nouvellePlanche: (rond, bac) => nouvellePlanche(rond, bac) });
const rangeur = creerRangeur({ hors, forme: (c, p) => forme(c, p, true), plants: (p) => plants(p, true), ennemis, amis, ETE });
/* Ce qui est en terre au mois m (0 = janvier) : 0 si rien, sinon la taille du plant, de 0,35 (jeune) à 1 (récolte). */
const memoPousse = new Map();
function pousse(c, serre, m) {
  const an = anPlan(); if (c.idb === "fraisier") return S.debut && m < posDebut(an) ? 0 : 1;
  if (c.rang === 2 && pousse(CULTURE[`${c.lien}@1${c.idb}`] || CULTURE[c.lien], serre, m)) return 0; // le premier est encore là
  const cle = [c.lien ? c.idb + "@" + c.rang + c.lien : c.idb, !!serre, S.climat, S.debut, S.debut && an].join("|"); if (!memoPousse.has(cle)) {
    // Trois années de suite : celle d'avant et celle d'après comptent aussi (poireau, ail…).
    const T = [an - 1, an, an + 1].map((y) => cal(c, serre, y)), oui = (l) => poids(l).map((x) => x > 0.2), P = T.flatMap((C) => oui([...C.pla, ...C.sd])), R = T.flatMap((C) => (c.re.length ? oui(C.rec) : MOIS.map((_, i) => (i === 8 || i === 9) && C.sd.length > 0)));
    memoPousse.set(cle, MOIS.map((_, m) => {
      const i = m + 12; if (R[i]) return 1; let d = 0; while (d < 12 && !P[i - d]) { if (d && R[i - d]) return 0; d++; } if (d === 12) return 0; // récolté depuis, rien de replanté
      while (d < 11 && P[i - d - 1] && !R[i - d - 1]) d++;
      let n = 1; while (n < 12 && !R[i + n]) n++; return Math.max(0.35, Math.min(1, 0.35 + (0.65 * d) / (d + n)));
    }));
  }
  return memoPousse.get(cle)[m];
}
function kgMois(P) { return bilan(P).mois.map((l) => l.reduce((a, x) => a + x.kg, 0)); }
// Les gestes du mois pour ces planches : { recolter, planter, semer } (noms de légumes)
function gestes(planches, m) {
  const G = { recolter: [], planter: [], semer: [], chaud: [] };
  for (const l of bilan(planches).lignes) { const C = cal(l.c, l.serre), n = l.c.nom.split(" (")[0].toLowerCase(), k = (x) => poids(x)[m] > 0.2, avec = (q) => { const x = [combien(l.c, q, l.plants), moitie(C[q], m)].filter(Boolean).join(", "); return x ? `${n} (${x})` : n; }; if (k(C.rec)) G.recolter.push(n); if (k(C.pla)) G.planter.push(avec("pla")); if (k(C.sd)) G.semer.push(avec("sd")); if (k(C.sa)) G.chaud.push(avec("sa")); }
  return Object.fromEntries(Object.entries(G).map(([k, v]) => [k, [...new Set(v)]]));
}
const eau = creerEau({ $, etat: () => S, culture: (id) => CULTURE[id], casesValides: apres.casesAn, enTerre: (id, serre, m) => pousse(CULTURE[id], serre, m) > 0, chaud: () => !!zone().ete, memo, rendre, ouvrirDlg, MOIS_LONG, versPlan: () => $('.onglet[data-v="plan"]').click() });
$("#plusEau").onclick = eau.ouvrir;
const meteo = creerMeteo({ signaler: (l) => signaler("meteo", l), isoJour: () => isoJour(), $, esc, etat: () => S, culture: (id) => CULTURE[id], casesValides: apres.casesAn, enTerre: (id, serre, m) => pousse(CULTURE[id], serre, m) > 0, nomBas: (c) => nomBas(c), memo, rendre, ouvrirDlg, ouvrirPlanche: (p) => { $('.onglet[data-v="plan"]').click(); if (S.terrain) ouvrirPlanche(p); else document.querySelector(`#jardin [data-id="${p.id}"]`)?.scrollIntoView({ block: "center" }); } });
creerRetour({ $, ouvrirDlg });
creerComplete({ $, info: (t) => info(t), ouvrirDlg, isoJour: () => isoJour() });
const monCompte = creerCompte({ $, esc: (t) => esc(t), info: (t) => info(t), demander: (t) => demander(t), ouvrirDlg });
creerSondage({ $, info: (t) => info(t), ouvrirDlg, compte: monCompte, retenu: () => !!adresse });
creerVue3d({ $, etat: () => S, info: (t) => info(t), ouvrirDlg, plants: tousPlants, plantsAn: apres.plantsAn, fiche: fiche3d, meteo, pousse: (id, serre, m) => pousse(CULTURE[id], serre, m), recolte: (id, serre) => cal(CULTURE[id], serre).rec, gestes, kgMois });
// Vue 3D : ce qui est planté là où l'on touche. o : planche ou élément du jardin ; t : le plant touché, s'il y en a un ; la : dit ce qui est en terre au mois regardé (absent : tout le plan).
function fiche3d(o, t, la) {
  const nb = (n) => `${fmt(n)} plant${n > 1 ? "s" : ""}`, ou = esc(jardin.nomDe(o));
  if (!o.cols) return `<b>${ou}</b>`;
  const N = {}; for (const x of la ? apres.plantsAn(o) : tousPlants(o)) N[x.id] = (N[x.id] || 0) + nbPlants(CULTURE[x.id], x.w * x.h);
  if (t) { const c = CULTURE[t.id], q = quandRec({ c, serre: !!o.serre }); return `<div class="v3-tete"><i>${ico(c)}</i><div><b>${nomC(c)}${c.variete ? " " + esc(c.variete) : ""}</b><small>${nb(N[t.id])} · ${ou}${c.lien ? `<br>${apres.etiquette(c)}` : ""}${q && q !== "—" ? `<br>Récolte : ${q}` : ""}</small></div></div>`; }
  const l = Object.keys(N).filter((id) => !la || la(id)); return `<b>${ou}</b>` + (l.length ? `<ul class="v3-liste">${l.map((id) => `<li><i>${ico(CULTURE[id])}</i>${nomC(CULTURE[id])}${CULTURE[id].variete ? " " + esc(CULTURE[id].variete) : ""} · ${nb(N[id])}</li>`).join("")}</ul>` : `<small>${la && Object.keys(N).length ? "Rien en terre à cette période" : "Rien de planté pour l'instant"}</small>`);
}
function montrerPotager(s, meme) { S = s; if (!meme) { histo.length = 0; refaits = []; refaitsAvant = []; essais = {}; ouverte = null; jardin.abandonner(); majAnnuler(); } if (!meme) $("#toast").hidden = true; rendre(); if (!meme) jardin.recadrer(); }
const potagers = creerPotagers({ ...demarrage, repartir() { const n = exemple(); n.climat = S.climat; montrerPotager(n); allerA("plan"); ouvrirAccueil(true); }, montrer: montrerPotager, $, esc, etat: () => S, nettoyer, surface, planVide, info: (t) => info(t), demander: (t) => demander(t), ouvrirDlg, composer: () => suite.ouvrirFaire(true), versPlan: () => { $('.onglet[data-v="plan"]').click(); jardin.demanderTaille(); }, parLeCiel: (creer) => jardin.parLeCiel(creer) });
$("#potDebut").addEventListener("change", (e) => { memo(); poserDebut(e.target.value); rendre(); potagers.redessiner(); info(S.debut ? `Dates recalées : démarrage en ${debutLong(S.debut)}` : "Dates recalées sur une année entière"); });
function poserDebut(v) { if (v) S.debut = v; else delete S.debut; }
const jeu = creerJeu({ $, etat: () => S, tous: potagers.tous, culture: (id) => CULTURE[id], cultures: CULTURES, calPlein: (c, serre) => calPlein(c, serre), abri, moitie, ico, nomBas: (c) => nomBas(c, ""), kgTxt: (g) => kgTxt(g), fmt, isoJour: () => isoJour(), jourTxt: (d) => jourTxt(d), bilan: () => bilan(), memo, rendre, info: (t) => info(t), ouvrirDlg, ouvrirQuand, ouvrirRecolte, ouvrirNote, MOIS_LONG });
$("#plusPotagers").onclick = potagers.ouvrir;
const suite = creerSuite({ ...demarrage, potagers, gestes, MOIS_LONG, avecEtat: (n, f) => { const v = S; try { S = n; return f(); } finally { S = v; } }, $, esc, ico, fmt, etat: () => S, poserEtat: (n) => { S = n; }, planVide, rangeur, jardin, casesValides, plants: tousPlants, nbPlants, hors, bilan, anPlan, abri, uid, nomLibre, memo, rendre, sauver, info: (t) => info(t), demander: (t) => demander(t), ouvrirDlg, isoJour: () => isoJour(), allerPlan: () => { essais = {}; ouverte = null; $('.onglet[data-v="plan"]').click(); } });
const dossier = creerDossier({ demarrage: () => (S.debut ? ` · démarré en ${debutLong(S.debut)}` : ""), quandRec: (l) => quandRec(l), $, etat: () => S, avecPlanches: (l, f) => { const v = S; try { S = { ...v, planches: l }; return f(); } finally { S = v; } }, jardin, bilan, cal, poids, moitie, periode, plants: apres.plantsAn, etiquette: apres.etiquette, nbPlants, casesValides, surface, resumeSol: (p) => sol.resume(p), zone, anPlan, fmt, info: (t) => info(t), ouvrirDlg, isoJour: () => isoJour(), mobile, MOIS, MOIS_LONG, actions: () => ACTIONS });
$("#plusFaire").onclick = () => suite.ouvrirFaire(); $("#plusSuite").onclick = suite.ouvrirSuite; $("#plusDossier").onclick = dossier.ouvrir;
if (window.SIMU) SIMU.appli({ jardin, suite, apres, bilan, casesValides, plants: tousPlants, pousse, cal, culture: (id) => CULTURE[id], etat: () => S, poser(s) { S = s; memoPousse.clear(); rendre(); }, zoneDe: (d) => { const z = Object.keys(DEPTS).find((k) => DEPTS[k].split(" ").includes(d)); return ZONES.find((x) => x.id === z); } }); // page de simulation (dossier simulation/), jamais dans l'appli en ligne
if (location.hostname === "localhost") { window.__J = jardin; window.__R = { R: rangeur, plants, conflits, S: () => S, apres, periode, bilan, jeu, ZONES, cal, rendre, pousse, tousPlants }; } // essais
function ouvrirPlanche(p) { ouverte = p.id; choix = ""; pris.clear(); rendre(); scrollTo(0, 0); majFondu(); }
function versJardin() { ouverte = null; essais = {}; pris.clear(); rendre(); scrollTo(0, 0); }
$("#retour").onclick = async () => { if (!nouveaux().length || (await demander("Quitter sans planter l'aperçu ?"))) versJardin(); };

/* ---------- Dessin sur les cases ----------
   Toucher un plant le sélectionne. Un légume choisi dans la liste s'affiche d'abord en aperçu :
   il est gardé dans `essais` et n'entre dans la planche qu'avec « Planter ». */
let essais = {}, pris = new Set(); // essais : { id de planche : { base, cases } } ; pris : "planche|ligne,colonne"
const vuDe = (p) => (essais[p.id] ? { ...p, cases: essais[p.id].cases, sous: essais[p.id].sous } : p);
const nouveaux = () => S.planches.flatMap((p) => (essais[p.id] ? tousPlants(vuDe(p)).filter((t) => casesDe(t).some((k) => (t.sous ? p.sous?.[k] : p.cases[k]) !== t.id)).map((t) => ({ ...t, expo: p.expo })) : []));
const plantsPris = () => S.planches.flatMap((p) => plants(p).filter((t) => pris.has(p.id + "|" + t.r + "," + t.c)).map((t) => ({ ...t, p })));
// La planche a changé entre-temps (taille, annulation…) : son aperçu ne vaut plus.
const signe = (p) => JSON.stringify([p.cols, p.rows, p.cases, p.sous]);
function menage() {
  for (const id of Object.keys(essais)) {
    const p = S.planches.find((x) => x.id === id), e = essais[id];
    if (!p || e.sign !== signe(p) || (S.terrain && id !== ouverte)) delete essais[id];
  }
  const la = new Set(plantsPris().map((t) => t.p.id + "|" + t.r + "," + t.c));
  pris = new Set([...pris].filter((k) => la.has(k)));
}
const compte = (liste) => {
  const n = {};
  for (const t of liste) n[t.id] = (n[t.id] || 0) + nbPlants(CULTURE[t.id], t.w * t.h);
  return Object.entries(n).map(([id, k]) => `${nomBas(CULTURE[id])}\u00a0×\u00a0${k}`).join(", ");
};
/* ---------- Compteur en direct ----------
   Les kilos et les euros montent pendant que le doigt glisse, aperçu compris. */
let cpt = null, cptImage = 0, cptBut = null;
const calme = matchMedia("(prefers-reduced-motion: reduce)");
function compter() {
  const B = bilan(S.planches.map(vuDe)); cptBut = { kg: B.kg, eur: B.eur }; cpt ||= { pid: S.pid, ...cptBut };
  for (const a of document.querySelectorAll("#jardin .planche")) { const p = S.planches.find((x) => x.id === a.dataset.id), e = a.querySelector(".kg-p"); if (p && e) e.textContent = `≈ ${kgEst(kgDe(vuDe(p)))}`; }
  if (!cptImage) avancer();
}
function avancer() {
  cptImage = 0; let loin = false;
  for (const k of ["kg", "eur"]) { const e = cptBut[k] - cpt[k]; if (calme.matches || Math.abs(e) < 0.5) cpt[k] = cptBut[k]; else { cpt[k] += e * 0.22; loin = true; } }
  if ($("#cptKg")) { $("#cptKg").textContent = kgBandeau(cpt.kg); $("#cptEur").textContent = eurEst(cpt.eur); }
  if (loin) cptImage = requestAnimationFrame(avancer);
}
// Ce que l'aperçu ajoute : « + 4,5 kg · 18 € »
function gain() { const a = bilan(), b = bilan(S.planches.map(vuDe)), k = b.kg - a.kg; return k > 0.0005 ? `<span class="gain">+ ${kgEst(k)} · ${eurEst(b.eur - a.eur)} €</span>` : ""; }
// Au-dessus du doigt pendant le geste ; s'efface toute seule une fois le doigt levé.
let gainFin = 0;
function gainAuDoigt() {
  const e = $("#gainDoigt"), t = gain().replace(/<[^>]+>/g, ""); clearTimeout(gainFin);
  if (!t || !trait) return void e.classList.remove("la");
  if (e.textContent !== t) { e.textContent = t; if (!calme.matches) e.animate?.([{ scale: 1.14 }, { scale: 1 }], 200); }
  const l = e.offsetWidth / 2 + 8, y = trait.y - 74;
  e.style.left = Math.max(l, Math.min(largeurPage() - l, trait.x)) + "px"; e.style.top = (y < 8 ? trait.y + 44 : y) + "px"; e.classList.add("la");
  if (!peint) gainFin = setTimeout(() => e.classList.remove("la"), 1100);
}
let direct = 0; // pendant le geste : une mise à jour par image
const enDirect = () => { direct ||= requestAnimationFrame(() => { direct = 0; if (peint) { rendreBarre(); compter(); gainAuDoigt(); } }); };
function rendreBarre() {
  const neuf = nouveaux(), sel = plantsPris(), b = $("#barre");
  b.hidden = !neuf.length && !sel.length;
  document.querySelector(".palette").classList.toggle("occupe", !b.hidden);
  b.className = neuf.length ? "barre apercu" : "barre";
  b.innerHTML = neuf.length ? `<p><b>Aperçu :</b> ${compte(neuf)}${gain()}${neuf.some((t) => manqueSoleil(t.expo, t.id)) ? ' <b class="manque">Pas assez de soleil ici.</b>' : ""}</p><div><button type="button" class="btn" data-b="non">Annuler</button><button type="button" class="btn plein" data-b="planter">Planter</button></div>`
    : sel.length ? `<p><b>Choisi :</b> ${compte(sel)}</p><div><button type="button" class="btn" data-b="rien" aria-label="Ne plus sélectionner">✕</button>${new Set(sel.map((t) => t.id)).size === 1 ? '<button type="button" class="btn" data-b="fiche">Fiche</button>' : ""}${new Set(sel.map((t) => base(t.id))).size === 1 ? '<button type="button" class="btn" data-b="variete">Variété</button>' : ""}${new Set(sel.map((t) => base(t.id))).size === 1 && !petit(sel[0].id) ? '<button type="button" class="btn" data-b="associer">Associer</button>' : ""}<button type="button" class="btn rouge" data-b="enlever">Enlever</button></div>` : "";
  majAnnuler();
}
$("#barre").addEventListener("click", (e) => {
  const a = e.target.closest("button")?.dataset.b;
  if (!a) return;
  $("#gainDoigt").classList.remove("la");
  if (a === "planter") { const E = essais, n = compte(nouveaux()); memo(); for (const p of S.planches) if (E[p.id]) { apres.changer(p, E[p.id].cases); p.cases = E[p.id].cases; p.sous = E[p.id].sous; } essais = {}; info(`Planté : ${n} ✔`); return rendre(); }
  if (a === "enlever") { const l = plantsPris(); memo(); for (const t of l) for (const k of casesDe(t)) { delete t.p.cases[k]; if (t.p.sous) delete t.p.sous[k]; } pris.clear(); return rendre(); }
  if (a === "associer") { const l = plantsPris(); return ouvrirAsso(l[0].id, l.map((t) => casesDe(t).map((k) => sousDe(t.p)[k]).find(Boolean)).find(Boolean) || "", true, (id) => {
    memo(); for (const t of l) { t.p.sous = { ...t.p.sous }; for (const k of casesDe(t)) delete t.p.sous[k]; if (id) Object.assign(t.p.sous, pied(t, id, t.p)); }
    rendre(); info(id ? `${avecPied(l[0].id, id)} ✔` : "Association retirée"); }); }
  if (a === "variete") { const l = plantsPris(); return ouvrirVarietes(l[0].id, (id) => { memo(); for (const t of l) for (const k of casesDe(t)) t.p.cases[k] = CULTURE[id].variete ? avecVariete(t.id, CULTURE[id].variete) : racine(t.id); for (const t of l) connue(t.p.cases[t.r + "," + t.c]); rendre(); info(`${nomBas(CULTURE[id])} : c'est noté ✔`); }); }
  if (a === "fiche") return ouvrirFiche(plantsPris()[0].id);
  if (a === "non") essais = {};
  pris.clear(); rendreJardin();
});
function selectionner(el, bascule) {
  if (!el?.classList.contains("case")) return;
  const p = S.planches.find((x) => x.id === el.dataset.p), t = p && plants(p).find((x) => casesDe(x).includes(el.dataset.k));
  if (!t) { if (bascule) pris.clear(); return; }
  const k = p.id + "|" + t.r + "," + t.c;
  if (bascule && pris.has(k)) pris.delete(k); else pris.add(k);
}
function poser(el, toucher) {
  if (!el || !el.classList.contains("case")) return;
  const vrai = S.planches.find((x) => x.id === el.dataset.p), k = el.dataset.k;
  if (!vrai) return;
  if (!choix || (toucher && vrai.cases[k])) { // rien à planter, ou un plant déjà là : on sélectionne
    if (choix && Object.keys(essais).length) return info("Validez d'abord l'aperçu, ou annulez-le.");
    if (choix) { choix = ""; rendrePastilles(); rendreFiche(); }
    selectionner(el, toucher); return peindreCases(el.parentElement, vrai);
  }
  pris.clear();
  const E = (essais[vrai.id] ||= { base: vrai.cases, sign: signe(vrai), cases: { ...vrai.cases }, sous0: vrai.sous, sous: { ...vrai.sous } });
  const p = vuDe(vrai);
  const [r, c] = k.split(",").map(Number), cu = CULTURE[choix];
  const liste = plants(p), de = {};
  for (const t of liste) for (const x of casesDe(t)) de[x] = t;
  // Retoucher un plant de l'aperçu l'enlève ; ce qui est déjà planté n'est jamais remplacé.
  if (de[k]) { if (toucher && !vrai.cases[k]) for (const x of casesDe(de[k])) if (!vrai.cases[x]) { delete p.cases[x]; delete p.sous[x]; } return peindreCases(el.parentElement, vrai); }
  if (duo && !(petit(duo) !== petit(choix))) { // deux légumes de même gabarit : un rang de l'un, un rang de l'autre
    if (!poserRangs(p, r, c, de) && toucher) return info(`Pas assez de place ici pour ${nomBas(cu)} et ${nomBas(CULTURE[duo])} côte à côte.`);
  } else {
    // Avec un petit et un gros, le petit va au pied du gros.
    const id = duo && petit(choix) ? duo : choix, cu = CULTURE[id];
    // Parmi les emplacements qui contiennent la case touchée, celui qui dérange le moins.
    const [w, h] = forme(cu, p);
    let mieux = null;
    for (let i = Math.max(0, r - h + 1); i <= Math.min(r, p.rows - h); i++) for (let j = Math.max(0, c - w + 1); j <= Math.min(c, p.cols - w); j++) {
      const t = { r: i, c: j, w, h };
      if (p.rond && casesDe(t).some((x) => hors(p, ...x.split(",").map(Number)))) continue;
      const cout = casesDe(t).reduce((a, x) => a + (!de[x] ? 0 : de[x].id !== id ? 100 : cu.place && !de[x].etroit ? 100 : 0.3), 0)
        + (i % h ? 0.2 : 0) + (j % w ? 0.2 : 0) + ((r - i + c - j) * (jardin.sensVu(p).envers ? -1 : 1)) / 100;
      if (!mieux || cout < mieux.cout) mieux = { ...t, cout };
    }
    if (!mieux || mieux.cout >= 100) {
      if (!toucher) return;
      return info(`Pas assez de place ici : ${espace(cu)}.`);
    }
    for (const x of casesDe(mieux)) p.cases[x] = id;
    if (duo) Object.assign(p.sous, pied(mieux, id === duo ? choix : duo, p));
  }
  peindreCases(el.parentElement, vrai);
}
// Un bloc de deux rangs : le légume choisi au-dessus, son associé dessous (côte à côte si la planche est trop étroite).
function poserRangs(p, r, c, de) {
  const [wa, ha] = forme(CULTURE[choix], p), [wb, hb] = forme(CULTURE[duo], p), W = Math.max(wa, wb), H = ha + hb;
  const bloc = H <= p.rows ? [W, H, [...Array(Math.floor(W / wa))].map((_, i) => [choix, 0, i * wa, wa, ha]).concat([...Array(Math.floor(W / wb))].map((_, i) => [duo, ha, i * wb, wb, hb]))] : [wa + wb, Math.max(ha, hb), [[choix, 0, 0, wa, ha], [duo, 0, wa, wb, hb]]];
  const [w, h, L] = bloc; let mieux = null;
  for (let i = Math.max(0, r - h + 1); i <= Math.min(r, p.rows - h); i++) for (let j = Math.max(0, c - w + 1); j <= Math.min(c, p.cols - w); j++) {
    const ks = L.flatMap(([id, y, x, l, k]) => casesDe({ r: i + y, c: j + x, w: l, h: k }).map((q) => [q, id]));
    if (!ks.some(([q]) => q === r + "," + c) || ks.some(([q]) => de[q] || hors(p, ...q.split(",").map(Number)))) continue;
    const cout = (i % h ? 0.2 : 0) + (j % w ? 0.2 : 0) + ((r - i + c - j) * (jardin.sensVu(p).envers ? -1 : 1)) / 100;
    if (!mieux || cout < mieux.cout) mieux = { ks, cout };
  }
  if (!mieux) return false;
  for (const [q, id] of mieux.ks) p.cases[q] = id;
  return true;
}
// On met à jour les cases en place : les recréer couperait le geste du doigt.
function peindreCases(grille, vrai) {
  const p = vuDe(vrai), D = dessin(p, conflits([p]));
  for (const x of grille.children) {
    if (!x.dataset.k) continue;
    const d = D[x.dataset.k], html = d ? d.html : "";
    if ((x.dessin ?? null) !== html) { x.dessin = html; x.innerHTML = html; }
    x.title = d ? d.nom : "";
  }
  enDirect();
}
/* ---------- Annuler : instantanés du potager avant chaque modification ---------- */
const histo = [];
let voix = null; // la dictée en direct (voix.js)
let refaits = [], refaitsAvant = []; // ce qui a été annulé et peut être refait, jusqu'à la prochaine modification
function memo() { histo.push(JSON.stringify(S)); if (histo.length > 50) histo.shift(); refaitsAvant = refaits; refaits = []; majAnnuler(); }
function majAnnuler() { $("#btnAnnuler").disabled = $("#planAnnuler").hidden = !histo.length && !Object.keys(essais).length && !jardin.enAttente(); $("#planRefaire").hidden = !refaits.length; }
function annuler() {
  if (voix?.annuler()) return; // pendant la dictée : la dernière demande dite
  if (jardin.abandonner()) return;
  if (Object.keys(essais).length) { essais = {}; return rendreJardin(); } // d'abord l'aperçu en cours
  if (!histo.length) return;
  refaits.push(JSON.stringify(S));
  S = JSON.parse(histo.pop());
  majAnnuler(); rendre(); if (!surCarte()) info("Modification annulée");
}
const surCarte = () => !!$("#planAnnuler").closest("div").offsetParent; // sur la carte, le changement se voit : pas de message par-dessus les boutons
function refaire() {
  if (!refaits.length) return;
  histo.push(JSON.stringify(S)); S = JSON.parse(refaits.pop());
  majAnnuler(); rendre(); if (!surCarte()) info("Modification refaite");
}
$("#btnAnnuler").onclick = $("#planAnnuler").onclick = annuler;
$("#planRefaire").onclick = refaire;
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest("input, select, textarea")) { e.preventDefault(); annuler(); }
});

const finMemo = () => { if (histo[histo.length - 1] === JSON.stringify(S)) { histo.pop(); refaits = refaitsAvant; majAnnuler(); } }; // rien n'a changé

const J = $("#jardin");
/* Souris : on peint dès l'appui. Doigt : toucher = une case, glisser de côté = plusieurs,
   glisser vers le haut ou le bas = faire défiler la page (touch-action: pan-y), sans rien peindre. */
let geste = null, trait = null; // trait : dernier point du geste
const commencer = (el) => { peint = true; poser(el, true); };
J.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".case"); trait = { x: e.clientX, y: e.clientY };
  if (!el || e.button > 0 || !e.isPrimary) return;
  if (e.pointerType === "touch") { geste = { el, x: e.clientX, y: e.clientY }; return; }
  e.preventDefault(); commencer(el);
});
J.addEventListener("pointermove", (e) => {
  if (geste && !peint && Math.abs(e.clientX - geste.x) > 8 && Math.abs(e.clientX - geste.x) > Math.abs(e.clientY - geste.y)) commencer(geste.el);
  if (!peint) return;
  // Un geste rapide saute des carrés de 25 cm : on repasse sur tout le trajet.
  const a = trait || { x: e.clientX, y: e.clientY }, n = Math.min(60, Math.max(1, Math.ceil(Math.hypot(e.clientX - a.x, e.clientY - a.y) / 6)));
  let avant = null;
  for (let i = 1; i <= n; i++) { const el = document.elementFromPoint(a.x + ((e.clientX - a.x) * i) / n, a.y + ((e.clientY - a.y) * i) / n)?.closest(".case"); if (el && el !== avant) poser(el); avant = el; }
  trait = { x: e.clientX, y: e.clientY }; enDirect();
});
const fin = () => {
  if (!peint) return;
  peint = false;
  rendreJardin(); gainAuDoigt();
};
addEventListener("pointerup", () => { if (geste && !peint) commencer(geste.el); geste = null; fin(); });
addEventListener("pointercancel", () => { geste = null; fin(); });

J.addEventListener("change", (e) => {
  const p = S.planches.find((x) => x.id === e.target.closest(".planche")?.dataset.id);
  if (!p) return;
  const a = e.target.dataset.a;
  memo();
  if (a === "serre") p.serre = e.target.checked;
  if (a === "nom") p.nom = e.target.value.trim() || (estBac(p) ? "Bac" : "Planche");
  if (a === "l") p.cols = Math.max(1, Math.min(120, Math.round(e.target.value * PAS) || 1));
  if (p.rond) p.cols = p.rows = Math.max(2, Math.min(40, p.cols));
  if (a === "w") p.rows = Math.max(1, Math.min(40, Math.round(e.target.value * PAS) || 1));
  rendre();
});
J.addEventListener("click", async (e) => {
  if (e.target.closest("#ajout")) {
    memo();
    S.planches.push({ id: uid(), nom: nomLibre("Planche"), cols: 16, rows: 4, cases: {} });
    return rendre();
  }
  const pr = e.target.closest('[data-a="proteger"]'); if (pr) return protege.ouvrir(S.planches.find((p) => p.id === pr.closest(".planche").dataset.id));
  const ge = e.target.closest('[data-genre]'); if (ge) { const p = S.planches.find((x) => x.id === ge.closest(".planche").dataset.id); if (genreDe(p) !== ge.dataset.genre) { memo(); sol.genre(p, ge.dataset.genre); rendre(); } return; }
  const ap = e.target.closest('[data-a="apres"]'); if (ap) return apres.ouvrir(S.planches.find((p) => p.id === ap.closest(".planche").dataset.id));
  const so = e.target.closest('[data-a="sol"]'); if (so) return sol.ouvrir(S.planches.find((p) => p.id === so.closest(".planche").dataset.id));
  const b = e.target.closest('[data-a="suppr"]');
  if (!b) return;
  const p = S.planches.find((x) => x.id === b.closest(".planche").dataset.id);
  if (Object.keys(p.cases).length && !(await demander(`Supprimer « ${p.nom} » ?`))) return;
  memo();
  S.planches = S.planches.filter((x) => x !== p);
  rendre();
});
// Fondu au bord de la liste tant qu'il reste des légumes à faire défiler.
function majFondu() {
  const e = $("#pastilles");
  const reste = mobile.matches ? e.scrollWidth - e.clientWidth - e.scrollLeft : e.scrollHeight - e.clientHeight - e.scrollTop;
  e.classList.toggle("plus", reste > 4);
}
$("#pastilles").addEventListener("scroll", majFondu, { passive: true });
$("#cherche").addEventListener("input", () => { rendrePastilles(); $("#pastilles").scrollTo(0, 0); majFondu(); });
$("#cherche").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const c = trouves()[0];
  if (c) { choix = c.id; $("#cherche").value = ""; rendrePastilles(); rendreFiche(); rendreJardin(); majFondu(); }
  document.querySelector(".palette").classList.remove("recherche");
  e.target.blur();
  $("#pastilles .sel")?.scrollIntoView({ inline: "center", block: "nearest" });
});
let largeur = innerWidth;
addEventListener("resize", () => { majFondu(); if (innerWidth !== largeur) { largeur = innerWidth; rendreJardin(); } jardin.rendre(); });
$("#pastilles").addEventListener("click", (e) => {
  const b = e.target.closest(".pas");
  if (!b) return;
  if (b.dataset.loupe) { // sur téléphone, le champ de recherche s'ouvre à la demande
    if (document.querySelector(".palette").classList.toggle("recherche")) $("#cherche").focus();
    else { $("#cherche").value = ""; rendrePastilles(); majFondu(); }
    return;
  }
  if (mobile.matches && b.dataset.id && b.dataset.id === base(choix)) return ouvrirFiche(); // 2e toucher : fiche en grand
  choix = b.dataset.id === base(choix) ? "" : b.dataset.id;
  const cherche = sansAccent($("#cherche").value.trim()); // cherché par sa variété : on la choisit avec
  if (choix && cherche && !sansAccent(CULTURE[choix].nom).includes(cherche)) { const v = variantes(choix, cherche)[0]; if (v) { choix = avecVariete(choix, v.n); connue(choix); } }
  if (choix) pris.clear();
  if (mobile.matches && $("#cherche").value) { $("#cherche").value = ""; document.querySelector(".palette").classList.remove("recherche"); }
  rendrePastilles(); rendreFiche(); rendreJardin();
});
document.querySelectorAll(".onglet").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".onglet").forEach((x) => { x.classList.toggle("actif", x === b); x.setAttribute("aria-current", x === b ? "page" : "false"); });
  if (document.body.dataset.vue !== b.dataset.v) scrollTo(0, 0);
  document.querySelectorAll(".vue").forEach((v) => v.classList.toggle("active", v.id === "v-" + b.dataset.v));
  if (b.dataset.v === "plan" && document.body.dataset.vue === "plan" && ouverte) versJardin(); // retoucher « Plan » ramène au jardin
  document.body.dataset.vue = b.dataset.v; if (b.dataset.v === "aujardin") for (const q of ["plan", "meteo"]) signaler(q, aFaire[q].map((x) => x.slice(x.indexOf(":") + 1)));
  majFondu(); jardin.rendre();
}));

/* Détail du graphique. À la souris : le légume survolé. Au doigt : toucher un mois montre tout le mois ; la bulle part dès qu'on défile ou qu'on touche ailleurs. */
const bulle = $("#bulle"), cacherBulle = () => { bulle.hidden = true; };
// Toujours entière dans l'écran : au-dessus du point visé, sinon dessous.
function poserBulle(html, x, y) {
  bulle.innerHTML = html; bulle.hidden = false; bulle.style.left = bulle.style.top = "0px";
  const w = bulle.offsetWidth, h = bulle.offsetHeight, W = document.documentElement.clientWidth;
  bulle.style.left = Math.max(8, Math.min(x, W - w - 8)) + "px"; bulle.style.top = Math.max(8, Math.min(y - h - 10 >= 8 ? y - h - 10 : y + 14, innerHeight - h - 8)) + "px";
}
$("#graph").addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const i = e.target.closest("[data-info]"); i ? poserBulle(esc(i.dataset.info), e.clientX + 12, e.clientY) : cacherBulle();
});
$("#graph").addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") cacherBulle(); });
let colVue = null, doigt = false;
document.addEventListener("pointerdown", (e) => { doigt = e.pointerType !== "mouse"; colVue = bulle.hidden ? null : colVue; cacherBulle(); }, true);
$("#graph").addEventListener("click", (e) => {
  const c = e.target.closest(".col"); if (!doigt || !c || c === colVue) return void (colVue = null); // deuxième toucher : on ferme
  const l = [...c.querySelectorAll("[data-info]")].map((x) => x.dataset.info), r = c.getBoundingClientRect(), t = c.getAttribute("aria-label"); colVue = c;
  poserBulle(`<b>${esc(t[0].toUpperCase() + t.slice(1))}</b>${l.slice(0, 6).map((x) => `<span>${esc(x)}</span>`).join("")}${l.length > 6 ? `<span>et ${l.length - 6} autre${l.length > 7 ? "s" : ""}</span>` : ""}`, r.left + r.width / 2 - 90, (c.querySelector("[data-info]") || c).getBoundingClientRect().top);
});
addEventListener("scroll", cacherBulle, { passive: true, capture: true });
for (const o of document.querySelectorAll(".onglet")) o.addEventListener("click", cacherBulle);

/* ---------- Mode « Au jardin » : cette semaine + carnet de récolte ---------- */
const recoltes = () => (S.recoltes ||= []);
const auj = () => new Date();
// Position de la date dans l'année, en mois (0 = 1er janvier, 11,5 = mi-décembre).
const posAn = (d = auj()) => d.getMonth() + (d.getDate() - 1) / new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
const SEMAINE = 7 / 30.4;
function cetteSemaine(segs) {
  const p = posAn(), q = p + SEMAINE;
  return segs.some(([a, b]) => (a < q && b > p) || (q > 12 && a < q - 12));
}
const moisDe = (x) => MOIS_LONG[((Math.floor(x) % 12) + 12) % 12];
const debutTxt = (x) => { const f = x - Math.floor(x); return (f < 0.2 ? "début " : f < 0.6 ? "mi-" : "fin ") + moisDe(x); };
const finTxt = (x) => { const f = x - Math.floor(x); return f < 0.05 ? "fin " + moisDe(x - 1) : (f < 0.4 ? "début " : f < 0.7 ? "mi-" : "fin ") + moisDe(x); };
// « Est-ce qu'il est encore temps ? » pour une action (segments de l'année).
function etat(segs) {
  if (!segs.length) return null;
  const p = posAn();
  const s = segs.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < s.length; i++) if (s[i][0] <= s[i - 1][1] + 0.01) { s[i - 1][1] = Math.max(s[i - 1][1], s[i][1]); s.splice(i--, 1); }
  if (s.length > 1 && s[0][0] <= 0.01 && s[s.length - 1][1] >= 11.99) { const d = s.shift(); s[s.length - 1][1] = 12 + d[1]; }
  for (const [a, b] of s) if ((a <= p && p < b) || (a <= p + 12 && p + 12 < b)) return { oui: true, txt: "jusqu'à " + finTxt(b) };
  const suiv = s.map(([a]) => (a > p ? a : a + 12)).sort((x, y) => x - y)[0];
  return { oui: false, txt: "à partir de " + debutTxt(suiv) };
}
// Clé de l'action, couleur, titre, verbe dans la fiche « encore temps ? », ce qu'on coche.
const ACTIONS = [
  ["sa", "sem", "À semer au chaud", "Semer au chaud", "sem"],
  ["sd", "sem", "À semer en place", "Semer en place", "sem"],
  ["pla", "pla", "À planter", "Planter", "pla"],
  ["rec", "rec", "À récolter", "Récolter", null],
];
const AIDE_ACTION = { sa: "En godets, à l'intérieur ou en serre chauffée.", sd: "Directement dans la terre du potager." };
const cleL = (l) => l.c.idb + (l.serre ? "|s" : "") + (l.c.lien ? "|" + l.c.rang + l.c.lien : "");
// Coché à la voix, sans dire lequel : compte pour le légume qui en suit un autre s'il n'y en a pas ailleurs.
const cleSeule = (l) => (l.c.lien && !S.planches.some((p) => !!p.serre === !!l.serre && casesValides(p).some(([, id]) => base(id) === l.c.idb)) ? l.c.idb + (l.serre ? "|s" : "") : "");
const puce = (l, coul, k, quand) => { const q = [k ? combien(l.c, k, l.plants) : "", quand].filter(Boolean).join(", "); return `<button type="button" class="chip ${coul}" data-quand="${cleL(l)}"><span class="mini">${ico(l.c)}</span>${nomL(l)}${q ? ` <b class="combien">${q}</b>` : ""}</button>`; };
const isoJour = (d = auj()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const jourTxt = (s) => { const [, m, j] = s.split("-").map(Number); return `${j === 1 ? "1er" : j} ${MOIS_LONG[m - 1]}`; };
// Une tâche cochée reste « faite » 4 mois ; 3 semaines pour les légumes qu'on ressème souvent (salades, radis…).
function faitLe(l, quoi) {
  const F = S.faits || {}, d = quoi && (F[cleL(l) + "|" + quoi] || (l.c.lien && F[cleSeule(l) + "|" + quoi]));
  if (!d) return null;
  const jours = (new Date(isoJour()) - new Date(d)) / 864e5;
  return jours <= (FRAIS.has(l.c.idb) ? 21 : 120) ? d : null;
}
// Un point sur l'onglet « Au jardin » : quelque chose à faire (semis, plantation, gel…) que l'on n'a pas encore vu.
const CLE_VU = "planif-potager-vu", aFaire = { plan: [], meteo: [] };
function signaler(quoi, l) {
  aFaire[quoi] = l.map((x) => S.pid + ":" + x); const tout = [...aFaire.plan, ...aFaire.meteo], b = document.querySelector('.onglet[data-v="aujardin"]'); let vu = []; try { vu = JSON.parse(localStorage.getItem(CLE_VU)) || []; } catch { /* rien */ }
  if (document.body.dataset.vue === "aujardin") { vu = tout; try { localStorage.setItem(CLE_VU, JSON.stringify(tout)); } catch { /* mémoire pleine : le point reviendra */ } }
  const neuf = !S.exemple && tout.some((x) => !vu.includes(x)); b.classList.toggle("neuf", neuf); if (neuf) b.setAttribute("aria-label", "Au jardin, du nouveau à faire"); else b.removeAttribute("aria-label");
}
function rendreAuJardin(B) {
  meteo.dessiner();
  const d = auj();
  $("#titreSemaine").textContent = `Cette semaine · ${jourTxt(isoJour(d))}`;
  const dansPlan = new Set(B.lignes.map((l) => l.c.idb));
  let html = "", autresHtml = "", nAutres = 0; const avant = avantDebut();
  const faits = new Map(), signes = [];
  for (const [k, coul, titre, , quoi] of ACTIONS) {
    const saison = B.lignes.filter((l) => cetteSemaine(calAuj(l.c, l.serre)[k]));
    const miens = saison.filter((l) => !faitLe(l, quoi));
    for (const l of saison) if (faitLe(l, quoi)) faits.set(cleL(l) + quoi, [l, coul, quoi]);
    const autres = k === "rec" ? [] : CULTURES.filter((c) => !dansPlan.has(c.idb) && cetteSemaine(calAuj(c)[k])).map((c) => ({ c, serre: false }));
    const aide = AIDE_ACTION[k] ? `<p class="aussi">${AIDE_ACTION[k]}</p>` : "";
    if (k !== "rec") signes.push(...miens.map((l) => k + cleL(l)));
    if (miens.length) html += `<div class="groupe"><h3>${titre}</h3>${aide}<div class="chips">${miens.map((l) => puce(l, coul, k)).join("")}</div></div>`;
    if (autres.length) { nAutres += autres.length; autresHtml += `<div class="groupe"><h3>${titre}</h3><div class="chips autres">${autres.map((l) => puce(l, coul)).join("")}</div></div>`; }
  }
  for (const [titre, l] of protege.semaine()) signes.push(...l.map(([p]) => titre + p.nom));
  for (const [titre, l] of protege.semaine()) html += `<div class="groupe"><h3>${titre}</h3><ul class="pro-liste">${l.map(([p, t]) => `<li><button type="button" data-protege="${p.id}"><b>${esc(p.nom)}</b> ${esc(t)}</button></li>`).join("")}</ul></div>`;
  const libres = apres.bientot(); signes.push(...libres.map((x) => "libre" + x.p.nom + x.A)); signaler("plan", signes);
  if (libres.length) html += `<div class="groupe"><h3>Une place se libère</h3><ul class="pro-liste">${libres.map(({ p, A, quand }) => `<li><button type="button" data-libre="${p.id}" data-a="${A}"><b>${esc(p.nom)}</b> ${nomBas(CULTURE[A])}, ${quand} : voir quoi mettre après</button></li>`).join("")}</ul></div>`;
  const ouvert = $("#semaine details")?.open ?? !B.lignes.length;
  $("#semaine").innerHTML = (avant && B.lignes.length ? `<p class="note">Votre potager démarre en ${debutLong(S.debut)}.${html ? "" : " Rien à faire d'ici là pour vos légumes."}</p>` : "") + (avant && B.lignes.length && !html ? "" : html ? html + `<p class="note">Touchez un légume pour voir comment faire, jusqu'à quand, ou cocher ce qui est fait.</p>`
    : `<p class="note">${!B.lignes.length ? "Votre plan est vide : dessinez-le dans l'onglet Plan pour avoir votre liste ici." : faits.size ? "Tout est fait pour cette semaine, bravo." : "Rien à faire pour vos légumes cette semaine : paillage et repos du sol."}</p>`) +
    (faits.size ? `<div class="groupe faits"><h3>Déjà fait</h3><div class="chips">${[...faits.values()].map(([l, coul, quoi]) => puce(l, coul).replace("</button>", ` <small>${quoi === "sem" ? "semé" : "planté"} ✓</small></button>`)).join("")}</div></div>` : "") +
    (nAutres ? `<details class="saison" ${ouvert ? "open" : ""}><summary>Aussi de saison, hors de votre plan</summary>${autresHtml}</details>` : "");
  rendreCarnet(B); rendreNotes(); journal.afficher();
}
for (const id of ["#semaine", "#mois"]) $(id).addEventListener("click", (e) => {
  const li = e.target.closest("[data-libre]"); if (li) return apres.ouvrir(S.planches.find((p) => p.id === li.dataset.libre), li.dataset.a);
  const pr = e.target.closest("[data-protege]"); if (pr) return protege.ouvrir(S.planches.find((p) => p.id === pr.dataset.protege));
  const b = e.target.closest("[data-quand]");
  if (!b) return;
  const l = bilan().lignes.find((x) => cleL(x) === b.dataset.quand), [c, s] = b.dataset.quand.split("|");
  l ? ouvrirQuand(l.c, l.serre) : ouvrirQuand(CULTURE[c], s === "s");
});
let quandL = null;
function ouvrirQuand(c, serre) {
  quandL = { c, serre };
  rendreQuand();
  $("#quandRecolte").hidden = !c.rdt;
  $("#quandDlg").returnValue = "";
  ouvrirDlg("#quandDlg");
}
// Encore temps ? En tenant compte du démarrage : cette année d'abord, sinon la première année où ce sera possible.
function etatDe(c, serre, k) {
  if (!S.debut) return etat(calPlein(c, serre)[k]);
  const an = auj().getFullYear(), C = cal(c, serre, an)[k], e = etat(C), p = posAn(); if (e?.oui) return e;
  if (C.some(([a]) => a > p)) return etat(C.filter(([a]) => a > p));
  for (let n = 1; n < 4; n++) { const s = cal(c, serre, an + n)[k]; if (s.length) return { oui: false, txt: `à partir de ${debutTxt(Math.min(...s.map(([a]) => a)))} ${an + n}` }; }
  return null;
}
function rendreQuand() {
  const l = quandL, { c, serre } = l;
  const L = bilan().lignes.filter((x) => cleL(x) === cleL(l)), auPlan = L.length > 0, nb = L.reduce((a, x) => a + x.plants, 0) || Math.max(1, Math.round(c.dens)), modele = L.length === 1 ? L[0].c : c;
  const ou = S.planches.map((p) => [p, !!p.serre === !!serre ? apres.plantsAn(p).filter((t) => apres.de(t.id).id === c.id || (!c.lien && !CULTURE[t.id].lien && base(t.id) === c.idb)).reduce((a, t) => a + nbPlants(CULTURE[t.id], t.w * t.h), 0) : 0]).filter((x) => x[1]);
  const vus = new Set();
  const lignes = ACTIONS.map(([k, , , verbe, quoi]) => {
    const e = etatDe(c, serre, k);
    if (!e) return "";
    const fait = faitLe(l, quoi);
    if (fait && vus.has(quoi)) return "";
    if (fait) {
      vus.add(quoi);
      return `<li class="oui"><b>${quoi === "sem" ? "Semé" : "Planté"} ✓</b><span>le ${jourTxt(fait)}</span><button type="button" class="btn" data-fait="${quoi}" data-non="1">Décocher</button></li>`;
    }
    const cocher = auPlan && quoi && e.oui ? `<button type="button" class="btn" data-fait="${quoi}">C'est fait</button>` : "";
    return `<li class="${e.oui ? "oui" : "non"}"><b>${verbe}</b><span>${e.oui ? "Oui, " : "Pas maintenant, "}${e.txt}</span>${cocher}${quoi ? `<p class="comment">${auPlan ? "" : "Pour 1 m² : "}${commentFaire(modele, k, nb)}</p>` : ""}</li>`;
  }).join("");
  $("#quand").innerHTML = `<h2 class="titre-ico"><i style="--c:${c.c}">${ico(c)}</i><span>${nomL(l)}</span></h2><ul class="etats">${lignes}</ul>` +
    (ou.length ? `<p class="note">Sur votre plan : ${ou.map(([p, n]) => `${arrondi(n)} dans ${esc(p.nom)}`).join(", ")}.</p>` : "") +
    (c.sd && c.pl ? `<p class="note">Semer ou planter : choisissez une seule façon.</p>` : "") +
    (auPlan && FRAIS.has(c.idb) && c.idb !== "pois" ? `<p class="note">Vous pouvez semer en plusieurs fois, toutes les 3 semaines, pour récolter plus longtemps.</p>` : "") +
    (abri(c, serre) ? `<p class="note">Dans votre climat : plutôt sous serre ou tunnel.</p>` : "");
}
$("#quand").addEventListener("click", (e) => {
  const b = e.target.closest("[data-fait]");
  if (!b) return;
  memo();
  const cle = cleL(quandL) + "|" + b.dataset.fait;
  S.faits ||= {};
  if (b.dataset.non) { delete S.faits[cle]; if (cleSeule(quandL)) delete S.faits[cleSeule(quandL) + "|" + b.dataset.fait]; } else S.faits[cle] = isoJour();
  rendre(); rendreQuand();
});
$("#quandDlg").addEventListener("close", () => { if ($("#quandDlg").returnValue === "recolte") ouvrirRecolte(quandL.c.idb); });

/* Carnet de récolte */
let rId = null, rG = 0;
function ouvrirRecolte(id) {
  $("#chercheRecolte").value = "";
  $("#dateRecolte").value = $("#dateRecolte").max = isoJour();
  rendreChoixLegumes();
  id ? choisirRecolte(id) : etapeRecolte("legume");
  ouvrirDlg("#recolteDlg");
}
function etapeRecolte(e) { $("#etapeLegume").hidden = e !== "legume"; $("#etapePoids").hidden = e !== "poids"; }
function rendreChoixLegumes() {
  const q = sansAccent($("#chercheRecolte").value.trim());
  const rang = {}; // au plan et de saison, puis au plan, puis le reste
  for (const l of bilan().lignes) rang[l.c.idb] = Math.max(rang[l.c.idb] || 1, cetteSemaine(calAuj(l.c, l.serre).rec) ? 2 : 1);
  const liste = CULTURES.filter((c) => c.rdt && (!q || sansAccent(c.nom).includes(q))).sort((a, b) => (rang[b.id] || 0) - (rang[a.id] || 0));
  $("#choixLegumes").innerHTML = liste.map((c) => `<button type="button" class="pas" data-id="${c.id}" style="--c:${c.c}"><i>${ico(c)}</i><span>${esc(c.nom.split(" (")[0])}</span></button>`).join("") || `<p class="vide">Aucun légume ne correspond.</p>`;
}
function choisirRecolte(id) {
  rId = id; rG = 0; majPoids();
  $("#titrePoids").innerHTML = `<span class="mini">${ico(CULTURE[id])}</span>${esc(CULTURE[id].nom)}`;
  // variétés du plan et du carnet d'abord, puis les variétés courantes ; une seule au plan : déjà choisie
  const vs = [...new Set([...S.planches.flatMap((p) => casesValides(p).map(([, x]) => x)).filter((x) => base(x) === id).map((x) => CULTURE[x].variete), ...recoltes().filter((r) => r.c === id).map((r) => r.v)].filter(Boolean))].sort();
  const autres = (VARIETES[id] || []).map((x) => x.n).filter((n) => !vs.includes(n)).sort((a, b) => a.localeCompare(b, "fr")), opt = (l) => l.map((v) => `<option>${esc(v)}</option>`).join("");
  $("#varRecolte").innerHTML = `<option value="">Sans préciser</option>` + (vs.length ? `<optgroup label="Dans mon jardin">${opt(vs)}</optgroup>` : "") + (autres.length ? `<optgroup label="${vs.length ? "Autres variétés" : "Variétés courantes"}">${opt(autres)}</optgroup>` : "");
  const auPlan = [...new Set(S.planches.flatMap((p) => casesValides(p).map(([, x]) => x)).filter((x) => base(x) === id).map((x) => CULTURE[x].variete || ""))];
  $("#varRecolte").value = auPlan.length === 1 ? auPlan[0] : "";
  $("#varRecolteL").hidden = !vs.length && !autres.length;
  etapeRecolte("poids");
}
const kgTxt = (g) => (g >= 1000 ? fmt(g / 1000, g % 1000 ? (g % 10 ? 3 : g % 100 ? 2 : 1) : 0) + " kg" : fmt(g) + " g");
// ecrit : la personne est en train de taper, on ne touche pas à son texte
function majPoids(ecrit) {
  if (!ecrit) $("#totalPoids").value = rG || "";
  $("#totalKg").textContent = rG >= 1000 || /[.,]/.test($("#totalPoids").value) ? `soit ${kgTxt(rG)}` : "Touchez le chiffre pour écrire le poids exact";
  $("#poidsNoter").disabled = !rG;
}
// « 375 » : des grammes ; « 1,5 » : des kilos
$("#totalPoids").addEventListener("input", (e) => { const t = e.target.value.replace(/[^\d.,]/g, "").replace(",", "."), n = parseFloat(t) || 0; if (t !== e.target.value.replace(",", ".")) e.target.value = t.replace(".", ","); rG = Math.min(999000, Math.round(t.includes(".") ? n * 1000 : n)); majPoids(true); });
$("#totalPoids").addEventListener("blur", () => majPoids());
$("#totalPoids").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
$("#chercheRecolte").addEventListener("input", rendreChoixLegumes);
$("#chercheRecolte").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault(); // sinon « Entrée » ferme la fenêtre
  $("#choixLegumes .pas")?.click();
});
$("#recolteFermer").onclick = () => $("#recolteDlg").close();
$("#choixLegumes").addEventListener("click", (e) => { const b = e.target.closest(".pas"); if (b) choisirRecolte(b.dataset.id); });
document.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => { rG = Math.min(999000, rG + +b.dataset.g); majPoids(); }));
$("#poidsZero").onclick = () => { rG = 0; majPoids(); };
$("#poidsRetour").onclick = () => etapeRecolte("legume");
$("#poidsNoter").onclick = () => {
  if (!rId || !rG) return;
  memo();
  const d = $("#dateRecolte").value;
  const v = $("#varRecolte").value;
  recoltes().push({ id: uid(), c: rId, g: rG, d: d && d <= isoJour() ? d : isoJour(), ...(v ? { v } : {}) });
  $("#recolteDlg").close();
  rendre();
  info(`${kgTxt(rG)} de ${nomBas(CULTURE[rId], v)} noté ✔${jeu.nouvelle(rId) ? " Une carte de plus dans votre collection !" : ""}`);
};
$("#btnRecolte").onclick = () => ouvrirRecolte();

/* Notes : datées dans « Au jardin », ou attachées à un élément du plan (champ `note` de l'élément) */
let noteVue = null, toutesNotes = false;
const annotes = () => [...S.planches, ...(S.objets || [])].filter((o) => o.note);
function ouvrirNote(x) { // { el } pour un élément du plan, { n } pour une note datée, {} pour une nouvelle
  noteVue = x;
  const t = x.el ? x.el.note : x.n?.t;
  $("#noteTitre").textContent = x.el ? "Note : " + jardin.nomDe(x.el) : x.n ? "Note du " + jourTxt(x.n.d) : "Nouvelle note";
  $("#noteTexte").value = t || "";
  $("#noteSuppr").hidden = !t;
  ouvrirDlg("#noteDlg");
  if (!t) $("#noteTexte").focus();
}
function garderNote(t) {
  const { el, n } = noteVue, avant = (el ? el.note : n?.t) || "";
  $("#noteDlg").close();
  if (t === avant) return;
  memo();
  if (el) { if (t) el.note = t; else delete el.note; }
  else if (!t) S.notes = (S.notes || []).filter((x) => x !== n);
  else if (n) n.t = t;
  else (S.notes ||= []).push({ id: uid(), t, d: isoJour() });
  rendre();
  info(t ? "Note gardée ✔" : "Note supprimée");
}
$("#noteDlg form").addEventListener("submit", (e) => e.preventDefault());
$("#noteOk").onclick = () => garderNote($("#noteTexte").value.trim());
$("#noteSuppr").onclick = () => garderNote("");
$("#noteFermer").onclick = () => $("#noteDlg").close();
function rendreNotes() {
  const L = [...(S.notes || [])].map((n, i) => [n, i]).sort((a, b) => (a[0].d === b[0].d ? b[1] - a[1] : a[0].d < b[0].d ? 1 : -1)).map(([n]) => ({ k: "n" + n.id, titre: jourTxt(n.d) + (n.d.slice(0, 4) === String(auj().getFullYear()) ? "" : " " + n.d.slice(0, 4)), t: n.t }));
  const E = annotes().map((o) => ({ k: "e" + o.id, titre: jardin.nomDe(o), t: o.note, plan: true }));
  const vues = toutesNotes ? L : L.slice(0, 3), une = (x) => `<li><button type="button" data-note="${x.k}"><b>${esc(x.titre)}</b><span>${esc(x.t)}</span></button></li>`;
  $("#notes").innerHTML = `<div class="notes-tete"><h2>Mes notes</h2><button type="button" class="btn" data-note="">+ Note</button></div>` +
    (L.length ? `<ul class="notes">${vues.map(une).join("")}</ul>${L.length > 3 ? `<button type="button" class="lien" data-toutes="1">${toutesNotes ? "Réduire" : `Voir les ${L.length} notes`}</button>` : ""}` : "") +
    (E.length ? `<h3>Sur le plan</h3><ul class="notes">${E.map(une).join("")}</ul>` : "") +
    (L.length || E.length ? "" : `<p class="note">Une idée, une maladie repérée, une variété à racheter… Sur le plan, touchez un élément puis « + Note » pour lui attacher une note.</p>`);
}
$("#notes").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.toutes) { toutesNotes = !toutesNotes; return rendreNotes(); }
  const k = b.dataset.note, id = k.slice(1);
  if (!k) ouvrirNote({});
  else if (k[0] === "n") ouvrirNote({ n: S.notes.find((x) => x.id === id) });
  else ouvrirNote({ el: annotes().find((x) => x.id === id) });
});

let anVu = null, toutVoir = false;
function anneesRec() {
  const ici = String(auj().getFullYear()), annees = [...new Set([ici, ...recoltes().map((r) => r.d.slice(0, 4))])].sort().reverse();
  return { ici, annees, an: annees.includes(anVu) ? anVu : ici };
}
const boutonsAn = (annees, an) => (annees.length > 1 ? `<div class="annees">${annees.map((a) => `<button type="button" class="${a === an ? "sel" : ""}" data-an="${a}" aria-pressed="${a === an}">${a}</button>`).join("")}</div>` : "");
function rendreCarnet(B) {
  const { annees, an, ici } = anneesRec();
  const liste = recoltes().filter((r) => r.d.startsWith(an)).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const kg = liste.reduce((a, r) => a + r.g / 1000, 0), eur = liste.reduce((a, r) => a + (r.g / 1000) * CULTURE[r.c].prix, 0);
  const pct = B.kg && !S.exemple && an === ici ? Math.round((kg / B.kg) * 100) : null;
  const vus = toutVoir ? liste : liste.slice(0, 5);
  $("#carnet").innerHTML = `<h2>Mon carnet de récolte</h2>` +
    boutonsAn(annees, an) + (liste.length
    ? `<div class="compteurs"><div><b>${fmt(kg, kg < 10 ? 1 : 0)}<small> kg</small></b><span>récoltés en ${an}</span></div><div><b>${fmt(eur)}<small> €</small></b><span>au prix du bio au marché</span></div>${pct === null ? "" : `<div><b>${pct}<small> %</small></b><span>du prévu</span></div>`}</div>
      <ul class="journal">${vus.map((r) => `<li><span class="mini">${ico(CULTURE[r.c])}</span><span class="qui">${esc(CULTURE[r.c].nom)}${r.v ? `<small>${esc(r.v)}</small>` : ""}</span><span class="quand">${jourTxt(r.d)}</span><b>${kgTxt(r.g)}</b><button type="button" class="suppr-r" data-r="${r.id}" aria-label="Supprimer cette récolte">✕</button></li>`).join("")}</ul>
      ${liste.length > 5 ? `<button type="button" class="lien" id="toutVoir">${toutVoir ? "Réduire" : `Voir les ${liste.length} récoltes`}</button>` : ""}`
    : `<p class="note">Rien de noté en ${an}. À chaque cueillette, touchez « J'ai récolté » : le compteur monte tout seul.</p>`);
}
$("#carnet").addEventListener("click", async (e) => {
  const a = e.target.closest("[data-an]");
  if (a) { anVu = a.dataset.an; toutVoir = false; const B = bilan(); rendreRecoltes(B); return rendreCarnet(B); }
  if (e.target.closest("#toutVoir")) { toutVoir = !toutVoir; return rendreCarnet(bilan()); }
  const b = e.target.closest("[data-r]");
  if (!b) return;
  const r = recoltes().find((x) => x.id === b.dataset.r);
  if (!r || !(await demander(`Supprimer ${kgTxt(r.g)} de ${nomBas(CULTURE[r.c], r.v)} ?`))) return;
  memo();
  S.recoltes = recoltes().filter((x) => x !== r);
  rendre();
});

$("#moisAvant").onclick = () => changerMois(-1);
$("#moisApres").onclick = () => changerMois(1);

/* ---------- Variétés ---------- */
let varId = null, varSuite = null;
function ouvrirVarietes(id, suite) {
  varId = id; varSuite = suite;
  $("#varTitre").textContent = "Variété : " + (CULTURE[id].court || CULTURE[racine(id)].nom.split(" (")[0]);
  $("#varCherche").value = "";
  rendreVarietes(); ouvrirDlg("#varDlg");
}
function rendreVarietes() {
  const b = base(varId), brut = nomVariete($("#varCherche").value), q = sansAccent(brut), liste = VARIETES[b] || [];
  // d'abord celles déjà utilisées dans ce potager, puis les courantes
  const miennes = [...new Set([...S.planches.flatMap((p) => Object.values(p.cases)).filter((x) => base(x) === b).map((x) => CULTURE[x].variete), ...recoltes().filter((r) => r.c === b).map((r) => r.v)].filter(Boolean))].sort();
  const tout = [...miennes.map((n) => ({ n, d: liste.find((x) => x.n === n)?.d || "", moi: true })), ...liste.filter((x) => !miennes.includes(x.n))].filter((x) => !q || sansAccent(x.n + " " + x.d).includes(q));
  const exact = tout.some((x) => sansAccent(x.n) === q), un = (v, t, d, k = "") => `<button type="button" class="${k}" data-v="${esc(v)}" aria-pressed="${(CULTURE[varId].variete || "") === v}"><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ""}</button>`;
  $("#varListe").innerHTML = (q ? "" : un("", "Sans préciser", "")) + tout.map((x) => un(x.n, x.n, x.d + (x.moi ? (x.d ? " · " : "") + "dans mon potager" : ""))).join("") + (q && !exact ? un(brut, `Ajouter « ${brut} »`, "ma variété", "neuve") : "");
}
function prendreVariete(v) { const id = avecVariete(varId, v); connue(id); $("#varDlg").close(); varSuite(id); }
$("#varCherche").addEventListener("input", rendreVarietes);
$("#varDlg form").addEventListener("submit", (e) => { e.preventDefault(); if ($("#varCherche").value.trim()) $("#varListe button")?.click(); });
$("#varListe").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) prendreVariete(b.dataset.v); });
$("#varFermer").onclick = () => $("#varDlg").close();

/* ---------- Associer deux légumes ---------- */
let assoSuite = null;
const avecPied = (gros, pt) => { const g = nomBas(CULTURE[gros]); return `${g[0].toUpperCase() + g.slice(1)}, avec ${nomBas(CULTURE[pt])} à son pied`; };
// pied : seulement les petits légumes, pour les mettre au pied d'un gros plant déjà en place
function ouvrirAsso(id, actuel, auPied, suite) {
  assoSuite = suite; const b = base(id), nomA = (c) => (c.court || c.nom.split(" (")[0]);
  const L = CULTURES.filter((c) => c.id !== b && (!auPied || petit(c.id))), bons = L.filter((c) => amis(b, c.id) && !ennemis(b, c.id)), non = L.filter((c) => ennemis(b, c.id)), reste = L.filter((c) => !bons.includes(c) && !non.includes(c));
  const un = (c) => `<button type="button" data-v="${c.id}" aria-pressed="${actuel === c.id}"><i>${ico(c)}</i><b>${esc(nomA(c))}</b><span>${petit(c.id) === petit(id) ? "un rang de chaque" : petit(id) ? `${esc(nomA(CULTURE[id]).toLowerCase())} à son pied` : "au pied"}</span></button>`;
  $("#assoTitre").textContent = `Associer : ${nomA(CULTURE[id]).toLowerCase()} et…`;
  $("#assoListe").innerHTML = (actuel ? `<button type="button" class="sans" data-v=""><b>Ne plus associer</b></button>` : "") + (bons.length ? `<h3>Bons voisins</h3>${bons.map(un).join("")}` : "") + `<h3>${bons.length ? "Autres légumes possibles" : "Légumes possibles"}</h3>${reste.map(un).join("")}` + (non.length ? `<p class="note">À éloigner : ${non.map((c) => esc(nomA(c).toLowerCase())).join(", ")}.</p>` : "");
  ouvrirDlg("#assoDlg");
}
$("#assoListe").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { $("#assoDlg").close(); assoSuite(b.dataset.v); } });
$("#assoDlg form").addEventListener("submit", (e) => e.preventDefault());
$("#assoFermer").onclick = () => $("#assoDlg").close();

/* ---------- Dialogues ---------- */
function demander(txt) {
  return new Promise((res) => {
    const d = $("#confirm");
    $("#confirmTxt").textContent = txt;
    d.returnValue = "";
    d.onclose = () => res(d.returnValue === "oui");
    d.showModal();
  });
}
let tt;
function info(txt) { const t = $("#toast"); (document.querySelector("dialog[open]") || document.body).append(t); /* une fenêtre ouverte cacherait le message */ t.textContent = String(txt).replace(/✔/g, "✓"); /* sur iPhone, ✔ devient une image noire, invisible ici */ t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, Math.max(3500, t.textContent.length * 55)); }

addEventListener("close", (e) => { if (e.target.contains?.($("#toast"))) (document.querySelector("dialog[open]") || document.body).append($("#toast")); }, true);

$("#inClimat").innerHTML = ZONES.map((z) => `<option value="${z.id}">${esc(z.nom)}</option>`).join("");
const aideZone = () => {
  const z = zone(), quinz = (x) => (x % 1 ? "mi-" : "début ") + MOIS_LONG[Math.floor(x)];
  const lignes = [
    `Dernières gelées : <b>${z.gel}</b>. Tomates, courgettes, haricots : pas dehors avant <b>${quinz(CULTURE.tomate.pl[COLONNES[z.id]][0][0])}</b>.`,
    `Premières gelées : <b>${z.gelA}</b>.`,
    "Ce sont des moyennes sur 30 ans : regardez la météo avant de planter, surtout dans un creux froid.",
  ];
  if (z.ete) lignes.push("Été chaud : pas de semis de salades, d'épinards ni de radis en plein été ; ils reviennent à l'automne.");
  if (z.hiver === "doux") lignes.push("Hiver doux : fèves et pois se sèment aussi à l'automne.");
  if (z.hiver === "rude") lignes.push("Hiver rude : fèves et pois seulement au printemps.");
  if (z.f !== 1) lignes.push(`Légumes d'été : rendement ${z.f > 1 ? "+" : ""}${Math.round((z.f - 1) * 100)} %.`);
  if (z.abri.length) lignes.push(`Sous abri conseillé : ${z.abri.map((id) => CULTURE[id].nom.toLowerCase()).join(", ")}.`);
  $("#zoneAide").innerHTML = `${esc(z.ou)}.<ul>${lignes.map((l) => `<li>${l}</li>`).join("")}</ul>`;
};
$("#credits").innerHTML = CREDITS.map((c) => `<li><img src="img/${c.id}.webp" alt=""><span><b>${esc(CULTURE[c.id].nom)}</b> : <a href="${esc(c.lien)}" target="_blank" rel="noopener">${esc(c.auteur)}</a>, ${esc(c.licence)}</span></li>`).join("");
$("#btnReglages").onclick = () => { $("#inClimat").value = zone().id; aideZone(); ouvrirDlg("#reglages"); };
$("#inClimat").onchange = (e) => { memo(); S.climat = e.target.value; aideZone(); rendre(); };
$("#btnExport").onclick = async () => {
  const nom = `mon-potager-${isoJour()}.json`, txt = JSON.stringify(S);
  // Sur téléphone : feuille de partage (Fichiers, e-mail…) ; ailleurs, téléchargement.
  try {
    const f = new File([txt], nom, { type: "application/json" });
    if (mobile.matches && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] });
  } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#btnCopie").onclick = async () => {
  try { await navigator.clipboard.writeText(JSON.stringify(S)); info("Copié : collez-le dans un fichier .json pour le garder."); }
  catch { info("Copie refusée : utilisez « Sauvegarder »."); }
};
$("#inImport").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const s = JSON.parse(await f.text());
    const net = nettoyer(s);
    if (!net) throw new Error();
    memo(); net.pid = S.pid; if (!net.titre && S.titre) net.titre = S.titre; // il prend la place du potager affiché
    S = net;
    rendre(); $("#reglages").close(); info("Potager chargé ✔");
  } catch { info("Ce fichier n'est pas une sauvegarde de potager."); }
  e.target.value = "";
};
$("#btnReset").onclick = async () => {
  if (!(await demander("Effacer tout le plan du potager ? (le carnet de récolte, vos dépenses, vos notes datées et l'historique sont gardés)"))) return;
  memo();
  S = planVide();
  rendre(); $("#reglages").close();
};

/* ---------- Potager d'exemple : le vider ou le garder ---------- */
$("#btnVider").onclick = () => {
  if (S.climat === "par" && !$("#inDep").value.trim()) { demanderLieu("vide"); return ouvrirDlg("#accueil"); } // le climat de l'exemple n'est pas forcément le sien
  memo();
  S = planVide();
  rendre(); allerA("plan"); jardin.demanderTaille();
};
$("#btnGarder").onclick = () => { delete S.exemple; rendre(); };
/* Potager d'exemple planté dans le jardin du visiteur, quand il arrive avec son adresse (demande de l'utilisateur, 2026-12-29).
   Ses planches portent « modele » : on les garde, ou on les enlève d'un toucher sans rien perdre du jardin dessiné. */
async function planterExemple() {
  if (S.exemple || !S.terrain || S.planches.some((p) => Object.keys(p.cases).length)) return false;
  memo(); // « Annuler » rend le terrain vide
  const depart = S.debut, m = +(depart || "").slice(5), gouts = m > 6 && m < 11 ? [...GOUTS_DEPART, "mache", "epinard", "navet", "ail"] : GOUTS_DEPART; let fait = null; // fin d'été : de quoi garnir l'automne
  // 12 m² pour deux personnes, moins si le jardin est petit ; une année entière si la saison est trop avancée.
  for (const debut of [depart || "", ""]) { for (const surf of [12, 8, 4]) { try { fait = await suite.proposer({ gouts, n: 2, surf, debut }); } catch { fait = null; } if (fait) break; } if (fait || !debut) break; }
  if (!fait) { histo.pop(); majAnnuler(); info("Votre jardin est dessiné ✔ Ajoutez maintenant vos planches."); return false; }
  for (const p of S.planches) p.modele = true; if (S.calque) S.calque.glisse = false;
  rendre(); allerA("plan"); if (fait.zone) jardin.versZone(fait.zone); info(`Un potager d'exemple est planté chez vous ✔ ${fait.soleil >= 6 ? `Au soleil ${Math.round(fait.soleil)} h par jour en saison. ` : ""}Environ ${kgBandeau(bilan().kg)} kg de légumes.`); return true;
}
$("#btnModeleOui").onclick = () => { memo(); for (const p of S.planches) delete p.modele; rendre(); info("Ce potager est à vous ✔ Touchez une planche pour la changer."); };
$("#btnModeleNon").onclick = () => { memo(); S.planches = S.planches.filter((p) => !p.modele); rendre(); info("Potager d'exemple enlevé. Votre jardin n'a pas bougé : ajoutez vos planches."); };

/* ---------- Mode d'emploi (affiché jusqu'à « Compris ») ---------- */
const CLE_AIDE = "planif-potager-aide-vue";
const aideVue = () => { try { return localStorage.getItem(CLE_AIDE) === "1"; } catch { return false; } };
$("#aide").hidden = aideVue();
$("#btnAide").onclick = () => { $("#aide").hidden = true; try { localStorage.setItem(CLE_AIDE, "1"); } catch { /* rien */ } };
$("#btnRevoirAide").onclick = () => {
  try { localStorage.removeItem(CLE_AIDE); } catch { /* rien */ }
  $("#reglages").close();
  allerA("plan");
  $("#aide").hidden = false;
  $("#aide").scrollIntoView({ block: "center" });
};

/* ---------- Climat d'après le département et l'altitude ---------- */
const DEPTS = {
  med: "06 11 13 20 2A 2B 30 34 66 83 84", atl: "17 40 44 56 64 85", so: "09 16 24 31 32 33 46 47 65 81 82",
  rhone: "07 26 38 69", oce: "02 14 22 27 29 35 49 50 53 59 60 61 62 72 76 80",
  par: "01 03 12 18 19 23 28 36 37 41 42 45 71 75 77 78 79 86 87 91 92 93 94 95",
  cont: "04 05 08 10 15 21 25 39 43 48 51 52 54 55 57 58 63 67 68 70 73 74 88 89 90",
};
const HAUTS = new Set("04 05 15 43 48 73 74".split(" ")); // jardins le plus souvent au-dessus de 500 m
const depDe = (t) => { const x = t.trim().toUpperCase().replace(/\s/g, ""); return /^\d$/.test(x) ? "0" + x : x.slice(0, 2); };
function climatTrouve() {
  const dep = depDe($("#inDep").value), base = Object.keys(DEPTS).find((z) => DEPTS[z].split(" ").includes(dep));
  if (!base) return null;
  return ZONES.find((z) => z.id === [base, "mont", "haut"][+$("#inAlt").value]);
}
function majTrouve() {
  const z = climatTrouve(), vide = !$("#inDep").value.trim();
  $("#climatTrouve").innerHTML = z ? `Climat <b>${esc(z.nom)}</b> : dernières gelées ${z.gel}.` : vide ? "Le numéro suffit. Vous pourrez changer plus tard." : "Département non reconnu (France métropolitaine seulement).";
  $("#accueilOk").disabled = !z;
}
$("#inDep").addEventListener("input", () => { if (depDe($("#inDep").value).length === 2) $("#inAlt").value = HAUTS.has(depDe($("#inDep").value)) ? "1" : "0"; majTrouve(); });
$("#inDep").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
$("#inAlt").addEventListener("change", majTrouve);
/* Arrivée avec une adresse : la photo de son jardin d'abord, puis les questions et l'e-mail pour le garder (sondage.js).
   Le climat vient du département et de l'altitude. Un potager déjà dessiné n'est pas touché : on en ajoute un. */
function arriver() {
  const dep = depDe(String(adresse.dep || "")), base = Object.keys(DEPTS).find((z) => DEPTS[z].split(" ").includes(dep)), neuf = premiereVisite || S.exemple;
  let climat = base && (HAUTS.has(dep) ? "mont" : base), pose = false;
  const finir = (dessine) => { if (!adresse) return; adresse = null; removeEventListener("mister-terrain", termine); if (!dessine && neuf && !pose) ouvrirAccueil(true); dispatchEvent(new CustomEvent("mister-adresse-finie", { detail: dessine })); };
  const termine = () => setTimeout(async () => { // le temps de voir son jardin dessiné, puis le potager d'exemple dedans, puis les questions
    removeEventListener("mister-terrain", termine); const plante = pose && S.terrain && (await planterExemple()); setTimeout(() => finir(plante ? "potager" : !!S.terrain), plante ? 4500 : 300);
  }, 1500);
  if (base) fetch(`https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json?lon=${adresse.lon}&lat=${adresse.lat}&resource=ign_rge_alti_wld&zonly=true`, { signal: AbortSignal.timeout?.(10000) }).then((r) => r.json()).then((r) => { const h = r.elevations?.[0]; if (!(h > -50 && h < 5000)) return; const avant = climat; climat = h > 1000 ? "haut" : h > 500 ? "mont" : base; if (pose && S.climat === avant && climat !== avant) { S.climat = climat; rendre(); } }).catch(() => {});
  addEventListener("mister-terrain", termine);
  jardin.aCetteAdresse(adresse, () => { if (neuf) { S = planVide(); S.debut = ceMois(); rendre(); } else if (!potagers.nouveau()) { finir(false); return false; } pose = true; if (climat) S.climat = climat; rendre(); return true; }, () => finir(false));
}
function ouvrirAccueil(debut) {
  $("#bienvenue").hidden = !debut; $("#accueilLieu").hidden = debut; $("#accueil").classList.toggle("ecran", debut);
  if (!debut) demanderLieu("");
  ouvrirDlg("#accueil");
}
/* Le lieu, sans lequel les dates sont fausses. pour : "vide" ou "dire" (on commence un potager), "" (réglage du climat). */
let pourLieu = "", retourLieu = false;
function demanderLieu(pour, retour = false) {
  pourLieu = pour; retourLieu = retour;
  $("#bienvenue").hidden = true; $("#accueilLieu").hidden = false; $("#accueil").classList.remove("ecran");
  $("#accueilTitre").textContent = pour ? "Où est votre jardin ?" : "Mon climat";
  $("#accueilDebut").hidden = !pour; $("#accueilOk").hidden = !!pour;
  majTrouve();
}
for (const b of document.querySelectorAll("#bienvenue [data-commence]")) b.onclick = () => demanderLieu(b.dataset.commence, true);
$("#accueilRetour").onclick = () => { if (retourLieu) revenirBienvenue(); else $("#accueil").close(); };
function revenirBienvenue() { $("#bienvenue").hidden = false; $("#accueilLieu").hidden = true; $("#accueil").classList.add("ecran", "deja"); }
$("#accueil").addEventListener("click", (e) => {
  const b = e.target.closest("[data-debut]");
  if (!b) return;
  const z = climatTrouve(), neuf = b.dataset.debut === "vide";
  if (neuf && S.exemple && !retourLieu) memo(); // on venait de l'exemple : « Annuler » le retrouve
  if (z && neuf) S.climat = z.id;
  if (neuf) { S = planVide(); if (pourLieu === "dire") S.planches = []; } // à la voix, on part de rien : « trois planches » en fait trois
  $("#accueil").close(); rendre();
  if (!neuf) return;
  allerA("plan"); if (pourLieu === "dire") $("#planDire").click(); else jardin.demanderTaille();
});
$("#accueilOk").onclick = () => { const z = climatTrouve(); if (!z) return; memo(); S.climat = z.id; $("#accueil").close(); rendre(); $("#inClimat").value = z.id; aideZone(); info("Dates recalées : " + z.nom); };
$("#btnTrouver").onclick = () => ouvrirAccueil(false);
$("#zoneNom").onclick = () => $("#btnReglages").click();

/* ---------- Installation sur l'écran d'accueil ---------- */
const CLE_INSTALL = "planif-potager-install-vu";
const installee = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
let invite = null;
function majInstaller() {
  let vu = false;
  try { vu = localStorage.getItem(CLE_INSTALL) === "1"; } catch { /* rien */ }
  $("#installer").hidden = installee || vu || !(iOS || invite);
  $("#btnInstaller").hidden = !invite;
  $("#installerTxt").textContent = invite ? "Une icône sur l'écran d'accueil, et tout marche sans réseau." :
    "Touchez Partager, puis « Sur l'écran d'accueil ». Déjà un potager ici ? Sauvegardez-le d'abord (Réglages), puis chargez-le dans l'app installée.";
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; majInstaller(); });
addEventListener("appinstalled", () => { invite = null; $("#installer").hidden = true; });
$("#btnInstaller").onclick = async () => { invite?.prompt(); await invite?.userChoice; invite = null; majInstaller(); };
$("#btnPlusTard").onclick = () => { try { localStorage.setItem(CLE_INSTALL, "1"); } catch { /* rien */ } $("#installer").hidden = true; };

/* ---------- Démarrage ---------- */
const allerA = (v) => document.querySelector(`.onglet[data-v="${v}"]`).click();
rendre();
majInstaller();
voix = creerVoix({ etat: () => S, avec: (s, f) => { const x = S; S = s; try { return f(); } finally { S = x; } }, remettre: (s) => { S = s; }, suivre: () => journal.suivre(), histo: () => [...histo], poserHisto: (l) => { histo.length = 0; histo.push(...l.slice(-50)); refaits = []; majAnnuler(); }, allerA: (v) => allerA(v), versJardin, ouvrirPlanche,
  viser: (Z, vite) => {
    if (S.terrain) return jardin.viser(Z, vite); const z = Z?.[Z.length - 1], P = z && document.querySelector(`#jardin [data-id="${z.id}"]`), p = z && S.planches.find((x) => x.id === z.id); if (!P || !p) return;
    const c = z.cases?.length ? z.cases[Math.floor(z.cases.length / 2)] : null, g = P.querySelector(".grille"), behavior = vite || calme.matches ? "auto" : "smooth"; if (!c || !g) return P.scrollIntoView({ block: "start", behavior });
    const e = g.getBoundingClientRect(), haut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--plan-h")) || innerHeight / 2; scrollBy({ top: e.top + ((c[0] + 0.5) / p.rows) * e.height - haut / 2 - 30, behavior });
    for (let b = g; b && b !== P.parentElement; b = b.parentElement) if (b.scrollWidth > b.clientWidth + 2) { b.scrollTo({ left: ((c[1] + 0.5) / p.cols) * g.offsetWidth - b.clientWidth / 2, behavior }); break; }
  },
  gain: (s) => { const av = ((x) => { S = s; try { return bilan(); } finally { S = x; } })(S), ap = bilan(), kg = ap.kg - av.kg, eur = ap.eur - av.eur; const l = [kg > 0.004 && (kg < 1 ? Math.round(kg * 1000) + " g" : kgBandeau(kg) + " kg"), eur >= 0.5 && `${eurEst(eur)} €`].filter(Boolean); return l.length ? "+ " + l.join(" · ") : ""; }, ouverte: () => (document.body.dataset.vue === "plan" && ouverte) || "", $, forme, hors, nbPlants, casesValides, base, ico, esc, uid, isoJour, jourTxt, kgTxt, cleL, recoltes, memo, rendre, info, ouvrirDlg, nomBas, plants, casesDe, nouvellePlanche, reperes: jardin.reperes, poserPres: jardin.poserPres, nouvelObjet: jardin.nouvelObjet, placerObjet: jardin.placerObjet, recopier: jardin.recopier, mettreTerrain: jardin.mettreTerrain, regler: jardin.regler, dansLaSerre: jardin.dansLaSerre, agencerSerre: jardin.agencerSerre, contour: jardin.contour, tourDuTerrain: jardin.tourDuTerrain, tailleDite: jardin.tailleDite, choisi: jardin.choisi, genre: (p, g) => sol.genre(p, g), nomType: jardin.nomType, preciser: (l) => journal.preciser(l),
  montrerPlanche: (p) => { allerA("plan"); if (S.terrain) { versJardin(); if (p) jardin.ouvrir(p); } } });
allerA("plan"); // partout, on ouvre sur le plan ; un point sur « Au jardin » dit s'il y a du nouveau à y faire
if (adresse) arriver();
else if (premiereVisite || (S.exemple && !monCompte.connecte() && !window.DEMO3D)) ouvrirAccueil(true); // l'appli a pu être fermée avant de commencer
// L'app reste ouverte des jours sur un téléphone : on remet la date à jour au retour.
let jourVu = isoJour();
document.addEventListener("visibilitychange", () => { if (!document.hidden && isoJour() !== jourVu) { jourVu = isoJour(); moisN = ceMoisN(); rendre(); } });
if (!window.DEMO3D) navigator.storage?.persist?.().catch(() => {}); // demande au navigateur de ne pas effacer le potager
if (!window.DEMO3D && "serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
