"use strict";
/* Comprendre ce qui est dit du plan : les éléments à créer (maison, serre, arbre…), les endroits (« la deuxième », « chaque planche »,
   « la suivante ») et ce qu'il faut annuler. Rien ici ne touche à la page. Chargé avant voix.js, dont il emploie les petites fonctions. */
const ELEMENTS_VOIX = [ // [type, aspect, mots, nom à garder : 1 = le mot dit]
  ["compost", "", "bac a compost|bac de compost|silo a compost|tas de compost|composteur|compost"], ["autre", "", "bac a sable|table de jardin|table de rempotage|table|salon de jardin|balancoire|trampoline|barbecue|ruche|hamac|portique|toboggan|fontaine|statue|garage|parking|voiture|etendoir|pergola|tonnelle|jacuzzi|spa|four a pain|four a pizza|toilettes seches|hotel a insectes|niche|clapier|brasero|cuisine d ete|panneau solaire", 1],
  ["maison", "", "maison|pavillon|habitation"], ["cabanon", "", "cabanon|cabane|abri de jardin|abri a outils|abri a velo|remise|chalet|abri"], ["serre", "", "serre tunnel|tunnel maraicher|tunnel de culture|serre"],
  ["terrasse", "", "terrasse|patio"], ["revetement", "", "revetement de sol|revetement au sol|revetement|sol"], ["revetement", "toile", "toile de paillage|toile tissee|bache tissee|toile hors sol|toile anti herbe|toile anti herbes|toile geotextile|geotextile"], ["revetement", "bacheverte", "bache verte|bache de couleur verte"], ["revetement", "bache", "bache d occultation|bache d ensilage|bache plastique|bache en plastique|bache noire|bache"], ["revetement", "paillage", "zone de paillage|zone de paillis|surface de paillage|paillage|paillis"], ["revetement", "herbe", "pelouse|gazon|zone d herbe|carre d herbe|coin d herbe"], ...["cailloux|galets", "gravier", "brf", "ecorces", "copeaux", "paille", "sable", "pouzzolane"].map((x) => ["revetement", { ecorces: "ecorce", copeaux: "ecorce" }[x] || x.split("|")[0], x.split("|").flatMap((y) => ["zone", "surface", "lit", "tapis", "sol", "coin"].flatMap((z) => [`${z} de ${y}`, `${z} d ${y}`])).join("|")]), ["allee", "", "allee|chemin|sentier|passage|passerelle"], ["haie", "", "haie"], ["cloture", "", "cloture|barriere"], ["cloture", "grillage", "grillage"], ["cloture", "rigide", "grillage rigide|panneau rigide|cloture rigide"], ["cloture", "panneau", "palissade|brise vue|panneau de bois"], ["cloture", "ganivelle", "ganivelle"], ["cloture", "mur", "muret|mur", 1],
  ["treillis", "pont", "treillispont"], ["treillis", "arche", "treillis en arche|treillis arche|treillage en arche|arche de jardin|arche a grimpante|arche"], ["treillis", "droit", "treillis droit|treillis|treillage"],
  ["portillon", "", "portillon|petit portail|porte de jardin|porte du jardin"], ["portail", "coulissant", "portail coulissant"], ["portail", "battant", "portail battant"], ["portail", "", "grand portail|portail"],
  ["poulailler", "", "poulailler|parc a poules|enclos a poules|enclos des poules|parc des poules"], ["eau", "", "recuperateur d eau de pluie|recuperateur d eau|recuperateur|recup d eau|cuve d eau|cuve a eau|cuve|citerne|tonneau|reserve d eau|bidon"],
  ["puits", "", "puit|puits|forage"], ["mare", "piscine", "piscine"], ["mare", "bassin", "bassin"], ["mare", "", "mare aux canards|mare|etang|point d eau naturel"], ["robinet", "", "robinet|point d eau|arrivee d eau|eau de ville"],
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
const MATIERE_VOIX = { maison: [["tuile", /^tuiles?$/], ["ardoise", /^ardoises?$/], ["plat", /^plat|^plate$/], ["brun", /^(brune?|bois)$/]], terrasse: [["pave", /^(paves?|pavage|pavee?)$/], ["dalles", /^(dalles?|carrelage|carrelee|dallee)$/], ["beton", /^(beton|ciment|betonnee)$/], ["gravier", /^(graviers?|gravillons?)$/], ["cailloux", /^(cailloux|caillou|galets?)$/], ["bois", /^(bois|lames?)$/], ["terre", /^terre$/], ["herbe", /^(herbe|gazon|pelouse)$/]], banc: [["bois", /^bois$/], ["pierre", /^pierres?$/], ["metal", /^(metal|fer|alu|aluminium|acier)$/]], vigne: [["noir", /^(noire?|rouge)$/], ["blanc", /^(blanc|blanche)$/]], eau: [["carree", /^(carree?|rectangulaire)$/], ["ronde", /^ronde?$/]] };
MATIERE_VOIX.portail = [["coulissant", /^coulissante?$/], ["battant", /^battants?$/]]; MATIERE_VOIX.cloture = [["grillage", /^grillagee?$/], ["lames", /^(occultante?|alu|aluminium|composite|lames?)$/], ["panneau", /^(bois|planches?)$/], ["mur", /^(pierres?|parpaings?|briques?|beton)$/], ["rigide", /^rigides?$/]]; MATIERE_VOIX.portillon = [["plein", /^pleine?$/], ["grille", /^grillagee?$/], ["bois", /^bois$/], ["metal", /^(metal|fer|alu|aluminium|acier)$/]];
MATIERE_VOIX.cabanon = [...MATIERE_VOIX.maison, ["tole", /^toles?$/]]; MATIERE_VOIX.allee = [...MATIERE_VOIX.terrasse, ["brf", /^brf$/], ["ecorce", /^(ecorces?|copeaux?)$/], ["sable", /^sable$/]];
const BORD_VOIX = /^bord(rondins|planches|parpaings|pierres|briques)$/; // un mot fabriqué par mots() (voix.js)
MATIERE_VOIX.revetement = [...MATIERE_VOIX.allee.filter(([a]) => !/^(dalles|pave|beton|bois)$/.test(a)), ["paille", /^(paille|foin)$/], ["pouzzolane", /^pouzzolane$/], ["ardoise", /^ardoises?$/], ["paillage", /^(paillage|paillis)$/], ["bache", /^baches?$/], ["toile", /^toiles?$/]];
const RONDS = new Set(["arbre", "arbuste", "puits", "robinet", "elec", "eau"]);
const MAUVAIS_GESTE = /^(supprim|enlev|retir|effac|vire|degag|elimin|ote|jet|arrach|abat|demol|demont|detrui|deterr|ras(e|er|ee)$|coup|vide|remplac|recolt|cueill|ramass|annul|deplac|arros|taill|tond|nettoy)/, BON_GESTE = /^(cree|crea|ajout|rajout|construi|fabriqu|fai[tsr]|mont|prepar|install|amenag|mis|met|mets|mettre|mettons|pos|plac|plant|repiqu|dessin|trac|implant|veux|voudr|aimer|faut|prevo|ai|avons|a|fera|ajoute)/;
/* Un élément à créer dit à partir de i : renvoie { de, n, nb, o } (les mots à remplacer), sinon null. suite : juste après une autre création. */
function elementNeufA(M, i, suite) {
  const e = elementVoixA(M, i); if (!e || (legumeA(M, i) && legumeA(M, i).n >= e.n)) return null;
  if (/^(paillage|bache|toile)/.test(e.a)) for (let k = i + e.n; k < M.length && M[k][0] !== "@" && !BON_GESTE.test(M[k]); k++) if ((/^(sur|dans|contre|pour)$/.test(M[k]) && !nombreA(M, k + 1)) || (k === i + e.n && /^(de|du|des)$/.test(M[k]) && M.slice(k + 1, k + 3).some((x) => /^(planches?|bacs?)$/.test(x)))) return null; // posé sur une culture : ce n'est pas un élément du plan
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
    if (o.el === "arbre" && u && /^(ans?|annees?)$/.test(u)) { while (/^(age|agee|a|ayant|plante|il|y)$/.test(M[i - 1]) && i - 1 > at) { M.splice(--i, 1); } o.age = Math.round(N.v); ote(i, N.n + 1); continue; }
    if (o.el === "poulailler" && u && /^(poules?|poulettes?|gallines?|cocottes?)$/.test(u)) { o.poules = Math.round(N.v); ote(i, N.n + 1); continue; }
    if (o.el === "poulailler" && /^coqs?$/.test(M[i])) { o.coq = true; ote(i, 1); continue; }
    if (o.el === "treillis" && /^entre[bp][c-n]+[bp][c-n]+$/.test(M[i])) { o.entre = M[i].slice(5).match(/[bp][c-n]+/g).map((q) => `${q[0] === "b" ? "bac" : "planche"} ${[...q.slice(1)].map((c) => "cdfghjklmn".indexOf(c)).join("")}`); ote(i, 1); continue; }
    if (o.el === "revetement" && BORD_VOIX.test(M[i])) { o.bord = M[i].slice(4); ote(i, 1); continue; }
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
/* « Supprime le bac 14, 15 16 » : la dictée oublie les virgules et les « et ». Un nombre continue la liste
   s'il n'annonce pas autre chose (« 2 laitues », « 3 m », « deux planches »). */
const finListe = (M, k) => !legumeA(M, k) && !/^(m|metres?|cm|centimetres?|kg|kilos?|g|grammes?|litres?|rangs?|plants?|pieds?|poules?|autres?|ans?|jours?|semaines?|nouve\w*|planches?|bacs?|carres?|petite?s?|grande?s?|sur|par|fois)$/.test(M[k] || "") && !elementVoixA(M, k);
const oteAvant = (M, i) => { for (let k = i - 1; k >= 0; k--) { if (OTER.test(M[k]) || VIDER.test(M[k])) return true; if (BON_GESTE.test(M[k]) && !/^(j|ai|je|avons|faut|veux)$/.test(M[k])) return false; } return false; };
/* Les planches d'une serre, dites d'un coup : « dans la serre, deux planches de 5 m sur 80 le long des murs, une au milieu et une au fond ».
   Retire ces mots de M, y laisse « @n » et ajoute à C une planche par planche : { dans, ds: place dans la serre, l, w }.
   ds : c (un grand côté), g d h b (ce côté-là), m (milieu), f (au bout, en travers), e (l'autre bout), "" (l'appli choisit). */
const SERRE_NOM = /^(planches?|bacs?|rangees?|lignes?)$/, SERRE_MOTS = /^(je|j|il|me|moi|nous|on|y|la|le|les|l|un|une|de|d|du|des|dans|dedans|sous|a|au|aux|en|et|avec|puis|aussi|dont|chacune?|meme|taille|autres?|chaque|cotes?|murs?|bords?|parois?|longs?|longues?|longueur|larges?|largeur|gauche|droite|droit|haut|bas|milieu|centre|fond|bouts?|extremites?|entree|porte|travers|rangees?|lignes?|planches?|bacs?|serre|m|metres?|cm|centimetres?|sur|par|fois|fait|fasse|fassent|font|qui|que|soit|environ|toute?|petite?s?|grande?s?|juste|contre|interieur|ma|notre|remplis|remplir|rempli[ts]?|remplisse[sz]?|veux|voudrais|aimerais|souhaite|faut|faudrait|avoir|ai|plac\w*|dispos\w*|repart\w*)$/;
function planchesSerre(M, C, reperes) {
  const bon = (i) => i >= 0 && i < M.length && (SERRE_MOTS.test(M[i]) || CREER.test(M[i]) || !!nombreA(M, i)); let r = -1, nr = 0;
  for (let i = 0; i < M.length && r < 0; i++) if (/^(dans|sous|de)$/.test(M[i])) { const k = /^(la|ma|notre|cette)$/.test(M[i + 1] || "") ? i + 2 : M[i] === "sous" ? i + 1 : -1; if (k > 0 && M[k] === "serre" && (M[i] !== "de" || /^(cotes?|murs?|bouts?|interieur|fond|milieu|bords?|long)$/.test(M[i - 1] || ""))) { r = i; nr = k + 1 - i; } } else if (M[i] === "dedans" && M.includes("serre")) { r = i; nr = 1; }
  if (r < 0) { const i = M.findIndex((m) => /^rempli/.test(m)); if (i >= 0 && /^(la|ma)$/.test(M[i + 1] || "") && M[i + 2] === "serre") { r = i + 1; nr = 2; } } if (r < 0) return;
  let a = r, z = r + nr; while (bon(a - 1) && !(M[r] === "dedans" && (M[a - 1] === "avec" || M[a - 1] === "serre"))) a--; while (bon(z)) z++;
  const num = (i, j) => { for (; i < j; i++) if (/^(planches?|bacs?)$/.test(M[i]) && nombreA(M, i + 1) && !/^(m|metres?|cm|sur|par|fois|centimetres?)$/.test(M[i + 1 + nombreA(M, i + 1).n] || "") && !SERRE_NOM.test(M[i + 1 + nombreA(M, i + 1).n] || "") && /^\d/.test(M[i + 1])) return true; return false; };
  if (num(r + nr, z + 1)) z = r + nr; // « à côté de la planche 1 » : un repère, lu plus loin
  if (oteAvant(M, a) || num(a, r)) { let k = r - 1; while (k > a && !CREER.test(M[k])) k--; if (k > a) a = k; } // « supprime la planche 1 et ajoute deux planches dans la serre »
  if ((oteAvant(M, a) && !CREER.test(M[a])) || M.slice(0, a).some((m) => /^(deplac|decal|tourn|recolt|cueill|arros)/.test(m)) && !CREER.test(M[a])) return;
  const utile = (m) => /^(planches?|bacs?|rangees?|lignes?|cotes?|murs?|bords?|parois?|gauche|droite|haut|bas|milieu|centre|fond|bouts?|extremites?|entree|porte|travers|serre|dedans|m|metres?|cm|centimetres?|larges?|largeur|longs?|longueur|chacune?|taille)$/.test(m) || /^\d/.test(m); while (z > r + nr && !(utile(M[z - 1]) && !(/^\d/.test(M[z - 1]) && !/^(sur|par|fois)$/.test(M[z - 2] || "")))) z--;
  if (/^(de|d)$/.test(M[z] || "") && legumeA(M, z + 1)) return; if (legumeA(M, z)) return;
  while (a < r && !(CREER.test(M[a]) || /^(rempli|plac|dispos|repart|veux|voudrais|aimerais|souhaite|faut|faudrait|un$|une$|des$|chaque$)/.test(M[a]) || nombreA(M, a))) a++;
  const T = [...M.slice(a, r), ...(M[r - 1] && /^(cotes?|murs?|bouts?|fond|milieu|bords?|long)$/.test(M[r - 1]) ? [] : ["|"]), ...M.slice(r + nr, z)], G = [], tout = T.some((m) => /^rempli/.test(m)); let c = null, attend = "", dont = false;
  if (T.some((m, i) => /^(planches?|bacs?)$/.test(m) && nombreA(T, i + 1) && /^\d+$/.test(T[i + 1]) && !/^(m|metres?|cm|sur|par|fois|centimetres?)$/.test(T[i + 2] || ""))) return; // « la planche 1 » : une planche qui existe
  const place = (p) => { if (!c || (c.ds && c.fini)) attend += p; else c.ds += p; }, groupe = (n, bac) => { c = { n, ds: attend, bac, dont, D: [], deux: false }; attend = ""; dont = false; G.push(c); };
  for (let i = 0; i < T.length; i++) {
    const m = T[i], x = mesureA(T, i), u = T[i + (x?.n || 0)] === "de" ? i + x?.n + 1 : i + (x?.n || 0);
    if (x && c && (!x.nu || /^(sur|par|fois)$/.test(T[i - 1] || "") || /^(sur|par|fois|large|largeur)$/.test(T[u] || "")) && !SERRE_NOM.test(T[i + x.n] || "")) { const t = /^(larges?|largeur)$/.test(T[u] || "") ? "w" : /^(longs?|longueur)$/.test(T[u] || "") ? "l" : ""; if (t) c[t] = x.cm; else c.D.push(x.cm); i = t ? u : i + x.n - 1; continue; }
    const q = nombreA(T, i), des = m === "des" || m === "les"; if (q || des) {
      let k = i + (q ? q.n : 1); while (/^(petite?s?|grande?s?|autres?|longues?|belles?)$/.test(T[k] || "")) k++;
      if (SERRE_NOM.test(T[k] || "")) { if (m === "les") return; const bac = /^bac/.test(T[k]); if (/^(rangee|ligne)/.test(T[k]) && T[k + 1] === "de" && SERRE_NOM.test(T[k + 2] || "")) k += 2; groupe(q ? q.v : 0, bac); i = k; continue; }
      if (/^(cotes?|murs?|bords?|parois?|longs?|bouts?|extremites?)$/.test(T[k] || "")) { if (q && q.v > 1 && c) c.deux = true; i = k - 1; continue; }
      if (q && c) { groupe(q.v, c.bac); i = k - 1; continue; } if (q) return; continue;
    }
    if (m === "dont") { dont = true; if (c) c.fini = true; } else if (m === "et" || m === "|" || m === "puis") { if (c) c.fini = true; if (m === "|" && c && !c.ds) c.fini = false; }
    else if (m === "chaque") { if (c) c.deux = true; else attend += "2"; }
    else if (/^(cotes?|murs?|bords?|parois?)$/.test(m) || (m === "long" && /^(de|du|des|d)$/.test(T[i + 1] || ""))) place("c"); else if (/^(gauche|droite|haut|bas)$/.test(m)) place(m[0]); else if (/^(milieu|centre)$/.test(m)) place("m"); else if (/^(fond|bouts?|extremites?|travers)$/.test(m)) place("f"); else if (/^(entree|porte)$/.test(m)) place("e");
  }
  if (!G.length && tout) groupe(0, false); if (attend && c && !c.ds) c.ds = attend; if (!G.length) return;
  for (const g of G) { if (/2/.test(g.ds)) { g.deux = true; g.ds = g.ds.replace("2", ""); } const [d1, d2] = g.D; if (d2) { g.l ??= Math.max(d1, d2); g.w ??= Math.min(d1, d2); } else if (d1) { if (d1 >= 150) g.l ??= d1; else g.w ??= d1; } if (g.deux && g.n === 1) g.n = 2; }
  // « quatre planches : deux le long des côtés, une au milieu et une au fond » : le premier nombre est le total
  const [t, ...R] = G, s = R.reduce((n, g) => n + g.n, 0); if (R.length && !t.ds && (s === t.n || !t.n)) { G.shift(); for (const g of R) { g.l ??= t.l; g.w ??= t.w; } } else for (let i = 1; i < G.length; i++) if (G[i].dont || (i > 1 && G[1].dont)) { t.n = Math.max(0, t.n - G[i].n); G[i].l ??= t.l; G[i].w ??= t.w; if (!t.n) t.vide = true; }
  const K = []; for (const g of G) { if (g.vide) continue; const n = g.n || Math.max(1, reperes.find((p) => p.rangs)?.rangs || 2), ou = /[fe]/.test(g.ds) ? (/e/.test(g.ds) ? "e" : "f") + (/[gdhb]/.exec(g.ds)?.[0] || "") : /m/.test(g.ds) ? "m" : n > 1 && /[cgdhb]/.test(g.ds) ? "c" : /[gdhb]/.exec(g.ds)?.[0] || (/c/.test(g.ds) ? "c" : ""); for (let i = 0; i < Math.min(12, n) && C.length < 12; i++) { K.push("@" + C.length); C.push({ dans: true, ds: ou, ...(g.l ? { l: g.l } : {}), ...(g.w ? { w: g.w } : {}), ...(g.bac ? { bac: true } : {}) }); } }
  M.splice(a, z - a, ...K);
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
  const neufs = T.filter((x) => x.neuf && !x.tu), parmi = (w) => { const rec = T.filter((x) => !x.neuf && DEVOIX.recentes.includes(planches[+x.r.slice(1)]?.id)), L = neufs.length > 1 ? T.filter((x) => x.neuf) : !neufs.length && rec.length > 1 ? rec : T, f = !w ? L : L.filter((x) => x.bac === /^bac/.test(w)); return f.length ? f : L; };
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
      if ((b || (article && (dans || (retire && i && (OTER.test(M[i - 1]) || M[i - 1] === "et"))))) && !/^(fois|annee|semaine|recolte|demande|chose)$/.test(M[j] || "")) { const P = parmi(b); const Q = P.filter((x) => !x.tu); L = V.map((v) => (v > 0 ? P[v - 1] : Q[Q.length + v])).filter((x) => x && !x.tu); }
    } else if (/^meme$/.test(M[j] || "") && (w(j + 1) || dans)) { j += w(j + 1) ? 2 : 1; L = cours ? [cours] : []; }
    else if ((/^(autre|suivante?|prochaine?)$/.test(M[j] || "") && (w(j + 1) || (dans && article))) || (w(j) && /^(suivante?|voisine|prochaine?|apres)$/.test(M[j + 1] === "d" ? M[j + 2] || "" : M[j + 1] || ""))) {
      const autre = M[j] === "autre", b = w(j) || w(j + 1); j += w(j) ? (M[j + 1] === "d" ? 3 : 2) : b ? 2 : 1;
      const P = parmi(b).filter((x) => !x.tu), k = P.indexOf(cours); L = [autre ? P.find((x, y) => y > k && !vus.has(x.r)) || P.find((x) => x !== cours && !vus.has(x.r)) || P.find((x) => x !== cours) : cours ? P[k + 1] : null].filter(Boolean);
      if (!L.length) { M.splice(i, j - i); i--; continue; } // on ne sait pas laquelle : l'appli prend la première qui a de la place
    } else if (w(j) && nombreA(M, j + 1) && !(nombreA(M, j + 1).n && legumeA(M, j + 1 + nombreA(M, j + 1).n) && !/s$/.test(M[j]))) { // « la planche 2 », « les planches 1, 2 et 4 », « planches 1 à 3 »
      const b = w(j), V = []; j++; let x = nombreA(M, j);
      if (/^(planches|bacs|carres)$/.test(b) || oteAvant(M, i)) { for (;;) { V.push(x.v); j += x.n; let k = /^(et|a|au)$/.test(M[j] || "") ? j + 1 : j; if (/^(la|le)$/.test(M[k] || "")) k++; const y = nombreA(M, k); if (!y || !finListe(M, k + y.n) || (LIENS.has(M[k + y.n] || "") && !(/^(la|le)$/.test(M[k + y.n]) && nombreA(M, k + y.n + 1)) && !oteAvant(M, i))) break; if (/^au?$/.test(M[j] || "")) for (let v = x.v + 1; v < y.v; v++) V.push(v); j = k; x = y; } } else { V.push(x.v); j += x.n; }
      L = V.map((v) => parNom(b, v)).filter(Boolean); if (!L.length) continue;
    } else if (/^(la|le|les)$/.test(M[i]) && i && OTER.test(M[i - 1]) && nombreA(M, i + 1) && finListe(M, i + 1 + nombreA(M, i + 1).n)) { // « enlève la 1, la 2 et la 3 »
      const V = [], b = M[i] === "le" ? "bac" : "planche"; j = i + 1; let x = nombreA(M, j); for (;;) { V.push(x.v); j += x.n; let k = /^(et|a|au)$/.test(M[j] || "") ? j + 1 : j; if (/^(la|le)$/.test(M[k] || "")) k++; const y = nombreA(M, k); if (!y || !finListe(M, k + y.n)) break; if (/^au?$/.test(M[j] || "")) for (let v = x.v + 1; v < y.v; v++) V.push(v); j = k; x = y; }
      L = V.map((v) => parNom(b, v) || parNom(b === "bac" ? "planche" : "bac", v)).filter(Boolean); if (!L.length) continue;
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
  const vide = /^(ca|cela|la|le|les|l|mes|mon|ma|de|des|d|du|et|ce|que|qui|ai|j|je|viens|dire|dit|demande|demandee?s?|chose|choses|action|actions|plantation|plantations|semis|creation|creations|commande|commandes|pour|concernant|tous|toutes|c|est|bon|moi|s|il|te|plait|en|fait|un|une|ajout|ajouts|derniere?s?ment|plants?|dans|sur|a|cote|tout|tailles?|dimensions?|longueur|largeur|changements?|reglages?|deplacements?)$/;
  const ids = (l) => l.filter((x) => !x.tu); let k = 0, vise = null, sauf = false, garde = null, lu = 0;
  const cible = (i) => { // une cible dite à partir de i → { l, n }
    if (M[i]?.[0] === "§") { const L = lireLieu(M[i], planches), P = L.planches || [L.planche]; return { n: 1, l: U.filter((x) => (R.creees.includes(x) ? !/^(pour|dans|sur)$/.test(M[i - 1] || "") && P.includes("@" + R.creees.indexOf(x)) : P.includes(x.planche) || x.els?.some((y) => P.includes(y)))) }; }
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
    const c = R.creees.indexOf(x); if (c >= 0) for (const a of R.actions) if (a.planche === "@" + c || a.els?.[0] === "@" + c) a.tu = true;
  }
}
/* ---------- Régler ce qui existe, ou ce qui vient d'être dit ----------
   « la première fait 3 m sur 1 », « agrandis la planche 2 de 50 cm », « déplace le bac contre la maison », « renomme… », « tourne… ».
   Donne des actions { quoi: "regle", els: [id ou "@k"], set }. set : { l, w, dl, dw, fl, fw (fois), surf, prof, genre, rond, serre, aspect,
   litres, poules, pp (poules en plus), coq, nom, tourne, sens, bouge: { pres, cote, vers, centre, dx (h b g d), cm }, echange } */
const DEVOIX = { recentes: [], choisie: "" }; // les planches créées à la dictée d'avant ; l'élément choisi sur le plan
const ARTICLE = /^(la|le|l|les|ma|mon|mes|cette|cet|ce|ces|notre|nos)$/, NOUVEAU = /^nouve(au|aux|lles?)$/;
const motsRang = (t) => mots(t.replace(/(premi[eè]re?|deuxi[eè]me|seconde?|troisi[eè]me|quatri[eè]me|cinqui[eè]me|sixi[eè]me|septi[eè]me|huiti[eè]me|neuvi[eè]me|dixi[eè]me)\s+(planche|bac|carr[ée])(?![a-zà-ÿ])/gi, (_, o, p) => { const x = o.toLowerCase(); return `nieme ${x.startsWith("si") ? 6 : x.startsWith("sep") ? 7 : { p: 1, d: x.startsWith("di") ? 10 : 2, s: 2, t: 3, q: 4, c: 5, h: 8, n: 9 }[x[0]]} ${p}`; }));
const sansRang = (M) => { for (let i = 0; i < M.length; i++) if (M[i] === "nieme" && M[i + 2]) M.splice(i, 3, M[i + 2], M[i + 1]); return M; };
const pluriel = (m) => /s$|x$/.test(m) && !/^(puits|buis|lilas|cassis)$/.test(m);

// Ce que voit une phrase : T = toutes les cibles possibles, dans l'ordre.
// Un réglage simple d'une chose qu'on vient de dire rejoint sa création : une seule ligne, posée d'emblée à la bonne taille.
function fondreReglages(R, objets) {
  const lourds = new Set();
  R.actions = R.actions.filter((a) => {
    if (a.quoi !== "regle") return true;
    const r = a.els[0], o = r[0] === "@" ? R.creees[+r.slice(1)] : null, s = a.set, t = o ? o.el : objets.find((x) => x.id === r)?.type;
    if (s.matiere) { const m = (MATIERE_VOIX[t] || []).find(([, x]) => x.test(s.matiere)); if (m) s.aspect = m[0]; else R.inconnus.push("en " + s.matiere); delete s.matiere; if (!Object.keys(s).length) return false; }
    if (s.bord && t !== "revetement") { R.inconnus.push("contour en " + s.bord); delete s.bord; if (!Object.keys(s).length) return false; }
    const B = s.bouge, simple = Object.keys(s).every((k) => /^(l|w|prof|nom|aspect|bord|litres|poules|coq|serre|age|bouge)$/.test(k)) && !(B && (B.dx || B.centre || B.dans));
    if (!o || a.tu || o.tu || !simple || lourds.has(r)) { lourds.add(r); return true; }
    const rond = o.rond || RONDS.has(o.el); for (const k of ["l", "w", "prof", "aspect", "bord", "litres", "poules", "coq", "serre", "age"]) if (s[k] !== undefined) o[k] = s[k]; if (rond && (s.l || s.w)) o.l = o.w = s.l || s.w;
    if (s.nom) { if (o.el) o.nom = s.nom; else o.nomme = s.nom; }
    if (B) { delete o.pres; delete o.presN; delete o.cote; delete o.vers; if (B.pres) { if (B.pres[0] === "@") o.presN = +B.pres.slice(1); else o.pres = B.pres; if (B.cote) o.cote = B.cote; } else o.vers = B.vers; }
    return false;
  });
}
function vueVoix(planches, objets, C, mem) {
  const val = (m) => { const q = nombreA([m], 0); return q ? String(q.v) : singulier(m); }, nom = (x) => mots(x).map(val);
  const T = [...planches.map((p) => ({ r: p.id, pl: true, bac: !!(p.bac || p.rond), rond: !!p.rond, noms: [nom(p.nom)] })),
    ...objets.filter((o) => !planches.some((p) => p.id === o.id)).map((o) => ({ r: o.id, noms: o.noms.map(nom).filter((n) => n.length), o })),
    ...C.map((o, k) => ({ r: "@" + k, neuf: true, tu: o.tu, pl: !o.el, bac: !!(o.bac || o.rond), rond: !!o.rond, el: o.el, aspect: o.aspect, nomDit: o.nom, noms: o.numero && !o.el ? [nom(o.numero)] : [], lot: o.lot })).filter((x) => x.el !== "terrain")].filter((x) => !x.tu);
  const pls = T.filter((x) => x.pl), neufs = pls.filter((x) => x.neuf), rec = pls.filter((x) => DEVOIX.recentes.includes(x.r)), portee = neufs.length > 1 ? neufs : !neufs.length && rec.length > 1 ? rec : pls;
  return { T, pls, neufs, portee, val, mem, C, taillees: neufs.length > 0 && neufs.every((x) => C[+x.r.slice(1)].l) };
}
/* Une cible à partir de i : { n, trouve(V) → [refs], plusieurs, el }. La lecture ne dépend que des mots ; trouve cherche ensuite de quoi on parle. */
function cibleA(M, i, V0, seule) {
  const genreMot = (w) => (l) => { const f = l.filter((x) => (w.startsWith("bac") ? x.bac : true)); return f.length ? f : l; }, noms = (V, w) => V.pls.filter((x) => !w || (w.startsWith("bac") ? x.bac : !x.bac)), un = (x) => (x ? [x] : []);
  let r = null, j = i; const m = M[i]; if (!m) return null;
  // élément nommé (« la maison », « le carré du fond ») ou d'un type (« le pommier »)
  const nommeA = (k) => { let n = 0; for (const x of V0.T) for (const N of x.noms) if (N.length > n && N.every((y, z) => M[k + z] !== undefined && V0.val(M[k + z]) === y)) n = N.length; const e = elementVoixA(M, k); if (e && e.n > n && !(legumeA(M, k) && legumeA(M, k).n >= e.n)) n = e.n; if (!n || (legumeA(M, k) && legumeA(M, k).n >= n && !V0.T.some((x) => x.noms.some((N) => N.length === n && N.every((y, z) => V0.val(M[k + z]) === y))))) return null; const D = M.slice(k, k + n); return { n, e, tous: (V) => { const a = V.T.filter((x) => x.noms.some((N) => N.length === n && N.every((y, z) => V.val(D[z]) === y))); return [...a, ...(e ? V.T.filter((x) => x.el === e.t && !a.includes(x) && (!e.nom || x.nomDit === joliNom(e.nom)) && (!e.a || e.a === x.aspect || /^(feuillu|arbuste|fruitier|bassin)$/.test(e.a))) : [])]; } }; };
  const parNum = (V, w, v) => V.pls.find((x) => x.noms[0]?.length === 2 && x.noms[0][0] === singulier(w) && x.noms[0][1] === String(v)) || (V.neufs.length > 1 ? V.neufs[v - 1] : null);
  const rang = (V, L, v) => (v < 0 ? L[L.length + v] : (L === V.pls && L.find((x) => x.noms[0]?.length === 2 && x.noms[0][1] === String(v))) || L[v - 1]);
  if (/^(elle|il|celle|celui)$/.test(m) && (V0.mem.cours || V0.mem.dite || DEVOIX.choisie) && !(V0.C.length && !V0.mem.cours && !V0.mem.dite)) { const d = V0.mem.cours ? null : V0.mem.dite; j++; if (/^(ci|la)$/.test(M[j] || "") && /^ce/.test(m)) j++; r = { trouve: (V) => (d ? d.trouve(V) : V.mem.cours || V.T.filter((x) => x.r === DEVOIX.choisie)) }; }
  else if (/^(elles|ils)$/.test(m)) { j++; r = { plusieurs: true, trouve: (V) => (V.mem.cours?.length > 1 ? V.mem.cours : V.neufs.length > 1 ? V.neufs.map((x) => x.r) : V.mem.cours || []) }; }
  else {
    let tous = false; if (/^(toutes|tous|chaque|chacune?)$/.test(m)) { tous = true; j++; if (/^chacun/.test(m)) { if (/^(de|des)$/.test(M[j] || "")) j++; r = { trouve: (V) => V.portee }; } }
    const art = ARTICLE.test(M[j] || ""), ap = art || tous, plur = /^(les|mes|ces|nos)$/.test(M[j] || ""); if (art) j++;
    if (r) { if (MOT_BAC.test(M[j] || "")) j++; }
    else {
      let nb = null; if (plur) { nb = nombreA(M, j); if (nb) j += nb.n; }
      let neuve = false, autres = false; while (NOUVEAU.test(M[j] || "") || (plur && M[j] === "autres")) { if (M[j] === "autres") autres = true; else neuve = true; j++; if (plur && !nb && (nb = nombreA(M, j))) j += nb.n; }
      const bout = plur && /^(premieres?|dernieres?|premiers|derniers)$/.test(M[j] || "") ? M[j++][0] : "";
      const O = !plur && ap ? ordinalA(M, j) : M[j] === "nieme" ? ordinalA(M, j) : null;
      if (O) {
        j += O.n; const L = [O.v]; let k = j; while (NOUVEAU.test(M[k] || "")) k++; const w = MOT_BAC.test(M[k] || "") ? M[k] : "", e = !w && nommeA(k); if (w || e) j = k + (w ? 1 : e.n);
        r = { trouve: (V) => un(rang(V, e ? e.tous(V) : genreMot(w)(neuve ? V.neufs : V.portee), L[0])), dit: "la " + (O.v < 0 ? "dernière" : O.v === 1 ? "première" : O.v + "e") };
      } else if (plur && (nb || autres || bout) && !MOT_BAC.test(M[j] || "") && !nommeA(j)) {
        const N = nb?.v; r = { plusieurs: true, trouve: (V) => { let L = V.portee; if (autres) L = L.filter((x) => !V.mem.vus.has(x.r)); return bout === "p" ? L.slice(0, N || 1) : bout === "d" ? L.slice(-(N || 1)) : N && L.length !== N && !autres ? V.pls.length === N ? V.pls : L.slice(-N) : L; } };
      } else if (MOT_BAC.test(M[j] || "") && (ap || (nombreA(M, j + 1) && !nombreA(M, i - 1))) && !(V0.T.some((x) => x.noms.some((N) => N.length > 2 && N.every((y, z) => M[j + z] !== undefined && V0.val(M[j + z]) === y))))) {
        const w = M[j++]; let rond = false; if (/^ronde?s?$/.test(M[j] || "")) { rond = true; j++; } if (/^(sureleves?|potagers?)$/.test(M[j] || "")) j++;
        const V1 = []; let x = nombreA(M, j);
        if (x && !legumeA(M, j + x.n) && !/^(m|metres?|cm|centimetres?|kg|kilos?)$/.test(M[j + x.n] || "")) {
          for (;;) { V1.push(x.v); j += x.n; const k = /^(et|a|au)$/.test(M[j] || "") ? j + 1 : j, y = nombreA(M, k); if (!y || /^(m|metres?|cm|centimetres?|metrecarre|fois|sur|par)$/.test(M[k + y.n] || "") || (k === j && !pluriel(w)) || (M[j] === "a" && !pluriel(w))) break; if (/^au?$/.test(M[j] || "")) for (let v = x.v + 1; v < y.v; v++) V1.push(v); j = k; x = y; }
          r = { plusieurs: V1.length > 1, trouve: (V) => V1.map((v) => parNum(V, w, v)).filter(Boolean), dit: `${singulier(w)} ${V1.join(", ")}` };
        } else if (tous || plur) r = { plusieurs: true, trouve: (V) => { let L = genreMot(w)(neuve ? V.neufs : tous && !V.neufs.length ? V.pls : V.portee); if (autres) L = L.filter((y) => !V.mem.vus.has(y.r)); return bout === "p" ? L.slice(0, nb?.v || 1) : bout === "d" ? L.slice(-(nb?.v || 1)) : nb && nb.v < L.length ? L.slice(-nb.v) : L; } };
        else r = { trouve: (V) => { let L = V.pls; if (rond) L = L.filter((y) => y.rond); else if (noms(V, w).length) L = noms(V, w); const c = L.filter((y) => V.mem.cours?.includes(y.r)), d = L.find((y) => y.r === DEVOIX.choisie); return c.length ? c : V.neufs.some((y) => L.includes(y)) ? un(L.filter((y) => y.neuf).pop()) : d ? [d] : L.length === 1 ? L : []; }, dit: `quelle ${w}` };
      } else {
        const e = nommeA(j); if (!e || (!ap && !V0.T.some((x) => x.noms.some((N) => N.length === e.n && N.length > 1 && N.every((y, z) => V0.val(M[j + z]) === y))))) return null; const p = pluriel(M[j]) || tous; j += e.n; const nu = !p && nombreA(M, j), k = nu && !/^(m|metres?|cm|centimetres?|metrecarre|litres?|l|poules?|ans?|annees?|fois|sur|par)$/.test(M[j + nu.n] || "") ? nu : null; if (k) j += k.n;
        r = { plusieurs: p, el: e.e, trouve: (V) => { const L = e.tous(V), d = L.find((x) => x.r === DEVOIX.choisie || V.mem.cours?.includes(x.r)); return p ? L : k ? un(L[k.v - 1]) : d ? [d] : un(L[L.length - 1]); }, dit: M.slice(j - e.n, j).join(" ") };
      }
    }
  }
  if (!r) return null;
  const f = r.trouve; r.trouve = (V) => [...new Set((f(V) || []).map((x) => x.r || x))]; r.n = j - i;
  if (!seule) for (;;) { // « la première et la deuxième »
    let k = i + r.n; if (M[k] === "ainsi") k += 2; else if (M[k] === "et") k++; if (!/^(la|le|l|ma|mon|nieme|planche|bac)$/.test(M[k] || "")) break; const s = cibleA(M, k, V0, true); if (!s || s.plusieurs) break;
    const a = r.trouve; r = { ...r, el: null, plusieurs: true, n: k + s.n - i, trouve: (V) => { const A = a(V), g = V.mem.cours; V.mem.cours = A; const B = s.trouve(V); V.mem.cours = g; return [...new Set([...A, ...B])]; } };
  }
  return r;
}
const V_FAIRE = /^(cree\w*|creation|ajout(e\w*|ons)|rajout(e\w*|ons)|construi\w*|fabriqu\w*|installe\w*|plante\w*|seme\w*|repiqu\w*)$/;
const REMPLIT = /^(environ|peu|pres|a|de|d|en|du|des|la|le|les|sa|ses|son|taille|tailles|dimensions?|format|forme|je|tu|on|veux|voudrais|aimerais|aimerai|voudrai|faut|faudrait|faudra|que|qu|qui|elle|elles|il|ils|ca|c|cest|et|est|sont|soit|soient|etre|sera|seront|serait|fait|font|fais|fasse|fassent|faire|fera|feront|faisait|mesure|mesurent|mesurer|mesurera|mesurant|aura|auront|avoir|ait|ont|as|doit|doivent|devra|devrait|devraient|va|vont|passe|passent|devient|deviennent|donc|alors|bien|juste|maintenant|plutot|finalement|jusqu|avec|pour|y|me|moi|s|ne|mettre|mets|met|au|total|tout|toutes|tous|chacune?|large|larges|longues?)$/;
// Taille à partir de k : { n, set } ; hint : ce qui est réglé (« la largeur de… ») ; signe : verbe qui agrandit (1) ou réduit (-1).
function tailleA(M, k, { hint = "", signe = 0, large = false, rel = false } = {}) {
  const set = {}; let j = k, fin = k, lib = 0, paire = false, unite = false;
  const role = (x) => (/^larg/.test(x || "") ? "w" : /^(long|longueur)/.test(x || "") ? "l" : /^(diametre|cote)$/.test(x || "") ? "c" : /^(haut|hauteur|prof)/.test(x || "") ? "p" : ""), mettre = (r, cm) => { if (r === "c") set.l = set.w = cm; else if (r === "p") set.prof = Math.max(5, Math.min(200, Math.round(cm))); else if (r) set[r] = cm; };
  if (hint) lib = 0;
  for (;;) {
    let s = j, sep = ""; while (/^(sur|par|fois|et|de|d|une?|la|sa|le|son|avec|pour|environ|en|a)$/.test(M[s] || "") && !(/^une?$/.test(M[s]) && !role(M[s + 1]) && !/^(taille|dimension|surface)/.test(M[s + 1] || "") && mesureA(M, s) && !mesureA(M, s).nu)) { if (/^une?$/.test(M[s]) && !role(M[s + 1]) && /^(sur|par|fois|a|de)$/.test(M[s - 1] || "")) break; if (/^une?$/.test(M[s]) && /^(sur|par|fois)$/.test(M[s + 1] || "")) break; if (/^(sur|par|fois|et)$/.test(M[s])) sep = M[s]; s++; }
    // « plus longue de 50 cm », « plus grande »
    if (/^(plus|moins)$/.test(M[s] || "") && /^(long|larg|grand|petit|court|etroit|haut)/.test(M[s + 1] || "")) {
      const q = M[s + 1], sg = (M[s] === "plus" ? 1 : -1) * (/^(petit|court|etroit)/.test(q) ? -1 : 1), t = /^(larg|etroit)/.test(q) ? "dw" : "dl"; let e = s + 2; if (/^(de|d)$/.test(M[e] || "") && mesureA(M, e + 1)) e++; const x = mesureA(M, e); set[t] = sg * (x && !x.nu ? x.cm : 50); fin = j = e + (x && !x.nu ? x.n : 0); continue;
    }
    { const N = nombreA(M, s); if (N && M[s + N.n] === "fois" && /^(plus|moins)$/.test(M[s + N.n + 1] || "")) { const q = M[s + N.n + 2] || "", f = /^(petit|court|etroit)/.test(q) || M[s + N.n + 1] === "moins" ? 1 / N.v : N.v; if (/^(larg|etroit)/.test(q)) set.fw = f; else set.fl = f; fin = j = s + N.n + 3; continue; } }
    if (/^(moitie)$/.test(M[s] || "") && signe < 0) { set.fl = 0.5; fin = j = s + 1; continue; }
    if (role(M[s])) { let e = s + 1; while (/^(de|d|est|fait|a|sera|environ|du|egale?|c)$/.test(M[e] || "")) e++; const x = mesureA(M, e); if (!x || legumeA(M, e + x.n)) break; mettre(role(M[s]), x.cm); lib = 9; unite = true; fin = j = e + x.n; continue; }
    const A = mesureA(M, s); if (!A || legumeA(M, s + A.n) || GRAMMES[M[s + A.n]] || /^(plants?|pieds?|rangs?|rangees?|poules?|litres?|l|ans?|annees?|degres?|fois|jours?|couches?|planches?|bacs?)$/.test(A.nu && !(/^planche|^bac/.test(M[s + A.n] || "") && /^(sur|par|fois)$/.test(sep)) ? M[s + A.n] || "" : "") && !(M[s + A.n] === "fois" && mesureA(M, s + A.n + 1))) break;
    if (M[s + A.n] === "metrecarre") { set.surf = nombreA(M, s).v; lib = 9; unite = true; fin = j = s + A.n + 1; continue; }
    let e = s + A.n, t = e; while (/^(de|d|en|dans|la|sa|le)$/.test(M[t] || "")) t++;
    if (/^(plus|moins|supplementaires?)$/.test(M[t] || "") && !/^(long|larg)/.test(M[t + 1] || "")) { let u = t + 1; while (/^(en|de|dans|sur|la|sa)$/.test(M[u] || "") && role(M[u + 1]) || /^(en|sur|dans)$/.test(M[u] || "") && /^(la|sa)$/.test(M[u + 1] || "")) u++; const ro = role(M[u]); set[ro === "w" || (!ro && (large || hint === "w")) ? "dw" : "dl"] = (M[t] === "moins" ? -1 : 1) * A.cm; fin = j = ro ? u + 1 : t + 1; lib = 9; continue; }
    if (/^(plus|moins)$/.test(M[t] || "") && /^(long|larg)/.test(M[t + 1] || "")) { set[/^larg/.test(M[t + 1]) ? "dw" : "dl"] = (M[t] === "moins" ? -1 : 1) * A.cm; fin = j = t + 2; lib = 9; continue; }
    const ro = role(M[t]); if (ro) { if (rel && signe && !paire) set[ro === "w" ? "dw" : "dl"] = signe * A.cm; else mettre(ro, A.cm); fin = j = t + 1; if (ro === "l" || ro === "w") lib = Math.max(lib, 1); if (ro === "w" && !set.l) lib = 0; unite = true; continue; }
    if (rel && signe && lib === 0) { set[large || hint === "w" ? "dw" : "dl"] = signe * A.cm; fin = j = e; lib = 9; unite ||= !A.nu; continue; }
    if (hint) { mettre(hint, A.cm); fin = j = e; hint = ""; lib = 9; unite = true; continue; }
    if (lib === 0) { if (set.w && !set.l) { set.l = A.cm; lib = 2; } else { const suit = /^(sur|par|fois)$/.test(M[e] || "") && mesureA(M, e + 1); if (A.nu && !suit) break; set[large && !suit ? "w" : "l"] = A.cm; lib = 1; } }
    else if (lib === 1 && (/^(sur|par|fois)$/.test(sep) || (sep === "et" && !A.nu) || (!sep && !A.nu)) && set.w === undefined) { set.w = A.cm; lib = 2; paire = true; }
    else if (lib === 2 && /^(sur|par|fois)$/.test(sep)) { set.prof = Math.max(5, Math.min(200, Math.round(A.cm))); lib = 9; }
    else break;
    unite ||= !A.nu; fin = j = e;
  }
  if (!Object.keys(set).length || (!unite && !paire && lib < 2 && !("dl" in set) && !("dw" in set) && !set.fl && !set.fw)) return null;
  return { n: fin - k, set };
}
const DIRECTION = { droite: "d", gauche: "g", haut: "h", fond: "h", bas: "b", entree: "b", nord: "N", sud: "S", est: "E", ouest: "O", coin: "c", angle: "c" };
// Un endroit : « à côté de la maison », « au fond à gauche », « 1 m vers la droite », « dans la serre »
function placeA(M, k, V0, glisse) {
  let j = k; while (/^(juste|tout|plus|un|peu|bien|et)$/.test(M[j] || "") && !mesureA(M, j)?.n > 1) j++;
  let a = j; if (/^(de|d)$/.test(M[a] || "")) a++; const X = mesureA(M, a);
  if (X && !X.nu) { let e = a + X.n; while (/^(vers|a|sur|la|le|l|en|plus)$/.test(M[e] || "")) e++; const d = DIRECTION[M[e]]; if (d && d !== "c") return { n: e + 1 - k, bouge: { dx: d, cm: X.cm } }; }
  if (M[j] === "dans" && /^(la|ma)$/.test(M[j + 1] || "") && M[j + 2] === "serre") return { n: j + 3 - k, dans: (V) => V.T.filter((x) => x.el === "serre" || x.noms.some((n) => n[0] === "serre")).pop()?.r, serre: true };
  if (/^(sous|en)$/.test(M[j] || "") && M[j + 1] === "serre") return { n: j + 2 - k, serre: true, dans: (V) => V.T.filter((x) => x.el === "serre" || x.noms.some((n) => n[0] === "serre")).pop()?.r };
  { let e = j; while (/^(au|en|plein|dans|le|a)$/.test(M[e] || "")) e++; if (/^(milieu|centre)$/.test(M[e] || "") && e > j) { e++; if (/^(du|de|d)$/.test(M[e] || "")) e += /^(jardin|potager|terrain)$/.test(M[e + 1] || "") ? 2 : 0; return { n: e - k, bouge: { centre: true } }; } }
  // près d'un repère
  let e = j, cote = "", mot = false; while (/^(a|au|en|sur|vers|dans|la|le|l|un|une|de|du|d|juste|tout|plus|derriere|devant|contre|cote|cotes|pres|proche|colle|collee|bout|long|bord|dessus|dessous|droite|gauche|haut|bas|suite|face|autour|niveau)$/.test(M[e] || "") && !(ARTICLE.test(M[e]) && cibleA(M, e, V0, true))) { if (Object.hasOwn(COTES, M[e])) { mot = true; cote = COTES[M[e]] || cote; } e++; }
  if (mot && !/^(gauche|droite|haut|bas)$/.test(M[e - 1] || "")) { const c = cibleA(M, e, V0, true) || (e > j && cibleA(["la", ...M.slice(e)], 0, V0, true)); if (c && !(c.el === undefined && !c.trouve)) return { n: e + (M[e] && cibleA(M, e, V0, true) ? c.n : c.n - 1) - k, pres: c.trouve, dit: c.dit, cote }; }
  // un côté du terrain, ou une petite poussée
  let vers = "", f = j, der = j; for (;;) { let g = f; while (/^(au|en|a|l|dans|un|le|la|tout|sur|vers|plein|cote|et|plus|d|du|de)$/.test(M[g] || "")) g++; const d = DIRECTION[M[g]]; if (!d || (g === f && f === j)) break; vers += d; f = g + 1; der = f; if (/^(du|de|d)$/.test(M[f] || "")) { const h = /^(la|l|mon|notre)$/.test(M[f + 1] || "") ? f + 2 : f + 1; if (/^(jardin|potager|terrain|plan|parcelle)$/.test(M[h] || "")) f = der = h + 1; } }
  if (vers.length > 1) vers = vers.replace("c", ""); if (!vers) return null; { const y = /^(de|d)$/.test(M[der] || "") ? der + 1 : der, x = mesureA(M, y); if (x && !x.nu && vers.length === 1) return { n: y + x.n - k, bouge: { dx: vers, cm: x.cm } }; }
  return { n: der - k, bouge: glisse && vers.length === 1 && M.slice(j, der).includes("vers") ? { dx: vers, cm: 50 } : { vers: vers.slice(0, 2) } };
}
// Ce qu'un élément devient : « un bac surélevé », « au sol », « en bois », « 1000 litres », « 6 poules », « 40 cm de profondeur »
function etatA(M, k, V0) {
  let j = k; while (/^(un|une|en|au|a|aux|de|d|sur|comme|du|des|avec|toute?|et|le|la|l|toits?|murs?|couleur)$/.test(M[j] || "") && !(nombreA(M, j) && /^(poules?|litres?|l|ans?|annees?)$/.test(M[j + 1] || ""))) j++;
  const n = (x) => j + x - k, m = M[j] || "";
  if (m === "bac" && /^(suree?leve|sur|hors)$/.test(M[j + 1] || "")) return { n: n(M[j + 1][3] === "e" ? 2 : 3), set: { genre: "pieds" } };
  if (/^(verticale?|horizontale?|debout)$/.test(m)) return { n: n(1), set: { sens: /^[vd]/.test(m) ? "v" : "h" } };
  if (/^suree?levee?s?$/.test(m)) return { n: n(1), set: { genre: "pieds" } }; if (/^(pieds?|pilotis)$/.test(m) && M[j - 1] === "sur") return { n: n(1), set: { genre: "pieds" } };
  if (/^bacs?$/.test(m)) return /^ronde?s?$/.test(M[j + 1] || "") ? { n: n(2), set: { rond: true } } : { n: n(1), set: { genre: "bac" } };
  if (/^ronde?s?$/.test(m)) return { n: n(1), set: { rond: true } }; if (/^(sol|planches?)$/.test(m) && /^(au|en|une?|a|le)$/.test(M[j - 1] || "")) return { n: n(1), set: { genre: "sol" } }; if (m === "pleine" && M[j + 1] === "terre") return { n: n(2), set: { genre: "sol" } };
  const N = nombreA(M, j), u = N && (M[j + N.n] || ""); if (u && /^(poules?|poulettes?)$/.test(u)) return { n: n(N.n + 1), set: { poules: Math.round(N.v) } }; if (u && /^(litres?|l)$/.test(u)) return { n: n(N.n + 1), set: { litres: Math.round(N.v) } }; if (u === "metrecube") return { n: n(N.n + 1), set: { litres: N.v * 1000 } };
  if (u && /^(ans?|annees?)$/.test(u)) return { n: n(N.n + 1), set: { age: Math.round(N.v) } };
  if (/^coqs?$/.test(m)) return { n: n(1), set: { coq: true } }; if (BORD_VOIX.test(m)) return { n: n(1), set: { bord: m.slice(4) } };
  for (const l of Object.values(MATIERE_VOIX)) if (l.some(([a, r]) => r.test(m) && (!/^(brf|ecorce|sable|paille|pouzzolane|paillage|bache|toile)$/.test(a) || M[j - 1] === "en"))) return { n: n(1), set: { matiere: m } };
  return null;
}
const V_GRAND = /^(agrandi\w*|allong\w*|rallong\w*|augment\w*|elargi\w*|etend\w*)$/, V_PETIT = /^(raccourci\w*|redui\w*|retreci\w*|diminu\w*|rapeti\w*)$/, V_LARGE = /^(elargi|retreci)/;
const V_REGLE = /^(mets|met|mettre|mettez|mettons|passe[rz]?|chang\w*|modifi\w*|regle[rz]?|fais|faire|faites|redimension\w*|transform\w*|remets|remettre|donne[rz]?|corrig\w*|rectifi\w*|ajust\w*|adapt\w*|converti\w*|rends|rendre)$/, V_BOUGE = /^(deplac\w*|boug\w*|decal\w*|gliss\w*|rapproch\w*|pouss\w*|repouss\w*|recul\w*|avanc\w*|remont\w*|descend\w*|place[rz]?|repositionn\w*|positionn\w*|pose[rz]?|repose[rz]?|installe[rz]?|tire[rz]?|range[rz]?)$/;
const V_TOURNE = /^(tourn\w*|pivot\w*|orient\w*|inclin\w*)$/, V_NOM = /^(renomm\w*|appel\w*|nomm\w*|rebaptis\w*|baptis\w*)$/, V_COPIE = /^(copi\w*|recopi\w*|dupliqu\w*|dedoubl\w*|doubl\w*|clon\w*|refais|refaire)$/, V_ECHANGE = /^(echang\w*|interverti\w*|permut\w*|invers\w*)$/;
/* Un réglage à partir de i : { n, faire(V) → [actions] | null (pas trouvé), dit, cree } */
function reglageA(M, i, V0, brut) {
  const m = M[i], P = M[i - 1] || "", mem = V0.mem; let r;
  const agir = (n, c, f) => ({ n, c, faire: (V) => { const L = c.trouve(V); if (!L.length) return null; for (const x of L) V.mem.vus.add(x); V.mem.cours = L; return f(V, L); } });
  // toutes les valeurs qui suivent : taille, état, endroit
  const valeurs = (k, opt, etats, glisse) => {
    const set = {}, L = [], lieux = []; let j = k, t = null;
    for (let tour = 0; tour < 5; tour++) {
      let s = j; if (tour) { if (M[s] === "et" || M[s] === "puis") s++; } const q = !glisse && !set.l && !set.w && !set.surf && tailleA(M, s, tour ? {} : opt);
      if (q) { Object.assign(set, q.set); t = q; j = s + q.n; if (opt.multi) for (;;) { let g = j; while (/^(et|puis|l|autre|la|troisieme|deuxieme|derniere|de)$/.test(M[g] || "") && !cibleA(M, g, V0, true)) g++; const z = tailleA(M, g, {}); if (!z || !(z.set.l && z.set.w)) break; L.push(z.set); opt.fins = [...(opt.fins || []), g + z.n]; j = g + z.n; } continue; }
      const e = etats && etatA(M, s, V0); if (e) { Object.assign(set, e.set); j = s + e.n; continue; }
      const p = (etats || tour) && placeA(M, s, V0, glisse); if (p) { lieux.push(p); if (p.serre && !p.dans) set.serre = true; j = s + p.n; continue; }
      break;
    }
    return j === k ? null : { n: j - k, set, L, lieux, t };
  };
  const poser = (v) => (V, L) => { // les valeurs lues → une action par élément
    const set = { ...v.set }; for (const p of v.lieux) { if (p.pres) { const c = V.mem.cours, x = p.pres(V).filter((y) => !L.includes(y)); V.mem.cours = c; if (x[0]) set.bouge = { pres: x[x.length - 1], ...(p.cote ? { cote: p.cote } : {}) }; else set.perdu = p.dit || "ce repère"; } else if (p.dans) { const d = p.dans(V); if (d) set.bouge = { dans: d }; else set.serre = true; } else if (p.bouge) set.bouge = p.bouge; }
    if (set.l || set.w || set.surf) V.mem.taille = { l: set.l, w: set.w, surf: set.surf };
    const D = v.L.length && v.L.length + 1 === L.length ? [set, ...v.L.map((x) => ({ ...set, ...x }))] : null;
    return L.map((x, k) => ({ els: [x], set: { ...(D ? D[k] : set) } }));
  };
  const sauter = (k) => { let j = k; while (REMPLIT.test(M[j] || "") && !(M[j] === "la" && cibleA(M, j, V0, true)) && !(M[j] === "l" && M[j + 1] === "autre")) j++; return j; };
  const comme = (k) => { // « pareil », « la même taille », « comme la première »
    let j = k; while (/^(la|les|de|a|aussi|exactement|est|fait|font|elle)$/.test(M[j] || "") && j < k + 4) j++; const aussi = M.slice(k, j).includes("aussi");
    if (/^(pareil|pareille|pareilles|pareils|idem|identiques?|semblables?)$/.test(M[j] || "")) j++; else if (/^memes?$/.test(M[j] || "") && /^(taille|chose|dimensions?|format|longueur|largeur)$/.test(M[j + 1] || "")) j += 2; else if (!(M[j] === "comme" && cibleA(M, j + 1, V0, true)) && !aussi) return null;
    const c = /^(que|comme|qu|a)$/.test(M[j] || "") && cibleA(M, j + 1, V0, true); return { n: j + (c ? 1 + c.n : 0) - k, c };
  };
  // Renommer
  if (V_NOM.test(m)) {
    const c = cibleA(M, i + 1, V0, true); if (!c) return null; let j = i + 1 + c.n; while (/^(en|par|comme)$/.test(M[j] || "")) j++; const x = nomDit(M, j, brut, V0); return x ? agir(j + x.n - i, c, (V, L) => [{ els: [L[0]], set: { nom: x.nom } }]) : null;
  }
  if (V_COPIE.test(m)) { const c = cibleA(M, i + 1, V0); if (!c) return null; let j = i + 1 + c.n; const N = nombreA(M, j), f = N && M[j + N.n] === "fois" ? N : null; if (f) j += f.n + 1; const p = placeA(M, j, V0); if (p) j += p.n; return agir(j - i, c, (V, L) => L.map((x) => ({ copie: x, fois: Math.min(6, f ? f.v : 1), lieu: p && { pres: p.pres?.(V)[0], cote: p.cote, vers: p.bouge?.vers } }))); }
  // « ajoute deux planches comme la première », « une planche identique à la planche 1 »
  if (V_FAIRE.test(m) || /^(fais|faire|veux|voudrais|mets|mettre)$/.test(m)) { let k = i + 1; if (M[k] === "moi") k++; const N = nombreA(M, k); if (N && N.v <= 12) { k += N.n; while (NOUVEAU.test(M[k] || "") || M[k] === "autres" || M[k] === "autre") k++; if (MOT_BAC.test(M[k] || "")) { const q = comme(k + 1); if (q?.c) return agir(k + 1 + q.n - i, q.c, (V, L) => [{ copie: L[0], fois: Math.max(1, Math.round(N.v)) }]); } } }
  if (V_ECHANGE.test(m)) { let k = i + 1; while (/^(la|les|place|position|de)$/.test(M[k] || "") && !cibleA(M, k, V0)) k++; const c = cibleA(M, k, V0); if (!c) return null; let j = k + c.n; const d = /^(avec|et|contre|par)$/.test(M[j] || "") && cibleA(M, j + 1, V0); if (d) j += 1 + d.n; return agir(j - i, c, (V, L) => { const b = d ? d.trouve(V)[0] : L[1]; return b ? [{ els: [L[0]], set: { echange: b } }] : null; }); }
  if (V_TOURNE.test(m)) {
    const c = cibleA(M, i + 1, V0); if (!c) return null; let j = i + 1 + c.n; const set = { tourne: 90 }; let k = j; while (/^(de|d|a|un|en|dans|l|le|la|autre|vers|sens)$/.test(M[k] || "") && !(nombreA(M, k) && /^(quart|demi)$/.test(M[k + 1] || "") === false && /^degre/.test(M[k + 1] || ""))) k++;
    const N = nombreA(M, k); if (N && /^degres?$/.test(M[k + N.n] || "")) { set.tourne = N.v; j = k + N.n + 1; } else if (N && M[k + N.n - 1] !== undefined && N.v >= 5 && N.v <= 360) { set.tourne = N.v; j = k + N.n; } else if (/^quart$/.test(M[k] || "") || M[k - 1] === "sens" || M[k] === "sens") { j = k + (M[k] === "quart" ? (M[k + 1] === "de" ? 3 : 1) : 0); } else if (/^demi/.test(M[k] || "")) { set.tourne = 180; j = k + (M[k + 1] === "tour" ? 2 : 1); } else if (/^(vertical|verticale|hauteur|debout|horizontale?|travers|largeur)$/.test(M[k] || "")) { delete set.tourne; set.sens = /^(vert|haut|deb)/.test(M[k]) ? "v" : "h"; j = k + 1; }
    let g = j; while (/^(vers|a|la|sur)$/.test(M[g] || "")) g++; if (/^(gauche|droite)$/.test(M[g] || "") && g > j) { if (M[g] === "gauche" && set.tourne) set.tourne = -set.tourne; j = g + 1; } return agir(j - i, c, (V, L) => L.map((x) => ({ els: [x], set: { ...set } })));
  }
  // « mets la même taille à la planche 2 que la planche 1 »
  if (V_REGLE.test(m)) { let k = i + 1; if (/^(la|les)$/.test(M[k] || "")) k++; if (/^memes?$/.test(M[k] || "") && /^(taille|dimensions?|format)$/.test(M[k + 1] || "") && /^(a|pour)$/.test(M[k + 2] || "")) { const c = cibleA(M, k + 3, V0); if (c) { let j = k + 3 + c.n; const d = /^(que|qu)$/.test(M[j] || "") && cibleA(M, M[j + 1] === "a" ? j + 2 : j + 1, V0); if (d) j += (M[j + 1] === "a" ? 2 : 1) + d.n; return agir(j - i, c, (V, L) => L.map((x) => ({ els: [x], set: d ? { comme: d.trouve(V)[0] } : { ...V.mem.taille } }))); } } }
  const grand = V_GRAND.test(m) ? 1 : V_PETIT.test(m) ? -1 : 0, regle = V_REGLE.test(m), bouge = V_BOUGE.test(m);
  if (grand || regle || bouge) {
    let k = i + 1, hint = ""; if (/^(moi|nous)$/.test(M[k] || "")) k++; { let h = k; while (/^(la|les|le|sa|ses)$/.test(M[h] || "")) h++; if (/^(tailles?|dimensions?|longueur|largeur|format|surface|forme)$/.test(M[h] || "") && !bouge) { hint = M[h] === "longueur" ? "l" : M[h] === "largeur" ? "w" : ""; h++; while (/^(de|d|du|des)$/.test(M[h] || "")) h++; if (M[h - 1] === "des") M[--h] = "les"; k = h; } }
    let c = cibleA(M, k, V0); if (!c && (mem.cours || DEVOIX.choisie) && /^(la|le|les|l)$/.test(M[k] || "") && (M[k + 1] === undefined || REMPLIT.test(M[k + 1]) || mesureA(M, k + 1) || Object.hasOwn(COTES, M[k + 1]))) c = { n: 1, trouve: (V) => V.mem.cours || V.T.filter((x) => x.r === DEVOIX.choisie).map((x) => x.r) }; // « agrandis-la »
    if (!c) return null; const j = k + c.n;
    if (/^(mets|met|mettre|pose|place|installe)/.test(m) && legumeA(M, j)) return null;
    let s = j; const rel = /^(de|d)$/.test(M[j] || "") && !!grand; while (REMPLIT.test(M[s] || "") && !tailleA(M, s, { signe: grand, rel, large: V_LARGE.test(m), hint }) && !(M[s] !== "la" && placeA(M, s, V0)) && !etatA(M, s, V0) && !comme(s)) s++;
    if (/^rapproch/.test(m) && /^(de|du|d)$/.test(M[j] || "")) { const d = cibleA(M, j + 1, V0) || cibleA(["la", ...M.slice(j + 1)], 0, V0), n = d && (cibleA(M, j + 1, V0) ? d.n : d.n - 1); if (d) return agir(j + 1 + n - i, c, poser({ set: {}, L: [], lieux: [{ pres: d.trouve, dit: d.dit }] })); }
    if (M[j] === "cote" && /^(a|et)$/.test(M[j + 1] || "") && M[j + 2] === "cote") return agir(j + 3 - i, c, (V, L) => L.slice(1).map((x, y) => ({ els: [x], set: { bouge: { pres: L[y] } } })));
    const q = !bouge && comme(s); if (q) return agir(s + q.n - i, c, (V, L) => L.map((x) => ({ els: [x], set: q.c ? { comme: q.c.trouve(V)[0] } : { ...V.mem.taille } })));
    const v = valeurs(s, { signe: grand, rel, large: V_LARGE.test(m), hint, multi: c.plusieurs }, !grand, bouge);
    if (v) { if (bouge && !v.lieux.length) return null; return agir(s + v.n - i, c, poser(v)); }
    if (grand) return agir(j - i, c, (V, L) => L.map((x) => ({ els: [x], set: { [V_LARGE.test(m) || hint === "w" ? "dw" : "dl"]: grand * 50 } })));
    if (bouge && /^(rapproch|recul|avanc|remont|descend)/.test(m)) { const d = { a: "h", rem: "h", d: "b", rec: "b" }[/^re[mc]/.test(m) ? m.slice(0, 3) : m[0]]; if (d) return agir(j - i, c, (V, L) => L.map((x) => ({ els: [x], set: { bouge: { dx: d, cm: 50 } } }))); }
    return null;
  }
  // « la taille de la première est de 3 m sur 1 »
  { let h = i; if (/^(la|les|le)$/.test(M[h])) h++; if (/^(tailles?|dimensions?|longueur|largeur|surface)$/.test(M[h] || "")) { const hint = M[h] === "longueur" ? "l" : M[h] === "largeur" ? "w" : ""; h++; while (/^(de|d|pour|du|des)$/.test(M[h] || "")) h++; if (M[h - 1] === "des") M[--h] = "les"; const c = cibleA(M, h, V0); if (c) { let s = h + c.n; while (REMPLIT.test(M[s] || "") && !tailleA(M, s, { hint })) s++; const v = valeurs(s, { hint, multi: c.plusieurs }, false); if (v) return agir(s + v.n - i, c, poser(v)); } } }
  // « non, plutôt 4 m sur 1 » juste après un réglage
  if (/^(non|plutot|pardon|enfin|euh)$/.test(m) && mem.der && V0.colle) { let s = i; while (/^(non|plutot|pardon|enfin|euh|en|fait|c|est|de|a|elle|mais)$/.test(M[s] || "")) s++; const v = tailleA(M, s, {}); if (v) return { n: s + v.n - i, corrige: v.set }; }
  // « la première fait 3 m sur 1 » ; « pour la première, 3 m sur 1 » ; « une de 3 m sur 1 »
  if (ARTICLE.test(P) && !ARTICLE.test(m)) return null;
  const gene = /^(dans|sur|de|du|d|a|au|aux|contre|derriere|devant|sous|entre|pres|vers|comme|avec|par|cote|en|des|chez)$/.test(P) || (P === "que" && !/^(veux|faut|faudrait|voudrais|aimerais|faudra)$/.test(M[i - 2] || "")) || MAUVAIS_GESTE.test(P) || V_FAIRE.test(P); if (gene) return null;
  if (V0.colle && mem.cours && /^(fait|mesure|doit)$/.test(m)) { let s = i; while (REMPLIT.test(M[s] || "") && !tailleA(M, s, {})) s++; const v = valeurs(s, {}, false); if (v?.t) return agir(s + v.n - i, { trouve: (V) => V.mem.cours }, poser(v)); }
  let c = null, un = 0;
  if (/^(une?|l|deux|trois|quatre|\d+)$/.test(m) || (/^(et|puis)$/.test(P) && /^(une?|l)$/.test(m))) {
    let k = i; if (m === "l") k++; const N = nombreA(M, k); if (N || M[k] === "autre") { k += N ? N.n : 0; if (/^(autres?)$/.test(M[k] || "")) k++; un = N ? N.v : 1; let s = k; while (/^(qui|fait|font|de|d|mesure|mesurent|a|en|fera|est)$/.test(M[s] || "")) s++; const v = s > k && valeurs(s, {}, false); if (v?.t && (v.set.l || v.set.w) && !(N && /^(m|metres?|cm)$/.test(M[k] || ""))) return { ...agir(s + v.n - i, { trouve: (V) => { if (V.taillees) return []; const L = V.neufs.length > 1 ? V.neufs : V.portee === V.pls ? [] : V.portee; return L.filter((x) => !V.mem.vus.has(x.r)).slice(0, un).map((x) => x.r); }, muet: true }, poser(v)), cree: ["ajoute", String(un), "planche", "de", ...M.slice(s, s + v.n)] }; }
  }
  if (/^(la|le)$/.test(m) && nombreA(M, i + 1) && !/^(m|metres?|cm)$/.test(M[i + 1 + nombreA(M, i + 1).n] || "")) { const N = nombreA(M, i + 1), w = m === "le" ? "bac" : "planche"; c = cibleA([w, String(N.v)], 0, V0); if (c) c = { ...c, n: 1 + N.n }; } // « la numéro 1 »
  c ||= cibleA(M, i, V0); if (!c) return null; const j = i + c.n;
  { const q = comme(j); if (q) return agir(j + q.n - i, c, (V, L) => (q.c || V.mem.taille ? L.map((x) => ({ els: [x], set: q.c ? { comme: q.c.trouve(V)[0] } : { ...V.mem.taille } })) : [])); }
  { let k = j; if (/^(s|se)$/.test(M[k] || "")) k++; if (V_NOM.test(M[k] || "") && k > j) { const x = nomDit(M, k + 1, brut, V0); if (x) return agir(k + 1 + x.n - i, c, (V, L) => [{ els: [L[0]], set: { nom: x.nom } }]); } }
  if (V0.colle && mem.der?.some((a) => a.set.bouge)) { const p = placeA(M, j, V0, true); if (p) return agir(j + p.n - i, c, poser({ set: {}, L: [], lieux: [p] })); }
  let s = j; while (REMPLIT.test(M[s] || "") && !tailleA(M, s, {}) && !(s > j && comme(s))) { if (cibleA(M, s, V0, true) && !/^(elle|elles|il|ils)$/.test(M[s])) break; s++; }
  { const q = s > j && comme(s); if (q) return agir(s + q.n - i, c, (V, L) => (q.c || V.mem.taille ? L.map((x) => ({ els: [x], set: q.c ? { comme: q.c.trouve(V)[0] } : { ...V.mem.taille } })) : [])); }
  const v = valeurs(s, { multi: c.plusieurs }, false); if (v?.t) { if (Object.keys(v.set).every((x) => x === "prof") && !M.slice(s, s + v.n).some((x) => /^haut/.test(x))) return null; const a = agir(s + v.n - i, c, poser(v)); if (c.el && !c.plusieurs) a.cree = ["ajoute", "un", ...M.slice(i + 1, j), "de", ...M.slice(s, s + v.n)]; return a; }
  // « la planche 2 est un bac surélevé », « la terrasse est en bois », « le poulailler a 6 poules »
  const verbe = M.slice(j, s).find((x) => /^(est|sont|devient|deviennent|sera|seront|soit|a|aura|passe|fait|contient)$/.test(x)) || (M[j] === "contient" ? "contient" : ""); if (!verbe) return null;
  let e = j; while (e < s && !/^(est|sont|devient|deviennent|sera|seront|soit|a|aura|passe|fait)$/.test(M[e])) e++; e++;
  const q = etatA(M, e, V0); if (q && !legumeA(M, e + q.n) && !(q.set.genre && /^(de|d|a)$/.test(M[e + q.n] || ""))) return agir(e + q.n - i, c, (V, L) => L.map((x) => ({ els: [x], set: { ...q.set } })));
  if (/^(est|sont|sera|seront|soit)$/.test(verbe)) { const p = placeA(M, e, V0); if (p) return agir(e + p.n - i, c, poser({ set: {}, L: [], lieux: [p] })); }
  return null;
}
// Le nom dit après « renomme la planche 1 en… » : jusqu'à la ponctuation, « et », ou un nouveau verbe ; avec ses accents.
function nomDit(M, j, brut, V0) {
  let k = j; while (k < M.length && k < j + 6 && !/^(et|puis|ensuite|non|annule)$/.test(M[k]) && !(k > j && (V_FAIRE.test(M[k]) || /^(mets|mettre|mettez|deplace|agrandis|tourne|copie)$/.test(M[k]) || OTER.test(M[k]) || (ARTICLE.test(M[k]) && M[k] !== "le" && ordinalA(M, k + 1))))) k++;
  if (k === j) return null; const R = brut.match(/[^\s.,;:!?()«»"]+|[.,;:!?]/g) || [];
  for (let n = k - j; n; n--) { const w = M.slice(j, j + n).join(" "); for (let a = 0; a < R.length; a++) for (let b = a + 1; b <= Math.min(R.length, a + n + 1); b++) { const t = R.slice(a, b); if (t.some((x) => /^[.,;:!?]$/.test(x))) break; if (mots(t.join(" ")).join(" ") === w) { const s = t.join(" "); return { n, nom: (s[0].toUpperCase() + s.slice(1)).slice(0, 40) }; } } }
  const s = M.slice(j, k).join(" "); return { n: k - j, nom: s[0].toUpperCase() + s.slice(1) };
}
/* Lit une phrase morceau par morceau : les réglages d'un côté, le reste pour « comprendre ». lire(mots) → ce que comprendre y trouve ; garder(r) l'inscrit. */
function lireReglages(brut, planches, objets, R, mem, lire, garder) {
  const M = motsRang(brut); let deb = 0, trouve = false, V = vueVoix(planches, objets, R.creees, mem), colle = false;
  const reste = (a, b) => { // « mets-y des tomates », « dedans » : dans ce qu'on vient de régler
    const l = M.slice(a, b), c = mem.cours, k = c?.length === 1 && (planches.findIndex((p) => p.id === c[0])), ref = c?.length === 1 && (c[0][0] === "@" ? (R.creees[+c[0].slice(1)].el ? "" : "§" + c[0]) : k >= 0 ? "§=" + k : ""); if (trouve && ref) { const x = l.findIndex((y, z) => y === "dedans" || (y === "y" && /^(mets|mettre|met|plante\w*|seme\w*|ajoute\w*|j)$/.test(l[z - 1] || ""))); if (x >= 0) l.splice(x, 1, "dans", ref); }
    while (/^(et|puis|ensuite|alors|donc|mais|ok|voila|aussi)$/.test(l[0] || "")) l.shift(); while (/^(et|puis|ensuite|alors|donc|mais|que|qu|je|veux|voudrais|aimerais|il|faut|pour|voila|ok|bon|avec|aussi|enfin|euh|c|est)$/.test(l[l.length - 1] || "")) l.pop(); return l; };
  for (let i = 0; i < M.length; i++) {
    V.colle = colle && (i === deb || (i === deb + 1 && /^(et|puis)$/.test(M[deb]))); const g = reglageA(M, i, V, brut); if (!g) { if (!/^(elle|il|celle|celui)$/.test(M[i]) && !V_FAIRE.test(M[i - 1] || "")) { const c = cibleA(M, i, V); if (c && !M.slice(deb, i).some((x) => V_FAIRE.test(x) || /^(fais|veux)$/.test(x))) mem.dite = c; } if (i === deb && /^(et|puis|mais|alors)$/.test(M[i])) continue; continue; }
    if (g.corrige) { for (const a of mem.der) { for (const k of ["l", "w", "dl", "dw", "surf"]) delete a.set[k]; Object.assign(a.set, g.corrige); } mem.taille = g.corrige; deb = i + g.n; i = deb - 1; continue; }
    const l = reste(deb, i), r = l.length ? lire(l) : null, W = r ? vueVoix(planches, objets, [...R.creees, ...r.creees], mem) : V, garde = mem.cours, faits = g.faire(W);
    if (faits && !faits.length) continue;
    if (!faits) { mem.cours = garde; if ((g.c?.muet && !W.taillees) || (g.c?.el && !g.cree)) continue; if (r) { garder(r, deb); } trouve = true;
      if (g.cree || !W.pls.length || mem.invente) { mem.invente ||= !W.pls.length; const n = lire(g.cree || ["ajoute", "une", "planche", "de", ...M.slice(i + (g.c?.n || 0), i + g.n)]); if (n.creees.length) garder(n, i); else R.inconnus.push(g.c?.dit || "cet élément"); } else R.inconnus.push(g.c?.dit || "cette planche");
      V = vueVoix(planches, objets, R.creees, mem); deb = i + g.n; i = deb - 1; continue; }
    if (r) garder(r, deb); trouve = true; const A = [];
    faits.forEach((x, z) => {
      if (x.copie) { const src = x.copie[0] === "@" ? R.creees[+x.copie.slice(1)] : planches.find((p) => p.id === x.copie) || objets.find((o) => o.id === x.copie); if (!src) return; const s = src.cols ? { l: src.cols * 25, w: src.rows * 25, rond: !!src.rond, ...(src.bac ? { bac: true } : {}), ...(src.pieds ? { pieds: true } : {}), ...(src.prof ? { prof: src.prof } : {}) } : x.copie[0] === "@" ? { ...src, lot: undefined, numero: undefined, pres: undefined, presN: undefined, vers: undefined } : { el: src.type, l: src.l, w: src.w, ...(src.aspect ? { aspect: src.aspect } : {}), ...(src.propre ? { nom: src.propre } : {}) };
        for (let q = 0; q < x.fois; q++) { const o = { ...s, ...(x.copie[0] === "@" ? {} : { clone: x.copie }) }, p = x.lieu?.pres || x.copie; if (p[0] === "@") o.presN = +p.slice(1); else o.pres = p; if (x.lieu?.cote) o.cote = x.lieu.cote; if (x.lieu?.vers && !x.lieu.pres) { o.vers = x.lieu.vers; delete o.pres; delete o.presN; } if (!o.el) { const mot = o.bac || o.rond ? "Bac" : "Planche"; o.numero = mot + " " + (Math.max(0, ...[...planches.map((y) => y.nom), ...R.creees.map((y) => y.numero || "")].map((y) => +(new RegExp("^" + mot + " (\\d{1,4})$", "i").exec(y.trim())?.[1] || 0))) + 1); } o.pos = i + 0.01 * (z + q); R.creees.push(o); } return; }
      const a = { quoi: "regle", ...x, d: "", pos: i + 0.01 * z }; A.push(a); R.actions.push(a);
    });
    mem.der = A.length ? A : mem.der; V = vueVoix(planches, objets, R.creees, mem); deb = i + g.n; i = deb - 1; colle = true;
  }
  if (!trouve) return false;
  const l = reste(deb, M.length); if (l.length) { const r = lire(l); garder(r, deb); }
  return true;
}
/* Tout ce qui est dit d'une traite, avec les « annule » : { …comprendre } où chaque demande annulée porte tu: true. */
function comprendreTout(texte, planches, jour, objets) {
  const R = { actions: [], creees: [], inconnus: [], autres: [], refus: "" }, mem = { cours: null, vus: new Set(), taille: null, der: null }, bouts = String(texte).replace(/\bje me suis tromp[a-zé]*[ ,.]*(?=(?:alors |donc |en fait |non |du coup )*(?:j['’ ]|t['’ ])?(?:annul|enl[eè]v|oubli|supprim|retir))/gi, " ").split(ANNULER_VOIX); let verbe = null;
  bouts.forEach((b, s) => {
    if (s) {
      const M = mots(b); lieuxDits(M, planches, R.creees, true); const { vise, k } = aAnnuler(M, R, planches);
      taireDemandes(R, vise); b = M.slice(k); if (/^(et|puis|mais|alors)$/.test(b[0] || "")) b.shift(); if (b.every((x) => LIENS.has(x) || VIDES.has(x) || x.length < 3)) b = [];
    }
    if (!(Array.isArray(b) ? b.length : b.trim())) return;
    const nA = R.actions.length, nC = R.creees.length, brut = Array.isArray(b) ? b.join(" ") : b; let morceau = 0;
    const garder = (r, decal = 0) => { const g = 1000 * ++morceau;
    for (const a of r.actions) {
      if (a.grp) a.grp += 100 * s + g; if (a.pour) a.pour += 100 * s + g;
      a.pos += decal; if (!a.quoi && verbe) a.quoi = verbe; if (/^(pla|sem|prevu)$/.test(a.quoi)) verbe = a.quoi;
    }
    for (const o of r.creees) o.pos += decal;
    for (const k of ["actions", "creees", "inconnus"]) R[k].push(...r[k]); R.autres.push(...(r.autres || [])); if (r.refus) R.refus = r.refus; };
    const lire = (l) => comprendre(l, planches, jour, objets, R.creees);
    if (!lireReglages(brut, planches, objets, R, mem, lire, garder)) { morceau = -1; garder(lire(b)); }
    for (const a of [...R.actions.slice(nA), ...R.creees.slice(nC)]) a.pos += 1e4 * s;
    for (const a of R.actions) if (a.quoi === "regle") a.d = isoVoix(jour);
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
  fondreReglages(R, objets); return R;
}
