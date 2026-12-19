"use strict";
{
/* ---------- Réglages de base ---------- */
const CASE_M2 = 0.25; // une case = 50 × 50 cm
const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const MOIS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const CLE = "planif-potager-v2";
const $ = (s) => document.querySelector(s);
const fmt = (n, d = 0) => n.toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
// Photos détourées (img/<id>.webp) ; les autres cultures gardent leur emoji.
const PHOTOS = new Set(["ail", "aubergine", "betterave", "blette", "chou-fleur", "concombre", "courge", "courgette", "echalote", "haricot", "laitue", "pdt", "pois", "poivron", "tomate",
  ...CREDITS.map((c) => c.id)]);
const ico = (c) => (PHOTOS.has(c.id) ? `<img src="img/${c.id}.webp" alt="" draggable="false">` : c.e);

/* ---------- État : planches de cases, chaque case = id de culture ---------- */
let S = charger() || exemple();
let choix = "tomate"; // culture sélectionnée, ou "" pour la gomme
let peint = false;

function exemple() {
  const s = { climat: "par", exemple: true, planches: [] };
  const P = (nom, cols, rows, motif) => {
    const p = { id: uid(), nom, cols, rows, cases: {} };
    motif.forEach((ligne, r) => ligne.forEach((id, c) => { if (id) p.cases[r + "," + c] = id; }));
    s.planches.push(p);
  };
  const x = (id, n) => Array(n).fill(id);
  P("Planche 1", 8, 2, [[...x("tomate", 5), ...x("poivron", 3)], [...x("basilic", 3), ...x("carotte", 2), ...x("aubergine", 3)]]);
  P("Planche 2", 8, 2, [[...x("carotte", 4), ...x("laitue", 2), ...x("betterave", 2)], [...x("oignon", 4), ...x("radis", 2), ...x("betterave", 2)]]);
  P("Planche 3", 8, 2, [[...x("haricot", 4), ...x("courgette", 4)], [...x("haricot", 4), ...x("courge", 4)]]);
  P("Carré d'hiver", 4, 2, [x("poireau", 4), x("chou", 4)]);
  return s;
}
function charger() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE));
    if (s && s.planches) return s;
    const v1 = JSON.parse(localStorage.getItem("planif-potager-v1")); // ancienne version : on garde la culture principale
    if (v1 && v1.planches) {
      return { climat: v1.climat || 0, planches: v1.planches.map((p) => ({ id: p.id, nom: p.nom, cols: p.cols, rows: p.rows, cases: Object.fromEntries(Object.entries(p.cases).filter(([, v]) => v.p).map(([k, v]) => [k, v.p])) })) };
    }
  } catch { /* stockage indisponible */ }
  return null;
}
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* rien */ } }

/* ---------- Climats de France ----------
   dP : décalage du printemps (dernières gelées), dA : décalage de l'automne (premières gelées), en mois
   par rapport au Bassin parisien. ete : été trop chaud pour salades/épinards ; hiver : doux, normal ou rude ;
   f : facteur de rendement des légumes d'été ; abri : légumes d'été à cultiver sous serre ou tunnel. */
