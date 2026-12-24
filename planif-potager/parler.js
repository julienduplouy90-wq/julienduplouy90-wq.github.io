"use strict";
/* Comprendre ce qui est dit du plan : les éléments à créer (maison, serre, arbre…), les endroits (« la deuxième », « chaque planche »,
   « la suivante ») et ce qu'il faut annuler. Rien ici ne touche à la page. Chargé avant voix.js, dont il emploie les petites fonctions. */
const ELEMENTS_VOIX = [ // [type, aspect, mots, nom à garder : 1 = le mot dit]
  ["compost", "", "bac a compost|bac de compost|silo a compost|tas de compost|composteur|compost"], ["autre", "", "bac a sable|table de jardin|table de rempotage|table|salon de jardin|balancoire|trampoline|piscine|barbecue|ruche|hamac|portique|toboggan|fontaine|statue|garage|parking|voiture|etendoir|pergola|tonnelle|jacuzzi|spa|four a pain|four a pizza|toilettes seches|hotel a insectes|niche|clapier|brasero|cuisine d ete|panneau solaire", 1],
  ["maison", "", "maison|pavillon|habitation"], ["cabanon", "", "cabanon|cabane|abri de jardin|abri a outils|abri a velo|remise|chalet|abri"], ["serre", "", "serre tunnel|tunnel maraicher|tunnel de culture|serre"],
  ["terrasse", "", "terrasse|patio"], ["allee", "", "allee|chemin|sentier|passage|passerelle"], ["haie", "", "haie"], ["cloture", "", "cloture|grillage|barriere|palissade|ganivelle|brise vue"], ["cloture", "", "muret|mur|portail", 1],
  ["poulailler", "", "poulailler|parc a poules|enclos a poules|enclos des poules|parc des poules"], ["eau", "", "recuperateur d eau de pluie|recuperateur d eau|recuperateur|recup d eau|cuve d eau|cuve a eau|cuve|citerne|tonneau|reserve d eau|bidon"],
  ["puits", "", "puit|puits|forage"], ["mare", "bassin", "bassin"], ["mare", "", "mare aux canards|mare|etang|point d eau naturel"], ["robinet", "", "robinet|point d eau|arrivee d eau|eau de ville"],
  ["elec", "", "prise electrique|prise de courant|prise|point electrique|compteur electrique|borne electrique|electricite"], ["banc", "", "banc"],
  ...["pommier", "poirier", "cerisier", "prunier|mirabellier|quetschier", "pecher|nectarinier|brugnonier", "abricotier", "figuier", "cognassier", "noyer", "noisetier", "amandier", "olivier", "kaki|plaqueminier", "sapin"].map((x) => ["arbre", x.split("|")[0], x]),
  ["arbre", "fruitier", "arbre fruitier|fruitier"], ["arbre", "fruitier", "citronnier|oranger|mandarinier|grenadier|chataignier|neflier", 1], ["arbre", "feuillu", "chene|erable|bouleau|tilleul|hetre|saule|frene|platane|marronnier|charme|acacia|mimosa|magnolia|orme|peuplier|albizia|palmier|bambou", 1], ["arbre", "sapin", "epicea|cedre|cypres|conifere|thuya|pin", 1], ["arbre", "feuillu", "arbre"],
  ["arbuste", "laurierrose", "laurier rose"], ["arbuste", "arbuste", "laurier|camelia|azalee|rhododendron|houx|genet|fusain|millepertuis", 1], ...["rosier", "hortensia", "lavande", "romarin", "lilas|lila", "forsythia", "buis|bui"].map((x) => ["arbuste", x.split("|")[0], x]), ["arbuste", "arbuste", "arbuste|buisson|massif de fleurs|massif"],
  ["petitfruit", "maquereau", "groseillier a maquereau|groseille a maquereau"], ["petitfruit", "groseillier", "groseillier"], ["petitfruit", "framboisier", "framboisier|framboise|petit fruit"], ["petitfruit", "cassissier", "cassissier|cassis|cassi"], ["petitfruit", "myrtillier", "myrtillier|myrtille"], ["petitfruit", "murier", "murier|ronce"], ["petitfruit", "rhubarbe", "rhubarbe"],
  ["vigne", "kiwi", "kiwi"], ["vigne", "", "pied de vigne|cep de vigne|vigne|treille"],
].flatMap(([t, a, l, nom]) => l.split("|").map((x) => ({ t, a, nom: nom ? x : "", m: x.split(" ") }))).sort((x, y) => y.m.length - x.m.length);
const SANS_ACCENT = { balancoire: "balançoire", etendoir: "étendoir", chene: "chêne", erable: "érable", hetre: "hêtre", frene: "frêne", epicea: "épicéa", cedre: "cèdre", cypres: "cyprès", conifere: "conifère", camelia: "camélia", azalee: "azalée", genet: "genêt", "toilettes seches": "toilettes sèches", "hotel a insectes": "hôtel à insectes", "cuisine d ete": "cuisine d'été", "bac a sable": "bac à sable", "four a pain": "four à pain", "four a pizza": "four à pizza", chataignier: "châtaignier", neflier: "néflier" };
const joliNom = (x) => ((n) => n[0].toUpperCase() + n.slice(1))(SANS_ACCENT[x] || x);
const elementVoixA = (M, i) => { for (const e of ELEMENTS_VOIX) if (e.m.every((x, j) => M[i + j] !== undefined && singulier(M[i + j]) === singulier(x))) return { ...e, n: e.m.length }; return null; };
// Matières et formes, selon l'élément
const MATIERE_VOIX = { maison: [["tuile", /^tuiles?$/], ["ardoise", /^ardoises?$/], ["plat", /^plat|^plate$/], ["brun", /^(brune?|bois)$/]], terrasse: [["dalles", /^(dalles?|carrelage|paves?|carrelee|dallee)$/], ["beton", /^(beton|ciment|betonnee)$/], ["gravier", /^(graviers?|gravillons?|cailloux)$/], ["bois", /^(bois|lames?)$/], ["terre", /^terre$/], ["herbe", /^(herbe|gazon|pelouse)$/]], banc: [["bois", /^bois$/], ["pierre", /^pierres?$/], ["metal", /^(metal|fer|alu|aluminium|acier)$/]], vigne: [["noir", /^(noire?|rouge)$/], ["blanc", /^(blanc|blanche)$/]], eau: [["carree", /^(carree?|rectangulaire)$/], ["ronde", /^ronde?$/]] };
MATIERE_VOIX.cabanon = MATIERE_VOIX.maison; MATIERE_VOIX.allee = MATIERE_VOIX.terrasse;
const RONDS = new Set(["arbre", "arbuste", "puits", "robinet", "elec", "eau"]);
const MAUVAIS_GESTE = /^(supprim|enlev|retir|effac|vire|degag|elimin|ote|jet|arrach|abat|demol|demont|detrui|deterr|ras(e|er|ee)$|coup|vide|remplac|recolt|cueill|ramass|annul|deplac|arros|taill|tond|nettoy)/, BON_GESTE = /^(cree|crea|ajout|rajout|construi|fabriqu|fai[tsr]|mont|prepar|install|amenag|mis|met|mets|mettre|mettons|pos|plac|plant|repiqu|dessin|trac|implant|veux|voudr|aimer|faut|prevo|ai|avons|a|fera|ajoute)/;
/* Un élément à créer dit à partir de i : renvoie { de, n, nb, o } (les mots à remplacer), sinon null. suite : juste après une autre création. */
function elementNeufA(M, i, suite) {
  const e = elementVoixA(M, i); if (!e || (legumeA(M, i) && legumeA(M, i).n >= e.n)) return null;
  let b = i - 1;
  if (/^(de|d)$/.test(M[b] || "") && /^(plants?|pieds?|rangs?|rangees?|lignes?)$/.test(M[b - 1] || "")) b -= 2;
  while (/^(nouve\w*|autres?|petite?s?|grande?s?|belles?|beaux?|gros|grosse|vieux|vieille|jeunes?|longue|jolie?|vrai|vraie|encore)$/.test(M[b] || "")) b--;
  const apres = (x, y) => (BON_GESTE.test(x || "") && x !== "a") || ((suite || y) && /^(et|puis|avec|@\d+)$/.test(x || ""));
  const part = M[b] === "du" && apres(M[b - 1]) ? 1 : /^(la|l)$/.test(M[b] || "") && M[b - 1] === "de" && apres(M[b - 2]) ? 2 : 0; // « de la lavande », « du romarin »
  if (part && e.t !== "compost") { for (let k = b - part; k >= 0; k--) { if (MAUVAIS_GESTE.test(M[k])) return null; if (BON_GESTE.test(M[k]) || M[k][0] === "@") break; } M.splice(b + 1 - part, part, "un"); i -= part - 1; b -= part - 1; }
  const nb = b >= 0 ? nombreA(M, b) : null, vague = /^(des|quelques|plusieurs)$/.test(M[b] || ""), defini = /^(la|le|l|les|ma|mon|mes|notre|nos|cette)$/.test(M[b] || ""), art = nb || vague || defini, p = M[art ? b - 1 : b] || "";
  if (e.t === "compost" && e.m.length === 1 && e.m[0] === "compost" && !nb) return null; // « du compost » : on l'épand
  if (/^(de|d|du|pres|contre|sous|dans|derriere|devant|vers|comme|au|aux|cote|autour|long|bord|pied|face|entre|sur|rang|kilo|kg|g)$/.test(p)) return null;
  for (let k = art ? b - 1 : b; k >= 0; k--) { if (MAUVAIS_GESTE.test(M[k])) return null; if (BON_GESTE.test(M[k]) || M[k][0] === "@") break; }
  const verbe = (x) => BON_GESTE.test(x || "") && x !== "a";
  if (defini && !(verbe(p) || (/^(moi|nous|y)$/.test(p) && verbe(M[b - 2])) || (suite && /^(et|puis|@\d+)$/.test(p)))) return null;
  if (!art && !(verbe(p) || i === 0 || (suite && /^(et|puis|avec|plus|@\d+)$/.test(p)))) return null;
  const de = art ? b : b + 1;
  return { de, n: i + e.n - de, nb: Math.min(12, Math.max(1, nb?.v || (vague && RONDS.has(e.t) ? 2 : 1))), o: { el: e.t, ...(e.a ? { aspect: e.a } : {}), ...(e.nom ? { nom: joliNom(e.nom) } : {}), ...(RONDS.has(e.t) ? { rond: true } : {}) } };
}
// Ce qui suit l'élément k de M : matière, litres, poules, surface. Les mots compris sont retirés.
function detailsElement(M, at, o) {
  const fin = () => { let j = at + 1; while (j < M.length && M[j][0] !== "@") j++; return j; };
  for (let i = at + 1; i < fin(); i++) {
    const N = nombreA(M, i), u = N && M[i + N.n], ote = (a, n) => { while (a - 1 > at && /^(de|d|avec|une?|en|et|environ|contenance|capacite|surface|fait|du|toit|au|a|la|le|les|sol|couleur|raisin)$/.test(M[a - 1])) { a--; n++; } M.splice(a, n); i = a - 1; };
    if (o.el === "eau" && u && /^(l|litres?)$/.test(u)) { o.litres = Math.round(N.v); ote(i, N.n + 1); continue; }
    if (o.el === "eau" && u && (u === "metrecube" || (/^m(etres?)?$/.test(u) && /^cubes?$/.test(M[i + N.n + 1] || "")))) { o.litres = Math.round(N.v * 1000); ote(i, N.n + (u === "metrecube" ? 1 : 2)); continue; }
    if (o.el === "poulailler" && u && /^(poules?|poulettes?|gallines?|cocottes?)$/.test(u)) { o.poules = Math.round(N.v); ote(i, N.n + 1); continue; }
    if (o.el === "poulailler" && /^coqs?$/.test(M[i])) { o.coq = true; ote(i, 1); continue; }
    if (u === "metrecarre") { o.surf = N.v; ote(i, N.n + 1); continue; }
    const x = (MATIERE_VOIX[o.el] || []).find(([, r]) => r.test(M[i])); if (x && !(M[i] === "terre" && !/^(en|de)$/.test(M[i - 1]))) { o.aspect = x[0]; ote(i, 1); continue; }
    if (o.el === "haie" && i === at + 1 && /^(de|d)$/.test(M[i]) && M[i + 1] && !nombreA(M, i + 1)) { M.splice(i, 2); i--; continue; } // « une haie de thuyas »
  }
}
// « au fond du jardin », « en haut à gauche », « dans un coin », « tout autour » : la place sur le terrain, sans autre repère.
function endroitTerrain(M, rang) {
  for (let i = 0; i < M.length; i++) {
    const m = M[i], du = (k) => (/^(du|de|d)$/.test(M[k] || "") ? (/^(la|l|mon|notre)$/.test(M[k + 1] || "") ? 2 : 1) : 0), lieu = (k) => { const n = du(k); return n && /^(jardin|potager|terrain|parcelle|plan)$/.test(M[k + n] || "") ? n + 1 : 0; };
    let v = "", n = 1;
    if (m === "fond" || m === "haut") v = "h"; else if (m === "bas" || m === "entree") v = "b"; else if (m === "gauche") v = "g"; else if (m === "droite") v = "d"; else if (/^(coin|angle)$/.test(m)) v = "c";
    else if (m === "autour") v = "t"; else if (/^(nord|sud|est|ouest)$/.test(m) && /^(au|a|l|plein|cote)$/.test(M[i - 1] || "")) v = { nord: "N", sud: "S", est: "E", ouest: "O" }[m];
    if (!v || rang(i) === undefined) continue;
    let a = i; while (/^(au|en|a|l|dans|un|le|la|tout|sur|vers|plein|cote|et)$/.test(M[a - 1] || "")) a--;
    if (a === i && v !== "c" && v !== "t") continue;
    n += lieu(i + 1); const o = rang(a); if (v === "t") { if (!/^(cloture|haie)$/.test(o.el || "")) continue; o.tour = true; } else if (v !== "c" || !o.vers) o.vers = ((o.vers || "") + v).slice(0, 3);
    M.splice(a, i + n - a); i = a - 1;
  }
}
const MOT_BAC = /^(planches?|bacs?|carres?|parcelles?)$/;
// Un rang (« la première », « deuxième », « dernière ») à partir de i → { v, n } ; v négatif : depuis la fin.
function ordinalA(M, i) {
  const m = M[i] || "", O = { premier: 1, premiere: 1, deuxieme: 2, second: 2, seconde: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, sixieme: 6, septieme: 7, huitieme: 8, neuvieme: 9, dixieme: 10, dernier: -1, derniere: -1 };
  if (m === "nieme") return { v: +M[i + 1], n: 2 };
  if (m === "avant" && /^derniere?$/.test(M[i + 1] || "")) return { v: -2, n: 2 };
  if (Object.hasOwn(O, m)) return { v: O[m], n: 1 };
  return /^\d+$/.test(m) && /^(ere?|eme|ieme|nde?|e)$/.test(M[i + 1] || "") ? { v: +m, n: 2 } : null;
}
/* Remplace dans M les planches désignées autrement que par leur nom par un repère « §@1 » (planche dite) ou « §=0 » (planche du plan) ;
   plusieurs : « §@0,@1 » ; « ! » à la fin : la quantité vaut pour chacune. C : toutes les créations dites. */
