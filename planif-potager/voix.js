"use strict";
/* « Dire ce que j'ai fait » : la phrase est dictée avec le micro du clavier du téléphone, comprise ici
   (rien n'est envoyé), puis montrée. Rien n'entre dans le potager sans « Valider ». */

/* ---------- Comprendre la phrase (sans toucher à la page) ---------- */
const NOMS_VOIX = {
  tomate: "tomate|tomate cerise", aubergine: "aubergine", poivron: "poivron", pdt: "pomme de terre|patate", courgette: "courgette",
  concombre: "concombre|cornichon", courge: "courge|potiron|potimarron|citrouille|butternut|courge butternut", melon: "melon",
  haricot: "haricot|haricot vert", pois: "petit pois|pois|petit poid", feve: "feve", chou: "chou|chou pomme|chou vert|chou rouge|chou blanc",
  brocoli: "brocoli|chou brocoli", "chou-fleur": "chou fleur", radis: "radis", navet: "navet", roquette: "roquette", carotte: "carotte", panais: "panais",
  celeri: "celeri|celeri rave|celeri branche", persil: "persil", aneth: "aneth", laitue: "laitue|salade|batavia", chicoree: "chicoree|scarole|frisee|endive",
  mache: "mache", epinard: "epinard", blette: "blette|bette", betterave: "betterave", oignon: "oignon|ognon", ail: "ail|aille", echalote: "echalote",
  poireau: "poireau|poirot", mais: "maiss|mais doux", basilic: "basilic", fraisier: "fraise|fraisier", capucine: "capucine",
};
// À reconnaître comme inconnus, plutôt que de les prendre pour un légume voisin.
const AUTRES_VOIX = ["chou de bruxelles", "chou rave", "chou kale", "chou chinois", "patate douce", "pomme", "piment"];
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, dizaine: 10, douzaine: 12, quinzaine: 15, vingtaine: 20, trentaine: 30, cinquantaine: 50, centaine: 100 };
const GRAMMES = { kg: 1000, kilo: 1000, kilos: 1000, kilogramme: 1000, kilogrammes: 1000, g: 1, gr: 1, gramme: 1, grammes: 1, livre: 500, livres: 500 };
const MOIS_VOIX = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const JOURS_VOIX = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const LIENS = new Set("de d du des la le les l belle belles beau beaux gros grosse grosses grand grandes petit petite petits petites plant plants pied pieds graine graines jeune jeunes botte bottes tete tetes plante plantes godet godets semis bonne bonnes bon".split(" "));
const VIDES = new Set(("j ai je on a avons nous et puis ensuite aussi avec dans en au aux ce cet cette ces mon ma mes notre nos sur sous dehors dedans jardin potager matin midi soir apres nuit journee c est etait fait faire peu quelques environ presque moi m en y il elle ils tout toute toutes tous deja encore plus autre autres premier premiere premiers premieres ici chez par pour que qui alors donc bien voila euh bah ok oui planche bac carre serre rang rangs rangee rangees ligne lignes demi quart moins vient venons viens dernier derniere semaine frais fraiche ronde rondes ronds rond mais vert verte verts vertes rouge rouges jaune jaunes blanc blancs noir noirs mur mure murs mures terre pleine note noter ajoute ajouter mets mettre mis mise " + [...LIENS].join(" ")).split(" "));