const ZONES = [
  { id: "med", nom: "Méditerranéen", ou: "Provence, Languedoc, Roussillon, Côte d'Azur, Corse", gel: "début mars", gelA: "décembre", dP: -1, dA: 1, ete: true, hiver: "doux", f: 1.15, abri: [] },
  { id: "atl", nom: "Littoral atlantique", ou: "Pays basque, Landes, Charente-Maritime, Vendée, sud Bretagne", gel: "fin mars", gelA: "fin novembre", dP: -0.5, dA: 0.75, ete: false, hiver: "doux", f: 1, abri: [] },
  { id: "so", nom: "Sud-Ouest", ou: "Gironde, Toulouse, Gers, Lot-et-Garonne, Périgord", gel: "début avril", gelA: "mi-novembre", dP: -0.5, dA: 0.5, ete: true, hiver: "normal", f: 1.1, abri: [] },
  { id: "rhone", nom: "Vallée du Rhône", ou: "Drôme, Ardèche, Lyon, vallée de la Saône", gel: "mi-avril", gelA: "début novembre", dP: -0.25, dA: 0.25, ete: true, hiver: "normal", f: 1.1, abri: [] },
  { id: "oce", nom: "Océanique", ou: "Bretagne, Normandie, Pays de la Loire, Nord, Picardie", gel: "mi-avril", gelA: "fin novembre", dP: 0, dA: 0.5, ete: false, hiver: "normal", f: 0.85, abri: ["melon"] },
  { id: "par", nom: "Bassin parisien et Centre", ou: "Île-de-France, Centre-Val de Loire, Poitou, Limousin", gel: "fin avril", gelA: "fin octobre", dP: 0, dA: 0, ete: false, hiver: "normal", f: 1, abri: [] },
  { id: "cont", nom: "Semi-continental", ou: "Alsace, Lorraine, Champagne, Bourgogne, Franche-Comté", gel: "début-mi mai", gelA: "mi-octobre", dP: 0.25, dA: -0.25, ete: false, hiver: "rude", f: 1, abri: [] },
  { id: "mont", nom: "Moyenne montagne (500-1000 m)", ou: "Massif central, Jura, Vosges, piémonts alpins et pyrénéens", gel: "fin mai", gelA: "début octobre", dP: 0.5, dA: -0.5, ete: false, hiver: "rude", f: 0.8, abri: ["aubergine", "poivron", "melon"] },
  { id: "haut", nom: "Haute montagne (> 1000 m)", ou: "Alpes, Pyrénées, hauts plateaux", gel: "mi-juin", gelA: "mi-septembre", dP: 1, dA: -1, ete: false, hiver: "rude", f: 0.6, abri: ["aubergine", "poivron", "melon", "tomate", "concombre", "courge"] },
];
// Les anciennes versions gardaient un simple décalage chiffré.
const zone = () => ZONES.find((z) => z.id === S.climat) || ZONES.find((z) => z.id === ({ "-0.5": "so", "0": "par", "0.5": "cont", "1": "mont" }[String(S.climat)])) || ZONES[5];
// Légumes d'été, tués par le gel : leur récolte s'arrête aux premières gelées.
const ETE = new Set(["tomate", "aubergine", "poivron", "courgette", "concombre", "courge", "melon", "haricot", "mais", "basilic", "capucine"]);
// Légumes qui montent en graine ou brûlent en plein été dans le Sud.
const FRAIS = new Set(["laitue", "epinard", "radis", "roquette", "pois"]);
// Sous serre ou tunnel non chauffé : printemps ~1 mois plus tôt, automne ~1 mois plus tard,
// été chaud sous la bâche (salades et radis évités en juillet-août), hiver adouci d'un cran,
// +20 % de rendement pour les légumes d'été, plus besoin du conseil « sous abri ».
function zoneS(serre) {
  const z = zone();
  if (!serre) return z;
  return { ...z, dP: z.dP - 1, dA: z.dA + 1, ete: true, hiver: z.hiver === "rude" ? "normal" : "doux", f: z.f * 1.2, abri: [] };
}
const rendement = (c, serre) => c.rdt * (ETE.has(c.id) ? zoneS(serre).f : 1);
const abri = (c, serre) => zoneS(serre).abri.includes(c.id);
const nomL = (l) => esc(l.c.nom) + (l.serre ? ' <em class="tag-serre">serre</em>' : "");