function lieuxDits(M, planches, C, retire) {
  const nom = (p) => mots(p.nom).map((m) => { const q = nombreA([m], 0); return q ? String(q.v) : singulier(m); }), num = (m) => { const q = nombreA([m], 0); return q ? String(q.v) : singulier(m); };
  const T = [...planches.map((p, i) => ({ r: "=" + i, bac: !!(p.bac || p.rond || /^bac/i.test(p.nom)), nom: nom(p) })), ...C.map((o, k) => ({ r: "@" + k, bac: !!(o.bac || o.rond), nom: o.numero ? nom({ nom: o.numero }) : [], neuf: true, el: o.el, tu: o.tu })).filter((x) => !x.el)];
  const neufs = T.filter((x) => x.neuf && !x.tu), parmi = (w) => { const L = neufs.length > 1 ? T.filter((x) => x.neuf) : T, f = !w ? L : L.filter((x) => x.bac === /^bac/.test(w)); return f.length ? f : L; };
  let cours = null; const vus = new Set(), voir = (x) => { cours = x; vus.add(x.r); };
  const parNom = (w, v) => T.find((x) => !x.tu && x.nom.length === 2 && x.nom[0] === singulier(w) && x.nom[1] === String(v)) || (neufs.length ? parmi(w).filter((x) => x.neuf)[v - 1] : null);
  for (let i = 0; i < M.length; i++) {
    if (M[i][0] === "@") { const x = T.find((y) => y.r === M[i]); if (x) { cours = parmi().length > 1 && x === neufs[0] ? null : x; if (cours) vus.add(x.r); } continue; }
    if (M[i][0] === "§") continue;
    const deja = T.filter((x) => !x.neuf && x.nom.length && x.nom.every((y, j) => M[i + j] !== undefined && num(M[i + j]) === y)).sort((a, b) => b.nom.length - a.nom.length)[0];
    if (deja && !/^planches$/.test(M[i])) { voir(deja); i += deja.nom.length - 1; continue; }
    const dans = /^(dans|sur|pour|a)$/.test(M[i - 1] || ""), w = (k) => (MOT_BAC.test(M[k] || "") ? M[k] : "");
    let j = i, L = null, tous = false, chaque = false; const article = /^(la|le|l|les|ma|mon|mes|cette|ce|une|un|des|toutes|tous|chacune?)$/.test(M[i]);
    if (/^(la|le|l|les|ma|mon|mes|cette|ce|une|un)$/.test(M[j])) j++;
    while (/^nouve/.test(M[j] || "")) j++;
    let q = ordinalA(M, j);
    if (q) { // « la première », « la deuxième et la troisième planche »
      const V = [q.v]; j += q.n; for (;;) { let k = j; if (M[k] === "et") k++; if (/^(la|le|dans|l)$/.test(M[k] || "")) k++; const r = k > j && ordinalA(M, k); if (!r) break; if (M[k - 1] === "dans") break; V.push(r.v); j = k + r.n; }
      while (/^nouve/.test(M[j] || "")) j++; const b = w(j); if (b) j++;
      if ((b || (dans && article)) && !/^(fois|annee|semaine|recolte|demande|chose)$/.test(M[j] || "")) { const P = parmi(b); const Q = P.filter((x) => !x.tu); L = V.map((v) => (v > 0 ? P[v - 1] : Q[Q.length + v])).filter((x) => x && !x.tu); }
    } else if (/^meme$/.test(M[j] || "") && (w(j + 1) || dans)) { j += w(j + 1) ? 2 : 1; L = cours ? [cours] : []; }
    else if ((/^(autre|suivante?|prochaine?)$/.test(M[j] || "") && (w(j + 1) || (dans && article))) || (w(j) && /^(suivante?|voisine|prochaine?|apres)$/.test(M[j + 1] === "d" ? M[j + 2] || "" : M[j + 1] || ""))) {
      const autre = M[j] === "autre", b = w(j) || w(j + 1); j += w(j) ? (M[j + 1] === "d" ? 3 : 2) : b ? 2 : 1;
      const P = parmi(b).filter((x) => !x.tu), k = P.indexOf(cours); L = [autre ? P.find((x, y) => y > k && !vus.has(x.r)) || P.find((x) => x !== cours && !vus.has(x.r)) || P.find((x) => x !== cours) : cours ? P[k + 1] : null].filter(Boolean);
      if (!L.length) { M.splice(i, j - i); i--; continue; } // on ne sait pas laquelle : l'appli prend la première qui a de la place
    } else if (w(j) && nombreA(M, j + 1) && !(nombreA(M, j + 1).n && legumeA(M, j + 1 + nombreA(M, j + 1).n) && !/s$/.test(M[j]))) { // « la planche 2 », « les planches 1, 2 et 4 », « planches 1 à 3 »
      const b = w(j), V = []; j++; let x = nombreA(M, j);
      if (/^(planches|bacs|carres)$/.test(b)) { for (;;) { V.push(x.v); j += x.n; const k = /^(et|a)$/.test(M[j] || "") ? j + 1 : j, y = nombreA(M, k); if (!y || legumeA(M, k + y.n) || LIENS.has(M[k + y.n] || "")) break; if (M[j] === "a") for (let v = x.v + 1; v < y.v; v++) V.push(v); j = k; x = y; } } else { V.push(x.v); j += x.n; }
      L = V.map((v) => parNom(b, v)).filter(Boolean); if (!L.length) continue;
    } else if (dans && /^(la|le)$/.test(M[i]) && nombreA(M, i + 1)) { const x = nombreA(M, i + 1), k = i + 1 + x.n; if (!GRAMMES[M[k]] && !/^(kilos?|rangs?|plants?|pieds?)$/.test(M[k] || "")) { const y = parNom("planche", x.v); if (y?.neuf) { L = [y]; j = k; } } }
    else if (w(j) && /^(du|au)$/.test(M[j + 1] || "") && /^(milieu|centre)$/.test(M[j + 2] || "")) { const P = parmi(w(j)); L = [P[Math.floor((P.length - 1) / 2)]].filter(Boolean); j += 3; }
    else if (!retire) { // plusieurs à la fois
      j = i; if (/^chaque$/.test(M[j]) && w(j + 1)) { j += 2; tous = chaque = true; } else if (/^chacune?$/.test(M[j]) && (dans || i === 0)) { j++; if (/^(de|d)$/.test(M[j] || "")) j += 2; tous = chaque = true; } else if (M[j] === "partout") { j++; tous = chaque = true; }
      else { if (/^(toutes|tous)$/.test(M[j])) j++; if (M[j] === "les" || M[j] === "mes" || M[j] === "ces") { j++; const x = nombreA(M, j); if (x) j += x.n; while (/^nouve/.test(M[j] || "")) j++; if (w(j)) { j++; tous = true; } else if (dans && x && (x.v === neufs.length || x.v === T.length) && !legumeA(M, j) && !LIENS.has(M[j] || "")) tous = true; } }
      if (tous) L = parmi(chaque || /^(planche|bac)/.test(M[j - 1]) ? w(j - 1) : "").filter((x) => !x.tu);
    }
    if (!L?.length) continue;
    while (/^(que|qu)$/.test(M[j] || "") && /\b(cree|creee|creees|crees|creer|faire|faites?|ajoute\w*)\b/.test(M.slice(j, j + 6).join(" "))) { let k = j; while (!/^(cree\w*|faire|faites?|ajoute\w*)$/.test(M[k])) k++; M.splice(j, k + 1 - j); }
    voir(L[L.length - 1]); for (const x of L) vus.add(x.r);
    M.splice(i, j - i, "§" + [...new Set(L.map((x) => x.r))].join(",") + (chaque ? "!" : ""));
  }
}
const lireLieu = (m, planches) => { const R = m.slice(1).replace("!", "").split(",").map((r) => (r[0] === "=" ? planches[+r.slice(1)].id : r)); return { planche: R[0], planches: R.length > 1 ? R : undefined, chaque: m.endsWith("!") || undefined, parmi: undefined, auto: undefined }; };
// Les façons de dire « annule »
const ANNULER_VOIX = /(?:\bnon[ ,]+)?(?:\bj['’ ])?(?:\bannul(?:e|es|er|ez|é|ée|ées)(?![a-zà-ÿ])|\b(?:laisse[rz]?|laissons) tomber\b|\boublie[rz]?\b(?! pas)|\b(?:reviens|revenir|retour|revient) en arri[eè]re\b|\bfinalement(?: non)?[ ,]+pas\b|\b(?:enl[eè]ve|retire|supprime|efface)[rz]?(?= (?:ça|cela)(?![a-zà-ÿ]))|\bje (?:me suis tromp[ée]e?|n['’ ]en veux plus|ne veux plus)\b)/i;
/* Après « annule » : quelles demandes ? Renvoie { vise, k } (k : mots lus) ; sans précision, la dernière. */
function aAnnuler(M, R, planches) {
  const vives = () => [...R.creees, ...R.actions].filter((x) => !x.tu).sort((x, y) => x.pos - y.pos), U = vives(), derniere = U[U.length - 1];
  const vide = /^(ca|cela|la|le|les|l|mes|mon|ma|de|des|d|du|et|ce|que|qui|ai|j|je|viens|dire|dit|demande|demandee?s?|chose|choses|action|actions|plantation|plantations|semis|creation|creations|commande|commandes|pour|concernant|tous|toutes|c|est|bon|moi|s|il|te|plait|en|fait|un|une|ajout|ajouts|derniere?s?ment|plants?|dans|sur|a|cote|tout)$/;
  const ids = (l) => l.filter((x) => !x.tu); let k = 0, vise = null, sauf = false, garde = null, lu = 0;
  const cible = (i) => { // une cible dite à partir de i → { l, n }
    if (M[i]?.[0] === "§") { const L = lireLieu(M[i], planches), P = L.planches || [L.planche]; return { n: 1, l: U.filter((x) => (R.creees.includes(x) ? !/^(pour|dans|sur)$/.test(M[i - 1] || "") && P.includes("@" + R.creees.indexOf(x)) : P.includes(x.planche))) }; }
    const O = ordinalA(M, i) || (/^derniere?s$/.test(M[i] || "") ? { v: -1, n: 1 } : null); if (O) { const x = nombreA(M, i + O.n); return { n: O.n + (x ? x.n : 0), l: [O.v > 0 ? U[O.v - 1] : U[U.length + O.v]].filter(Boolean) }; }
    const N = nombreA(M, i); if (N && /^(derniere?s?|premiere?s?)$/.test(M[i + N.n] || "")) return { n: N.n + 1, l: /^d/.test(M[i + N.n]) ? U.slice(-N.v) : U.slice(0, N.v) };
    if (N && legumeA(M, i + N.n)) i += N.n; const plus = N && legumeA(M, i) ? N.n : 0;
    const G = legumeA(M, i); if (G?.id) { let n = plus + G.n, l = U.filter((x) => x.id === G.id), j = i + G.n; if (/^(dans|de|sur|a)$/.test(M[j] || "") && M[j + 1]?.[0] === "§") { const L = lireLieu(M[j + 1], planches), P = L.planches || [L.planche]; const p = l.filter((x) => P.includes(x.planche)); l = p.length ? p : l; n += 2; } return { n, l }; }
    const E = elementVoixA(M, i); if (E) { const m = R.creees.filter((x) => !x.tu && x.el === E.t && (!E.a || x.aspect === E.a || /^(feuillu|arbuste|fruitier|bassin)$/.test(E.a)) && (!E.nom || x.nom === joliNom(E.nom))); return { n: E.n, l: /s$/.test(M[i]) && !/^(puits|buis|lilas|cassis)$/.test(M[i]) ? m : m.slice(-1) }; }
    if (/^(maisons?|planches?|bacs?|carres?)$/.test(M[i] || "")) { const rond = /^rond/.test(M[i + 1] || ""), b = /^bac/.test(M[i]), m = R.creees.filter((x) => !x.tu && !x.el && !!(x.bac || x.rond) === b && (!rond || x.rond)); return { n: rond || /^(sureleve|nouveau|nouvelle)/.test(M[i + 1] || "") ? 2 : 1, l: /s$/.test(M[i]) ? m : m.slice(-1) }; }
    return null;
  };
  for (;;) {
    let j = k; if (/^(sauf|excepte|hormis)$/.test(M[j] || "") && (vise || M[j - 1] === "tout")) { sauf = true; garde = []; vise ||= U; j++; }
    let tout = false; while (vide.test(M[j] || "") && !cible(j)) { if (M[j] === "tout") tout = true; j++; }
    if (tout && !cible(j)) { vise = U; lu = k = j; if (/^(sauf|excepte|hormis)$/.test(M[j] || "")) continue; break; }
    let c = cible(j); if (c && !c.l.length && !vise && !/^(la|le|les|l|mes|ma|mon)$/.test(M[j - 1] || "") && M[j][0] !== "§") c = null; // « annule, 4 laitues… » : on annule la dernière et on continue
    if (!c || (lu && !/^(et|puis|sauf|ainsi|ni)$/.test(M[k] || ""))) break;
    if (sauf) garde.push(...c.l); else vise = [...(vise || []), ...c.l]; lu = k = j + c.n;
  }
  if (!vise) { vise = derniere ? [derniere] : []; let j = 0; while (/^(ca|cela|la|le|c|est|bon|derniere?|demande|chose|action|ce|que|je|viens|de|dire|j|ai|dit)$/.test(M[j] || "")) j++; lu = j; }
  if (sauf) vise = vise.filter((x) => !garde.includes(x) && !(R.creees.includes(x) && garde.some((y) => y.planche === "@" + R.creees.indexOf(x))));
  return { vise: ids(vise), k: lu };
}
// Annule des demandes, avec ce qui va avec : un échange entier, les légumes dits pour une planche annulée.
function taireDemandes(R, vise) {
  for (const x of vise) {
    x.tu = true; if (x.grp || x.pour) for (const y of [...R.actions, ...R.creees]) if ((y.grp || y.pour) === (x.grp || x.pour)) y.tu = true;
    const c = R.creees.indexOf(x); if (c >= 0) for (const a of R.actions) if (a.planche === "@" + c) a.tu = true;
  }
}
/* Tout ce qui est dit d'une traite, avec les « annule » : { …comprendre } où chaque demande annulée porte tu: true. */
function comprendreTout(texte, planches, jour, objets) {
  const R = { actions: [], creees: [], inconnus: [], autres: [], refus: "" }, bouts = String(texte).replace(/\bje me suis tromp[a-zé]*[ ,.]*(?=(?:alors |donc |en fait |non |du coup )*(?:j['’ ]|t['’ ])?(?:annul|enl[eè]v|oubli|supprim|retir))/gi, " ").split(ANNULER_VOIX); let verbe = null;
  bouts.forEach((b, s) => {
    if (s) {
      const M = mots(b); lieuxDits(M, planches, R.creees, true); const { vise, k } = aAnnuler(M, R, planches);
      taireDemandes(R, vise); b = M.slice(k); if (/^(et|puis|mais|alors)$/.test(b[0] || "")) b.shift(); if (b.every((x) => LIENS.has(x) || VIDES.has(x) || x.length < 3)) b = [];
    }
    if (!(Array.isArray(b) ? b.length : b.trim())) return;
    const nA = R.actions.length, r = comprendre(b, planches, jour, objets, R.creees);
    for (const a of r.actions) {
      if (a.grp) a.grp += 100 * s; if (a.pour) a.pour += 100 * s;
      a.pos += 1e4 * s; if (!a.quoi && verbe) a.quoi = verbe; if (/^(pla|sem|prevu)$/.test(a.quoi)) verbe = a.quoi;
    }
    for (const o of r.creees) o.pos += 1e4 * s;
    for (const k of ["actions", "creees", "inconnus"]) R[k].push(...r[k]); R.autres.push(...(r.autres || [])); if (r.refus) R.refus = r.refus;
    // « enlève les tomates », « supprime la planche 3 » : si cela vient d'être dicté, c'est la demande qu'on annule
    for (const a of R.actions.slice(nA)) {
      const avant = R.actions.filter((x) => !x.tu && x !== a && x.pos < a.pos && /^(pla|sem|prevu)$/.test(x.quoi));
      if (a.quoi === "supp") { const n = a.els.filter((x) => x[0] === "@"); if (n.length) { taireDemandes(R, n.map((x) => R.creees[+x.slice(1)])); a.els = a.els.filter((x) => x[0] !== "@"); if (!a.els.length) a.fini = true; } }
      else if (a.quoi === "ote") {
        const l = avant.filter((x) => (a.tout ? a.planche : x.id === a.id) && (!a.planche || x.planche === a.planche)); if (!l.length) continue;
        const suite = R.actions.filter((x) => x.pour === a.grp);
        if (suite.length) for (const y of suite) { delete y.pour; const d = l[l.length - 1]; y.quoi = d.quoi; y.n ||= d.n; if (!y.n) delete y.n; for (const c of ["planche", "parmi"]) if (d[c]) y[c] ??= d[c]; }
        taireDemandes(R, l); a.fini = true;
      }
    }
    R.actions = R.actions.filter((a) => !a.fini);
  });
  return R;
}