const singulier = (m) => (m === "radis" || m === "pois" || m === "panais" || m === "maiss" || m === "mais" ? m : m === "aulx" ? "ail" : m.replace(/eaux$/, "eau").replace(/oux$/, "ou").replace(/s$/, ""));
function mots(t) {
  return t.toLowerCase().replace(/œ/g, "oe").replace(/ma[iï]s(?= doux)|maïs/g, "maiss").replace(/\b(du|de|le|les|des) mais\b/g, "$1 maiss").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    // « planche numéro un », « planche n° 1 », « la première planche » → planche 1
    .replace(/\bnumeros?\b|\bn ?[°º]|\bno\.? ?(?=\d)|#(?= ?\d)/g, " ")
    .replace(/\b(premiere?|deuxieme|seconde?|troisieme|quatrieme|cinquieme|sixieme|septieme|huitieme|neuvieme|dixieme) (planche|bac|carre)\b/g, (_, r, l) => l + " " + { pr: 1, de: 2, se: r[2] === "p" ? 7 : 2, tr: 3, qu: 4, ci: 5, si: 6, hu: 8, ne: 9, di: 10 }[r.slice(0, 2)])
    .replace(/(\d)[ \u00a0\u202f](\d{3})(?= ?(g|gr|grammes?)\b)/g, "$1$2").replace(/(\d)[.,](\d)/g, "$1#$2").replace(/(\d)([a-z])/g, "$1 $2").replace(/[^a-z0-9#]+/g, " ").replace(/#/g, ".").trim().split(" ").filter(Boolean);
}
const LEGUMES_VOIX = [...Object.entries(NOMS_VOIX).flatMap(([id, l]) => l.split("|").map((n) => [id, n.split(" ")])), ...AUTRES_VOIX.map((n) => [null, n.split(" ")])].sort((a, b) => b[1].length - a[1].length);
function legumeA(M, i) {
  for (const [id, n] of LEGUMES_VOIX) if (n.every((x, j) => M[i + j] !== undefined && singulier(M[i + j]) === singulier(x))) return { id, n: n.length };
  return null;
}
// Variétés : dites après le légume (« tomates noires de Crimée »), ou seules quand le nom ne prête pas à confusion.
const VAR_VOIX = Object.entries(VARIETES).flatMap(([id, l]) => l.map((v) => ({ id, v: v.n, n: mots(v.n).map(singulier) }))).sort((a, b) => b.n.length - a.n.length);
const VAR_AMBIGUES = new Set(["Cerise rouge", "Cerise noire", "Poire jaune", "Grand vert", "Fin vert", "Plein le panier", "Violette longue", "Gros long d'été", "Grosse bouclée", "Feuille de laitue", "Boule de neige", "Violet à jets"]);
const VAR_CONNUES = new Set("Marmande|Ratte|Bintje|Roseval|Vitelotte|Amandine|Butternut|Gariguette|Sucrine|Iceberg|Romanesco|Sungold|Patidou|Contender|Crapaudine".split("|"));
const VAR_SEULES = VAR_VOIX.filter((x) => (VAR_CONNUES.has(x.v) || (x.n.length > 1 && !["de", "d", "a", "des"].includes(x.n[0]) && !VAR_AMBIGUES.has(x.v))) && VAR_VOIX.filter((y) => y.n.join() === x.n.join()).length === 1);
const suiteA = (M, i, n) => n.every((x, j) => M[i + j] !== undefined && singulier(M[i + j]) === x);
const varSeuleA = (M, i) => VAR_SEULES.find((x) => suiteA(M, i, x.n));
// Variété dite dans le nom même du légume (« butternut ») ou juste après ; n = mots en tout.
function varieteA(M, i, leg) {
  for (let j = i; j <= i + leg.n; j++) { const x = VAR_VOIX.find((y) => y.id === leg.id && suiteA(M, j, y.n) && j + y.n.length >= i + leg.n); if (x) return { v: x.v, n: j - i + x.n.length }; }
  return null;
}
// Nombre écrit en chiffres ou en lettres : { v, n mots }.
function nombreA(M, i) {
  if (/^\d/.test(M[i] || "")) return { v: +M[i], n: 1 };
  let v = 0, n = 0, j = i;
  for (; j < M.length; j++) {
    const x = NOMBRES[M[j]];
    if (x === undefined) { if (M[j] === "et" && n && v >= 20 && ["un", "une", "onze"].includes(M[j + 1])) continue; break; }
    if (x === 100) v = Math.max(1, v) * 100;
    else if (/aine$/.test(M[j])) v = Math.max(1, v) * x;
    else if (x === 20 && v % 100 === 4) v += 76;
    else if (n && x >= (v % 100 >= 60 ? 20 : v % 10 ? 1 : v % 100 ? 10 : 100)) break;
    else v += x;
    n = j - i + 1;
  }
  return n ? { v, n } : null;
}
const isoVoix = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function dateA(M, i, jour) {
  const il = (n) => isoVoix(new Date(jour.getFullYear(), jour.getMonth(), jour.getDate() - n)), m = M[i];
  if (m === "aujourd" || m === "aujourdhui") return { d: il(0), n: M[i + 1] === "hui" ? 2 : 1 };
  if (m === "avant" && M[i + 1] === "hier") return { d: il(2), n: 2 };
  if (m === "hier") return { d: il(1), n: 1 };
  if (m === "il" && M[i + 1] === "y" && M[i + 2] === "a") {
    const q = nombreA(M, i + 3), u = q && M[i + 3 + q.n];
    if (q && /^(jour|semaine)s?$/.test(u || "")) return { d: il(q.v * (u[0] === "s" ? 7 : 1)), n: 4 + q.n };
  }
  if (JOURS_VOIX.includes(m)) return { d: il(((jour.getDay() - JOURS_VOIX.indexOf(m) + 6) % 7) + 1), n: 1 };
  const k = m === "le" ? 1 : 0, q = M[i + k] === "premier" ? { v: 1, n: 1 } : nombreA(M, i + k);
  if (q) {
    const p = i + k + q.n + (M[i + k + q.n] === "er" ? 1 : 0), mo = MOIS_VOIX.indexOf(M[p]);
    if (mo >= 0 && q.v >= 1 && q.v <= 31) { const a = new Date(jour.getFullYear(), mo, q.v); if (a > jour) a.setFullYear(a.getFullYear() - 1); return { d: isoVoix(a), n: p - i + 1 }; }
  }
  return null;
}
/* → { actions: [{ quoi: rec|pla|sem, id, g?, n?, rangs?, planche?, serre?, plus?, d }], inconnus: [mots], refus? }
   planches : [{ id, nom }] */
function comprendre(texte, planches = [], jour = new Date()) {
  const M = mots(texte), actions = [], inconnus = [];
  if (/\b(n (ai|avons|a) (pas|rien|plus)|pas (encore )?(recolt|plant|sem|cueill))/.test(M.join(" "))) return { actions, inconnus, refus: "Dites seulement ce qui est fait : la phrase dit « pas »." };
  if (/\b(je (vais|dois|voudrais|veux)|il faut|demain|faudra)\b/.test(M.join(" "))) return { actions, inconnus, refus: "Dites plutôt ce qui est déjà fait, par exemple « j'ai planté 4 tomates »." };
  const valeur = (m) => { const q = nombreA([m], 0); return q ? String(q.v) : singulier(m); };
  const P = planches.map((p) => ({ p, n: mots(p.nom).map(valeur) })).filter((x) => x.n.length).sort((a, b) => b.n.length - a.n.length);
  let quoi = null, lieu = null, date = isoVoix(jour), q = null, dLieu = 0, dDate = 0, dVerbe = 0, plus = false;
  const lieuA = (i) => {
    for (const { p, n } of P) if (n.every((x, j) => M[i + j] !== undefined && valeur(M[i + j]) === x)) return { planche: p.id, n: n.length };
    if (M[i] === "serre" && M[i - 1] !== "la" && M[i - 1] !== "sous" && M[i - 1] !== "en") return null;
    return M[i] === "serre" ? { serre: true, n: 1 } : null;
  };
  // La quantité annonce-t-elle le légume suivant (« 2 kilos de tomates ») ou complète-t-elle le précédent (« tomates, 2 kilos ») ?
  const ensuite = (i) => { while (LIENS.has(M[i]) && !legumeA(M, i)) i++; return !!legumeA(M, i) || !!varSeuleA(M, i) || M[i - 1] === "de" || M[i - 1] === "d"; };
  const quantite = (o, i, debut) => {
    const der = actions[actions.length - 1], colle = o.g && der?.fin === debut && !["de", "d"].includes(M[i]); // « tomates 2 kg courgettes 1 kg »
    if ((colle || !ensuite(i)) && der && (actions.length > dVerbe || colle) && !der.g && (o.g ? der.quoi === "rec" || !der.quoi : !der.n && !der.rangs)) Object.assign(der, o, o.g ? { quoi: "rec" } : {}); else q = o;
  };
  for (let i = 0; i < M.length;) {
    const m = M[i];
    const D = dateA(M, i, jour);
    if (D) { for (const a of actions.slice(dDate)) a.d = D.d; dDate = actions.length; date = D.d; i += D.n; continue; }
    const L = lieuA(i);
    if (L) {
      const { n, ...ou } = L, avant = actions.slice(dLieu);
      if (avant.length) { for (const a of avant) if (a.quoi !== "rec") Object.assign(a, ou); lieu = null; } else lieu = ou;
      dLieu = actions.length; i += n; continue;
    }
    // « plant », « plants » et « semis » sont des noms quand un verbe a déjà été dit
    const verbe = /^(recolt|cueill|ramass|arrach)/.test(m) ? "rec" : /^(plante[rsz]?|plantee?s?|repiqu\w*)$/.test(m) && !(quoi && /^plantes?$/.test(m) && q) ? "pla" : /^(seme\w*|aimer?)$/.test(m) || (m === "semis" && !quoi) ? "sem" : null;
    if (verbe) { quoi = verbe; dVerbe = actions.length; i++; continue; }
    if (/^(treillis|grimpante?s?|palissee?s?|rames?)$/.test(m)) {
      const a = actions[actions.length - 1]; if (a && CULTURE[a.id + "-v"]) a.id += "-v"; i++; continue;
    }
    if (["encore", "autre", "autres"].includes(m) || (m === "plus" && M[i - 1] === "en")) { plus = true; if (actions.length > dVerbe && m === "plus") actions[actions.length - 1].plus = true; i++; continue; }
    if (m === "demi" && GRAMMES[M[i + 1]]) { quantite({ g: GRAMMES[M[i + 1]] / 2 }, i + 2, i); i += 2; continue; }
    let leg = legumeA(M, i), vari = null;
    if (leg?.id) { vari = varieteA(M, i, leg); if (vari) leg = { id: leg.id, n: vari.n }; }
    else if (!leg) { const x = varSeuleA(M, i); if (x) { leg = { id: x.id, n: x.n.length }; vari = x; } }
    if (leg) {
      const der = actions[actions.length - 1];
      if (!leg.id) { inconnus.push((q ? qTxt(q) + " " : "") + M.slice(i, i + leg.n).join(" ")); q = null; }
      else if (!q && der && der.id === leg.id && der.fin === i) { der.fin = i + leg.n; if (vari) der.v = vari.v; } // « courge butternut » dit en deux noms
      else { actions.push({ quoi: q?.g ? (quoi && quoi !== "rec" ? quoi : "rec") : quoi, id: leg.id, ...(vari ? { v: vari.v } : {}), ...(q || {}), ...(quoi !== "rec" && lieu ? lieu : {}), ...(plus ? { plus: true } : {}), d: date, fin: i + leg.n }); q = null; plus = false; }
      i += leg.n; continue;
    }
    const N = m === "un" && M[i + 1] === "peu" ? null : nombreA(M, i);
    if (N) {
      let j = i + N.n, v = N.v;
      if (M[j] === "demi" && GRAMMES[M[j + 1]]) { quantite({ g: GRAMMES[M[j + 1]] / 2 }, j + 2, i); i = j + 2; continue; }
      const u = GRAMMES[M[j]];
      if (u) {
        j++; let g = v * u;
        if (M[j] === "et" && /^demie?$/.test(M[j + 1] || "")) { g += u / 2; j += 2; }
        else if (u === 1000) { // « 2 kilos 500 », « 1 kg 5 »
          const s = nombreA(M, j + (M[j] === "et" ? 1 : 0)), p = s && j + (M[j] === "et" ? 1 : 0) + s.n;
          if (s && s.v < 1000 && (["g", "gr", "gramme", "grammes"].includes(M[p]) || !ensuite(p) || (s.v >= 100 && ["de", "d"].includes(M[p])))) { g += s.v < 10 && !/^g/.test(M[p] || "") ? s.v * 100 : s.v; j = p + (/^(g|gr|grammes?)$/.test(M[p] || "") ? 1 : 0); }
        }
        quantite({ g: Math.round(g) }, j, i);
      } else if (/^(rang|rangee|ligne)s?$/.test(M[j] || "")) { j++; quantite({ rangs: v }, j); }
      else if (N.n === 1 && (m === "un" || m === "une") && !legumeA(M, j) && !LIENS.has(M[j])) { /* simple article */ }
      else quantite({ n: Math.round(v) }, j);
      i = j; continue;
    }
    if (!VIDES.has(m) && m.length > 2 && !/^(vert|rouge|kilo|gramme)/.test(m)) { inconnus.push((q ? qTxt(q) + " " : "") + m); q = null; }
    i++;
  }
  for (const a of actions) { delete a.fin; if (a.quoi === "rec" || !a.quoi) { a.id = CULTURE[a.id].idb; } if (a.quoi === "rec") { delete a.planche; delete a.serre; } }
  return { actions, inconnus };
}
const qTxt = (q) => (q.g ? (q.g >= 1000 ? q.g / 1000 + " kg" : q.g + " g") : String(q.n || q.rangs));

/* Branché par app.js, qui prête ses fonctions (comme creerJardin). */
function creerVoix({ etat, $, forme, hors, nbPlants, casesValides, base, ico, esc, uid, isoJour, jourTxt, kgTxt, cleL, recoltes, memo, rendre, info, ouvrirDlg, nomBas, plants, casesDe }) {
/* ---------- Placer sur une planche ---------- */
// Cherche la place de n plants (ou de rangs entiers) ; renvoie les cases à remplir et ce qui tient.
function placerVoix(p, id, { n, rangs }) {
  const cu = CULTURE[id], cases = { ...p.cases }, v = { ...p, cases }, [w, h] = forme(cu, p), neuves = {};
  const libre = (r, c, l, k) => { for (let i = r; i < r + k; i++) for (let j = c; j < c + l; j++) if (i >= p.rows || j >= p.cols || hors(p, i, j) || cases[i + "," + j]) return false; return true; };
  const met = (r, c, l, k) => { for (let i = r; i < r + k; i++) for (let j = c; j < c + l; j++) cases[i + "," + j] = neuves[i + "," + j] = id; };
  let mis = 0, blocs = 0;
  if (rangs) {
    const k = cu.place ? h : 1, l = cu.place ? w : 1;
    for (let r = 0; r + k <= p.rows && mis < rangs; r++) {
      let ici = 0; for (let c = 0; c + l <= p.cols; c++) if (libre(r, c, l, k)) { met(r, c, l, k); ici++; blocs++; c += l - 1; }
      if (ici) mis++;
    }
    return { neuves, mis, voulu: rangs, plants: nbPlants(cu, blocs * l * k) * (cu.place ? blocs : 1) };
  }
  const par = nbPlants(cu, w * h);
  // aligné sur la largeur d'un plant d'abord, puis n'importe où
  for (const pas of [[h, w], [1, 1]]) for (let r = 0; r + h <= p.rows && mis < n; r += pas[0]) for (let c = 0; c + w <= p.cols && mis < n; c += pas[1]) if (libre(r, c, w, h)) { met(r, c, w, h); mis += par; }
  return { neuves, mis: Math.min(mis, n), voulu: n, plants: mis };
}

/* ---------- La fenêtre ---------- */
let dits = [], ditTexte = null, ditInconnus = [], ditRefus = "";
const VERBES = { rec: "Récolté", pla: "Planté", sem: "Semé" };
// Avec une variété, on ne reconnaît sur le plan que la même, ou des plants dont la variété n'est pas précisée.
const auPlanVoix = (id) => etat().planches.filter((p) => casesValides(p).some(([, x]) => base(x) === base(id) && (!CULTURE[id].variete || !CULTURE[x].variete || CULTURE[x].variete === CULTURE[id].variete)));
function lireVoix() {
  const t = $("#ditTexte").value;
  if (t === ditTexte) return;
  ditTexte = t;
  const z = $("#ditTexte"); z.style.height = "auto"; if (z.scrollHeight) z.style.height = Math.min(150, z.scrollHeight + 4) + "px"; // toute la phrase visible
  const R = comprendre(t, etat().planches);
  ditInconnus = [...new Set(R.inconnus)]; ditRefus = R.refus || "";
  dits = R.actions.map((a) => {
    if (a.v) { a.id = avecVariete(a.id, a.v); connue(a.id); }
    a.dit = a.n;
    if (a.quoi === "rec" || !a.quoi) return { ...a, k: uid() };
    const deja = auPlanVoix(a.id), ici = a.serre ? etat().planches.filter((p) => p.serre) : etat().planches;
    // déjà prévu sur le plan : on coche, on ne plante pas en double (sauf « encore », « autres »)
    let ou = a.planche || "";
    if (!a.plus && (a.planche ? deja.some((p) => p.id === a.planche) : deja.length)) ou = "deja";
    else if (!ou) ou = (ici.find((p) => { const x = placerVoix(p, a.id, a.rangs ? a : { n: a.n || 1 }); return x.mis >= x.voulu; }) || {}).id || "";
    return { ...a, k: uid(), ou, n: a.n || (a.rangs ? 0 : CULTURE[a.id].place ? 1 : nbPlants(CULTURE[a.id], 4)) };
  });
  rendreVoix();
}
// Rejoue les plantations l'une après l'autre, sur une copie, pour savoir ce qui tient.
function simulerVoix() {
  const etats = {};
  for (const a of dits) if (a.quoi && a.quoi !== "rec" && a.ou && a.ou !== "deja") {
    const p = etat().planches.find((x) => x.id === a.ou), v = etats[a.ou] || { ...p, cases: { ...p.cases } };
    a.place = placerVoix(v, a.id, a); etats[a.ou] = { ...v, cases: { ...v.cases, ...a.place.neuves } };
  } else a.place = null;
  return etats;
}
const pretVoix = (a) => (!a.quoi ? false : a.quoi === "rec" ? a.g > 0 : a.ou === "deja" || (a.place && a.place.mis > 0));
function rendreVoix() {
  simulerVoix();
  $("#ditListe").innerHTML = dits.map((a) => {
    const c = CULTURE[a.id], tete = `<div class="dit-tete"><span class="mini">${ico(c)}</span><b>${esc(c.court || c.nom.split(" (")[0])}${c.variete ? `<small>${esc(c.variete)}</small>` : ""}</b><span class="dit-quoi">${a.quoi ? VERBES[a.quoi] : ""}${a.quoi ? (a.d === isoJour() ? "<i> aujourd'hui</i>" : " le " + jourTxt(a.d)) : ""}</span><button type="button" class="suppr-r" data-non="1" aria-label="Retirer ${esc(c.nom)}">✕</button></div>`;
    let corps;
    if (!a.quoi) corps = `<p>Qu'avez-vous fait ?</p><div class="actions">${Object.entries(VERBES).map(([k, t]) => `<button type="button" class="btn" data-quoi="${k}">${t}</button>`).join("")}</div>`;
    else if (a.quoi === "rec") corps = `<label class="dit-champ"><span>${a.g ? "Poids" : a.n ? `${a.n} pièce${a.n > 1 ? "s" : ""}, poids` : "Quel poids ?"}</span><input type="number" inputmode="decimal" min="0" step="any" data-v="g" value="${a.g ? a.g / 1000 : ""}" placeholder="0" aria-label="Poids en kilos"><em>kg</em></label>`;
    else {
      const deja = auPlanVoix(a.id), x = a.place;
      corps = `<label class="dit-champ"><span class="ou">Où ?</span><select data-v="ou" aria-label="Où ?">${deja.length ? `<option value="deja" ${a.ou === "deja" ? "selected" : ""}>Déjà au plan : cocher</option>` : ""}${a.ou ? "" : '<option value="" selected>Choisir une planche</option>'}${etat().planches.map((p) => `<option value="${p.id}" ${p.id === a.ou ? "selected" : ""}>Ajouter dans ${esc(p.nom)}</option>`).join("")}</select></label>` +
        (a.ou && a.ou !== "deja" ? (a.rangs ? "" : `<label class="dit-champ"><span>Nombre de plants</span><input type="number" inputmode="numeric" min="1" max="999" data-v="n" value="${a.n}" aria-label="Nombre de plants"></label>`) +
          `<p ${x.mis >= x.voulu && !a.rangs && x.plants <= a.n ? "hidden" : ""} class="${x.mis < x.voulu ? "alerte" : "note"}">${!x.mis ? "Pas de place dans cette planche." : x.mis < x.voulu ? `Il n'y a de la place que pour ${x.mis}${a.rangs ? " rang" + (x.mis > 1 ? "s" : "") : ""}.` : a.rangs ? `${a.rangs} rang${a.rangs > 1 ? "s" : ""}, environ ${x.plants} plants.` : x.plants > a.n ? `La place sera remplie : environ ${x.plants} plants.` : ""}</p>` : "");
    }
    return `<div class="dit ${pretVoix(a) ? "" : "attend"}" data-k="${a.k}">${tete}${corps}</div>`;
  }).join("") + (ditRefus ? `<p class="alerte">${ditRefus}</p>` : "") + (ditInconnus.length ? `<p class="alerte">Pas compris, donc pas ajouté : ${ditInconnus.map((x) => `« ${esc(x)} »`).join(", ")}.</p>` : "") +
    (!dits.length && !ditRefus && !ditInconnus.length && ditTexte.trim().length > 8 ? '<p class="note">Je n\'ai pas encore reconnu de légume.</p>' : "");
  $("#ditExemples").hidden = !!ditTexte.trim();
  majValider();
}
function majValider() { const b = $("#ditOk"); b.disabled = !dits.length || !dits.every(pretVoix); b.textContent = dits.length > 1 ? `Valider les ${dits.length}` : "Valider"; }
$("#btnDire").onclick = () => {
  $("#ditTexte").value = ""; ditTexte = null; lireVoix(); ouvrirDlg("#ditDlg");
  $("#ditTexte").focus(); // le clavier, et donc son micro, s'ouvre tout de suite
};
$("#ditTexte").addEventListener("input", lireVoix);
$("#ditEffacer").onclick = () => { $("#ditTexte").value = ""; lireVoix(); $("#ditTexte").focus(); };
$("#ditFermer").onclick = () => $("#ditDlg").close();
$("#ditDlg form").addEventListener("submit", (e) => e.preventDefault());
$("#ditListe").addEventListener("click", (e) => {
  const b = e.target.closest("button"), a = b && dits.find((x) => x.k === b.closest(".dit").dataset.k);
  if (!a) return;
  if (b.dataset.non) dits = dits.filter((x) => x !== a);
  if (b.dataset.quoi) { a.quoi = b.dataset.quoi; if (a.quoi !== "rec") { a.ou = auPlanVoix(a.id).length ? "deja" : (etat().planches.find((p) => placerVoix(p, a.id, { n: a.n || 1 }).mis) || {}).id || ""; a.n = a.n || 1; } }
  rendreVoix();
});
$("#ditListe").addEventListener("input", (e) => {
  const a = e.target.dataset.v === "g" && dits.find((x) => x.k === e.target.closest(".dit").dataset.k);
  if (!a) return;
  a.g = Math.min(1e6, Math.round((parseFloat(e.target.value.replace(",", ".")) || 0) * 1000)); // sans redessiner : le clavier reste ouvert
  e.target.closest(".dit").classList.toggle("attend", !pretVoix(a)); majValider();
});
$("#ditListe").addEventListener("change", (e) => {
  const v = e.target.dataset.v, a = dits.find((x) => x.k === e.target.closest(".dit").dataset.k);
  if (!a || v === "g") return;
  if (v === "ou") a.ou = e.target.value;
  if (v === "n") a.n = Math.max(1, Math.min(999, Math.round(+e.target.value) || 1));
  rendreVoix();
});
$("#ditOk").onclick = () => {
  if (!dits.length || !dits.every(pretVoix)) return;
  memo();
  const etats = simulerVoix(), fait = [];
  etat().faits ||= {};
  for (const a of dits) {
    const c = CULTURE[a.id], nom = nomBas(c);
    if (a.quoi === "rec") { recoltes().push({ id: uid(), c: c.idb, g: a.g, d: a.d, ...(c.variete ? { v: c.variete } : {}) }); fait.push(`${kgTxt(a.g)} de ${nom}`); continue; }
    const la = a.ou === "deja" ? auPlanVoix(a.id).filter((p) => !a.planche || p.id === a.planche || !auPlanVoix(a.id).some((x) => x.id === a.planche)) : [etat().planches.find((p) => p.id === a.ou)];
    for (const p of la) etat().faits[cleL({ c, serre: p.serre }) + "|" + a.quoi] = a.d;
    // déjà prévu sans variété : on précise laquelle sur les plants cochés
    if (a.ou === "deja" && c.variete && !la.some((p) => casesValides(p).some(([, x]) => base(x) === c.idb && CULTURE[x].variete === c.variete))) {
      let reste = a.dit || Infinity;
      for (const p of la) for (const t of plants(p)) if (reste > 0 && base(t.id) === c.idb && !CULTURE[t.id].variete) { const id = avecVariete(t.id, c.variete); connue(id); for (const k of casesDe(t)) p.cases[k] = id; reste -= nbPlants(CULTURE[id], t.w * t.h); }
    }
    fait.push(`${nom} ${a.quoi === "sem" ? "semé" : "planté"}`);
  }
  for (const [id, v] of Object.entries(etats)) etat().planches.find((p) => p.id === id).cases = v.cases;
  $("#ditDlg").close(); rendre();
  info(`Noté : ${fait.join(", ")} ✔`);
};
}