/* ---------- Calendrier adapté au climat ---------- */
// Segments [début, fin[ sur l'axe 0-12 (0 = 1er janvier), pour une liste de mois et une action.
function calSeg(c, mois, action, serre) {
  const z = zoneS(serre);
  let m = [...new Set(mois || [])];
  if (c.id !== "fraisier") {
    if (z.ete && FRAIS.has(c.id)) { m = m.filter((x) => x !== 7 && x !== 8); if (action === "sem" && c.id !== "pois") m.push(9); }
    if (z.hiver === "doux") {
      if (c.id === "feve" && action === "sem") m.push(10);
      if (c.id === "laitue" && action === "re") m.push(11);
    }
    if (z.hiver === "rude" && ["feve", "pois", "ail"].includes(c.id) && action !== "re") m = m.filter((x) => x !== 10 && x !== 11);
    if (z.id === "haut" && action === "re" && ["poireau", "mache", "panais"].includes(c.id)) m = m.filter((x) => x > 3);
  }
  m = [...new Set(m)].sort((x, y) => x - y);
  if (!m.length) return [];
  const runs = [];
  for (const x of m) { const l = runs[runs.length - 1]; if (l && l[1] === x - 1) l[1] = x; else runs.push([x, x]); }
  if (runs.length > 1 && runs[0][0] === 1 && runs[runs.length - 1][1] === 12) runs[runs.length - 1][1] = 12 + runs.shift()[1];
  const out = [];
  for (const [s, e] of runs) {
    let d1 = 0, d2 = 0;
    if (c.id !== "fraisier") {
      if (action !== "re") { d1 = s <= 7 ? z.dP : z.dA; d2 = e <= 6 ? z.dP : z.dA; }
      else {
        d1 = ETE.has(c.id) ? z.dP : FRAIS.has(c.id) && s >= 8 ? z.dA : s <= 9 ? z.dP : z.dA;
        const em = ((e - 1) % 12) + 1;
        d2 = ETE.has(c.id) ? (em >= 9 ? z.dA : z.dP) : em >= 5 && em <= 9 ? z.dP : em >= 10 ? z.dA : { doux: 0.5, normal: 0, rude: -0.5 }[z.hiver];
      }
    }
    let a = s - 1 + d1, b = Math.max(e + d2, a + 0.5);
    while (a < 0) { a += 12; b += 12; }
    while (a >= 12) { a -= 12; b -= 12; }
    if (b > 12) out.push([a, 12], [0, Math.min(b - 12, a)]); else out.push([a, b]);
  }
  return out;
}
const semis = (c) => [...(c.sa || []), ...(c.sd || [])];
const cal = (c, serre) => ({ sem: calSeg(c, semis(c), "sem", serre), pla: calSeg(c, c.pl, "pla", serre), rec: calSeg(c, c.re, "re", serre) });
function poids(segs) {
  const w = new Array(12).fill(0);
  for (const [a, b] of segs) for (let i = 0; i < 12; i++) w[i] += Math.max(0, Math.min(b, i + 1) - Math.max(a, i));
  return w;
}
function periode(segs) {
  const s = segs.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  if (!s.length) return "—";
  for (let i = 1; i < s.length; i++) if (s[i][0] <= s[i - 1][1] + 0.5) { s[i - 1][1] = Math.max(s[i - 1][1], s[i][1]); s.splice(i--, 1); }
  if (s.length > 1 && s[0][0] <= 0.5 && s[s.length - 1][1] >= 11.5) { const p = s.shift(); s[s.length - 1][1] = p[1] + 12; }
  const m = (x) => MOIS_LONG[((Math.floor(x + 0.001) % 12) + 12) % 12];
  return s.map(([a, b]) => (b - a <= 1.01 ? m(a) : `${m(a)} → ${m(Math.ceil(b - 0.001) - 1)}`)).join(", ");
}


/* ---------- Calculs ---------- */
function casesValides(p) {
  return Object.entries(p.cases).filter(([k, id]) => { const [r, c] = k.split(",").map(Number); return r < p.rows && c < p.cols && CULTURE[id]; });
}
function bilan() {
  const par = {};
  let total = 0, occ = 0;
  for (const p of S.planches) {
    total += p.rows * p.cols;
    for (const [, id] of casesValides(p)) { occ++; (par[id + (p.serre ? "|s" : "")] ||= { c: CULTURE[id], serre: !!p.serre, n: 0 }).n++; }
  }
  const lignes = Object.values(par).map((x) => {
    const surf = x.n * CASE_M2, kg = surf * rendement(x.c, x.serre);
    return { c: x.c, serre: x.serre, surf, plants: Math.max(1, Math.round(surf * x.c.dens)), kg, eur: kg * x.c.prix };
  }).sort((a, b) => b.kg - a.kg);
  const mois = Array.from({ length: 12 }, () => []);
  for (const l of lignes) {
    const w = poids(cal(l.c, l.serre).rec), t = w.reduce((a, b) => a + b, 0);
    if (t) w.forEach((x, i) => x && mois[i].push({ l, kg: (l.kg * x) / t }));
  }
  return { lignes, mois, surf: occ * CASE_M2, total: total * CASE_M2, kg: lignes.reduce((a, l) => a + l.kg, 0), eur: lignes.reduce((a, l) => a + l.eur, 0) };
}
const ennemis = (a, b) => a !== b && CULTURE[a] && CULTURE[b] && (CULTURE[a].ennemis.includes(b) || CULTURE[b].ennemis.includes(a));
const amis = (a, b) => CULTURE[a] && CULTURE[b] && (CULTURE[a].amis.includes(b) || CULTURE[b].amis.includes(a));
function conflits() {
  const cases = new Set(), paires = new Map();
  for (const p of S.planches) for (const [k, a] of casesValides(p)) {
    const [r, c] = k.split(",").map(Number);
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const b = p.cases[(r + dr) + "," + (c + dc)];
      if (r + dr < p.rows && c + dc < p.cols && ennemis(a, b)) {
        cases.add(p.id + k); cases.add(p.id + (r + dr) + "," + (c + dc));
        paires.set([a, b].sort().join("|"), [a, b]);
      }
    }
  }
  return { cases, paires: [...paires.values()] };
}

/* ---------- Rendu ---------- */
function rendre() {
  sauver();
  const B = bilan(), K = conflits();
  $("#zoneNom").textContent = zone().nom.replace(/ \(.*\)/, "");
  $("#annee").textContent = new Date().getMonth() >= 8 ? new Date().getFullYear() + 1 : new Date().getFullYear();
  $("#bandeau").innerHTML = `
    <div><b>${fmt(B.kg)}<small> kg</small></b><span>de légumes attendus</span></div>
    <div><b>${fmt(B.eur)}<small> €</small></b><span>d'économies au marché</span></div>
    <div><b>${fmt(B.surf, 1)}<small> m²</small></b><span>cultivés sur ${fmt(B.total, 1)}&nbsp;m²</span></div>`;
  $("#exemple").hidden = !S.exemple;
  rendrePastilles(); rendreFiche(); rendreJardin(K);
  $("#alerte").hidden = !K.paires.length;
  $("#alerte").innerHTML = K.paires.map(([a, b]) => `<span class="mini">${ico(CULTURE[a])}</span>${esc(CULTURE[a].nom)} et <span class="mini">${ico(CULTURE[b])}</span>${esc(CULTURE[b].nom)} se gênent`).join(" · ") + (K.paires.length ? " — éloignez-les." : "");
  rendreCalendrier(B); rendreRecoltes(B);
}

const sansAccent = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const trouves = () => { const q = sansAccent($("#cherche").value.trim()); return q ? CULTURES.filter((c) => sansAccent(c.nom).includes(q)) : CULTURES; };
function rendrePastilles() {
  const liste = trouves();
  $("#pastilles").innerHTML = `<button class="pas gomme ${choix === "" ? "sel" : ""}" data-id=""><i>⌫</i><span>Gomme</span></button>` +
    (liste.length ? "" : `<p class="vide">Aucun légume ne correspond.</p>`) +
    liste.map((c) => `<button class="pas ${choix === c.id ? "sel" : ""}" data-id="${c.id}" style="--c:${c.c}" title="${esc(c.nom)}"><i>${ico(c)}</i><span>${esc(c.nom.split(" (")[0])}</span></button>`).join("");
}

function rendreFiche() {
  const c = CULTURE[choix];
  $("#fiche").innerHTML = c ? ficheHTML(c) + `<button type="button" class="voir" id="btnFiche">Fiche complète ›</button>` : `<p class="note">Glissez sur les cases pour les vider.</p>`;
}
// complet : amis et ennemis avec leur nom (fiche ouverte en grand sur téléphone).
function ficheHTML(c, complet) {
  const noms = (ids) => ids.filter((i) => CULTURE[i]).map((i) => complet
    ? `<span class="nomme"><span>${ico(CULTURE[i])}</span>${esc(CULTURE[i].nom)}</span>`
    : `<span title="${esc(CULTURE[i].nom)}">${ico(CULTURE[i])}</span>`).join("") || "—";
  const parCase = c.dens * CASE_M2;
  const C = cal(c);
  const ligne = (t, segs) => (segs.length ? `<div><dt>${t}</dt><dd>${periode(segs)}</dd></div>` : "");
  return `
    <h3><i style="--c:${c.c}">${ico(c)}</i>${esc(c.nom)}</h3>
    <dl>
      ${ligne("Semis", C.sem)}${ligne("Plantation", C.pla)}${ligne("Récolte", C.rec)}${abri(c) ? `<div class="abri"><dt>Conseil</dt><dd>sous serre ou tunnel dans votre climat</dd></div>` : ""}<div class="ligne-serre"><dt>En serre</dt><dd>${(() => { const Cs = cal(c, true); return [Cs.sem.length ? "semis " + periode(Cs.sem) : "", Cs.pla.length ? "plantation " + periode(Cs.pla) : "", "récolte " + periode(Cs.rec)].filter(Boolean).join(" · "); })()}</dd></div>
      <div><dt>Par case</dt><dd>${parCase >= 1 ? fmt(parCase, parCase < 3 ? 1 : 0) + " plant" + (parCase >= 2 ? "s" : "") : "1 plant pour " + fmt(1 / parCase, 0) + " cases"}</dd></div>
      <div><dt>Amis</dt><dd class="emo">${noms(c.amis)}</dd></div>
      <div><dt>Ennemis</dt><dd class="emo">${noms(c.ennemis)}</dd></div>
    </dl>`;
}
function ouvrirFiche() {
  const c = CULTURE[choix];
  if (!c) return;
  $("#ficheTout").innerHTML = ficheHTML(c, true);
  $("#ficheDlg").showModal();
}
$("#fiche").addEventListener("click", (e) => { if (e.target.closest("#btnFiche")) ouvrirFiche(); });

function rendreJardin(K) {
  $("#jardin").innerHTML = S.planches.map((p) => {
    let cells = "", kg = 0;
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      const id = p.cases[r + "," + c], cu = CULTURE[id];
      if (cu) kg += CASE_M2 * rendement(cu, p.serre);
      let cls = "case";
      if (cu && K.cases.has(p.id + r + "," + c)) cls += " mal";
      if (cu && CULTURE[choix] && id !== choix) cls += amis(choix, id) ? " ami" : ennemis(choix, id) ? " ennemi" : "";
      if (cu && PHOTOS.has(id)) cls += " photo";
      cells += `<div class="${cls}" data-p="${p.id}" data-k="${r},${c}" ${cu ? `${PHOTOS.has(id) ? "" : `style="--c:${cu.c}"`} title="${esc(cu.nom)}"` : ""}>${cu ? ico(cu) : ""}</div>`;
    }
    return `<article class="planche${p.serre ? " serre" : ""}" data-id="${p.id}">
      <header>
        <input class="nom" value="${esc(p.nom)}" data-a="nom" aria-label="Nom">
        <span class="taille"><input type="number" min="0.5" max="30" step="0.5" value="${p.cols / 2}" data-a="l" aria-label="Longueur en mètres">×<input type="number" min="0.5" max="10" step="0.5" value="${p.rows / 2}" data-a="w" aria-label="Largeur en mètres">m</span>
        <button class="suppr" data-a="suppr" aria-label="Supprimer la planche">✕</button>
      </header>
      <div class="bac"><div class="grille" style="grid-template-columns:repeat(${p.cols},var(--case))">${cells}</div></div>
      <footer><span>≈ ${fmt(kg, 1)} kg</span><label class="interrupteur"><input type="checkbox" data-a="serre" ${p.serre ? "checked" : ""}><span>Sous serre</span></label></footer>
    </article>`;
  }).join("") + `<button class="ajout" id="ajout"><span>＋</span>Ajouter une planche</button>`;
}

function rendreCalendrier(B) {
  const m = new Date().getMonth();
  $("#titreMois").textContent = "Ce mois-ci, en " + MOIS_LONG[m];
  const t = [];
  for (const l of B.lignes) {
    const C = cal(l.c, l.serre);
    if (poids(C.sem)[m] > 0.01) t.push(["sem", "Semer", l]);
    if (poids(C.pla)[m] > 0.01) t.push(["pla", "Planter", l]);
    if (poids(C.rec)[m] > 0.01) t.push(["rec", "Récolter", l]);
  }
  $("#mois").innerHTML = t.length ? t.map(([k, v, l]) => `<span class="chip ${k}">${v} <span class="mini">${ico(l.c)}</span>${nomL(l)}</span>`).join("") : '<p class="note">Rien à faire pour vos cultures : place au paillage et au repos du sol.</p>';
  const now = new Date(), pos = ((now.getMonth() + (now.getDate() - 1) / 31) / 12) * 100;
  const bar = (k, segs) => segs.map(([a, b]) => `<i class="${k}" style="left:${(a / 12) * 100}%;width:${((b - a) / 12) * 100}%"></i>`).join("");
  const lignes = [...B.lignes].sort((a, b) => a.c.nom.localeCompare(b.c.nom) || a.serre - b.serre);
  $("#frise").innerHTML = `<div class="ligne tete"><span></span><div class="axe">${MOIS.map((x) => `<em><span class="l">${x}</span><span class="c">${x[0]}</span></em>`).join("")}</div></div>` +
    (lignes.length ? lignes.map((l) => { const C = cal(l.c, l.serre); return `<div class="ligne"><span><i style="--c:${l.c.c}">${ico(l.c)}</i><span>${nomL(l)}</span></span><div class="axe">${bar("sem", C.sem)}${bar("pla", C.pla)}${bar("rec", C.rec)}<b style="left:${pos}%"></b></div></div>`; }).join("")
      : '<p class="note">Placez des légumes sur le plan pour voir leur calendrier.</p>');
}

function rendreRecoltes(B) {
  const tot = B.mois.map((x) => x.reduce((a, y) => a + y.kg, 0));
  const max = Math.max(1, ...tot), pic = tot.indexOf(Math.max(...tot));
  const forts = tot.filter((x) => x >= max * 0.15).length;
  $("#resume").innerHTML = B.kg ? `Environ <b>${fmt(B.kg / Math.max(1, forts * 4.3), 1)} kg par semaine</b> pendant ${forts} mois, avec un pic en ${MOIS_LONG[pic]}.` : "Placez des légumes sur le plan pour estimer vos récoltes.";
  $("#graph").innerHTML = tot.map((t, i) => `<div class="col"><span class="v">${t >= 0.5 ? fmt(t) : ""}</span><div class="pile">${B.mois[i].sort((a, b) => b.kg - a.kg).map((x) => `<i style="height:${(x.kg / max) * 100}%;--c:${x.l.c.c}" data-info="${x.l.c.e} ${esc(x.l.c.nom)}${x.l.serre ? " (serre)" : ""} : ${fmt(x.kg, 1)} kg"></i>`).join("")}</div><span class="m ${i === new Date().getMonth() ? "cur" : ""}">${MOIS[i]}</span></div>`).join("");
  $("#liste").innerHTML = B.lignes.map((l) => `<li><i style="--c:${l.c.c}">${ico(l.c)}</i><div><b>${nomL(l)}</b><small>${fmt(l.plants)} plant${l.plants > 1 ? "s" : ""} · ${periode(cal(l.c, l.serre).rec)}${abri(l.c, l.serre) ? " · sous abri conseillé" : ""}</small></div><strong>${fmt(l.kg, 1)} kg</strong></li>`).join("");
}

/* ---------- Dessin sur les cases ---------- */
function poser(el) {
  if (!el || !el.classList.contains("case")) return;
  const p = S.planches.find((x) => x.id === el.dataset.p), k = el.dataset.k;
  if ((p.cases[k] || "") === choix) return;
  if (choix) p.cases[k] = choix; else delete p.cases[k];
  const cu = CULTURE[choix];
  el.className = cu && PHOTOS.has(cu.id) ? "case photo" : "case";
  el.innerHTML = cu ? ico(cu) : "";
  el.removeAttribute("style");
  if (cu && !PHOTOS.has(cu.id)) el.style.setProperty("--c", cu.c);
}
/* ---------- Annuler : instantanés du potager avant chaque modification ---------- */
const histo = [];
function memo() { histo.push(JSON.stringify(S)); if (histo.length > 50) histo.shift(); majAnnuler(); }
function majAnnuler() { $("#btnAnnuler").disabled = !histo.length; }
function annuler() {
  if (!histo.length) return;
  S = JSON.parse(histo.pop());
  majAnnuler(); rendre(); info("Modification annulée");
}
$("#btnAnnuler").onclick = annuler;
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest("input, select, textarea")) { e.preventDefault(); annuler(); }
});

const J = $("#jardin");
J.addEventListener("pointerdown", (e) => { const el = e.target.closest(".case"); if (!el) return; e.preventDefault(); memo(); peint = true; poser(el); });
J.addEventListener("pointermove", (e) => { if (peint) poser(document.elementFromPoint(e.clientX, e.clientY)?.closest(".case")); });
const fin = () => {
  if (!peint) return;
  peint = false;
  if (histo[histo.length - 1] === JSON.stringify(S)) { histo.pop(); majAnnuler(); } // rien n'a changé
  rendre();
};
addEventListener("pointerup", fin);
addEventListener("pointercancel", fin);

J.addEventListener("change", (e) => {
  const p = S.planches.find((x) => x.id === e.target.closest(".planche")?.dataset.id);
  if (!p) return;
  const a = e.target.dataset.a;
  memo();
  if (a === "serre") p.serre = e.target.checked;
  if (a === "nom") p.nom = e.target.value.trim() || "Planche";
  if (a === "l") p.cols = Math.max(1, Math.min(60, Math.round(e.target.value * 2) || 1));
  if (a === "w") p.rows = Math.max(1, Math.min(20, Math.round(e.target.value * 2) || 1));
  rendre();
});
J.addEventListener("click", async (e) => {
  if (e.target.closest("#ajout")) {
    memo();
    S.planches.push({ id: uid(), nom: "Planche " + (S.planches.length + 1), cols: 8, rows: 2, cases: {} });
    return rendre();
  }
  const b = e.target.closest('[data-a="suppr"]');
  if (!b) return;
  const p = S.planches.find((x) => x.id === b.closest(".planche").dataset.id);
  if (Object.keys(p.cases).length && !(await demander(`Supprimer « ${p.nom} » ?`))) return;
  memo();
  S.planches = S.planches.filter((x) => x !== p);
  rendre();
});
// Fondu au bord de la liste tant qu'il reste des légumes à faire défiler.
const mobile = matchMedia("(max-width: 820px)");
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
  if (c) { choix = c.id; $("#cherche").value = ""; rendrePastilles(); rendreFiche(); rendreJardin(conflits()); majFondu(); }
  e.target.blur();
});
addEventListener("resize", majFondu);
$("#pastilles").addEventListener("click", (e) => {
  const b = e.target.closest(".pas");
  if (!b) return;
  if (mobile.matches && b.dataset.id && b.dataset.id === choix) return ouvrirFiche(); // 2e toucher : fiche en grand
  choix = b.dataset.id;
  rendrePastilles(); rendreFiche(); rendreJardin(conflits());
});
document.querySelectorAll(".onglet").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".onglet").forEach((x) => x.classList.toggle("actif", x === b));
  document.querySelectorAll(".vue").forEach((v) => v.classList.toggle("active", v.id === "v-" + b.dataset.v));
}));

const bulle = $("#bulle");
$("#graph").addEventListener("pointermove", (e) => {
  const i = e.target.closest("[data-info]");
  bulle.hidden = !i;
  if (i) { bulle.textContent = i.dataset.info; bulle.style.left = e.clientX + 12 + "px"; bulle.style.top = e.clientY - 34 + "px"; }
});
$("#graph").addEventListener("pointerleave", () => { bulle.hidden = true; });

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
function info(txt) { const t = $("#toast"); t.textContent = txt; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 3500); }

$("#inClimat").innerHTML = ZONES.map((z) => `<option value="${z.id}">${esc(z.nom)}</option>`).join("");
const aideZone = () => {
  const z = zone(), sem = (d) => (Math.abs(d) >= 1 ? Math.abs(d) + " mois" : Math.round(Math.abs(d) * 4) + " semaines");
  const lignes = [
    `Dernières gelées vers <b>${z.gel}</b>${z.dP ? ` (semis et plantations ${sem(z.dP)} ${z.dP < 0 ? "plus tôt" : "plus tard"})` : ""}.`,
    `Premières gelées vers <b>${z.gelA}</b>${z.dA ? ` (saison ${z.dA > 0 ? "prolongée" : "raccourcie"} de ${sem(z.dA)})` : ""}.`,
  ];
  if (z.ete) lignes.push("Été chaud : pas de salades, épinards, radis ni pois en juillet-août ; ils reviennent à l'automne.");
  if (z.hiver === "doux") lignes.push("Hiver doux : fèves semées dès octobre, salades jusqu'en novembre, récoltes d'hiver prolongées.");
  if (z.hiver === "rude") lignes.push("Hiver rude : fèves, pois et ail seulement au printemps.");
  if (z.f !== 1) lignes.push(`Légumes d'été : rendement ${z.f > 1 ? "+" : ""}${Math.round((z.f - 1) * 100)} %.`);
  if (z.abri.length) lignes.push(`Sous abri conseillé : ${z.abri.map((id) => CULTURE[id].nom.toLowerCase()).join(", ")}.`);
  $("#zoneAide").innerHTML = `${esc(z.ou)}.<ul>${lignes.map((l) => `<li>${l}</li>`).join("")}</ul>`;
};
$("#credits").innerHTML = CREDITS.map((c) => `<li><img src="img/${c.id}.webp" alt=""><span><b>${esc(CULTURE[c.id].nom)}</b> : <a href="${esc(c.lien)}" target="_blank" rel="noopener">${esc(c.auteur)}</a>, ${esc(c.licence)}</span></li>`).join("");
$("#btnReglages").onclick = () => { $("#inClimat").value = zone().id; aideZone(); $("#reglages").showModal(); };
$("#inClimat").onchange = (e) => { memo(); S.climat = e.target.value; aideZone(); rendre(); };
$("#btnExport").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
  a.download = "mon-potager.json";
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
    if (!Array.isArray(s.planches)) throw new Error();
    for (const p of s.planches) for (const k in p.cases) if (typeof p.cases[k] === "object") { if (p.cases[k].p) p.cases[k] = p.cases[k].p; else delete p.cases[k]; }
    memo();
    S = { climat: s.climat ?? "par", planches: s.planches };
    rendre(); $("#reglages").close(); info("Potager chargé ✔");
  } catch { info("Ce fichier n'est pas une sauvegarde de potager."); }
  e.target.value = "";
};
$("#btnReset").onclick = async () => {
  if (!(await demander("Effacer tout le potager ?"))) return;
  memo();
  S = { climat: S.climat, planches: [{ id: uid(), nom: "Planche 1", cols: 8, rows: 2, cases: {} }] };
  rendre(); $("#reglages").close();
};

/* ---------- Potager d'exemple : le vider ou le garder ---------- */
$("#btnVider").onclick = () => {
  memo();
  S = { climat: S.climat, planches: [{ id: uid(), nom: "Planche 1", cols: 8, rows: 2, cases: {} }] };
  rendre(); info("Potager vidé. « Annuler » en haut pour retrouver l'exemple.");
};
$("#btnGarder").onclick = () => { delete S.exemple; rendre(); };

/* ---------- Mode d'emploi (affiché jusqu'à « Compris ») ---------- */
const CLE_AIDE = "planif-potager-aide-vue";
const aideVue = () => { try { return localStorage.getItem(CLE_AIDE) === "1"; } catch { return false; } };
$("#aide").hidden = aideVue();
$("#btnAide").onclick = () => { $("#aide").hidden = true; try { localStorage.setItem(CLE_AIDE, "1"); } catch { /* rien */ } };
$("#btnRevoirAide").onclick = () => {
  try { localStorage.removeItem(CLE_AIDE); } catch { /* rien */ }
  $("#reglages").close();
  document.querySelector('.onglet[data-v="plan"]').click();
  $("#aide").hidden = false;
  $("#aide").scrollIntoView({ block: "center" });
};

rendre();
majFondu();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
