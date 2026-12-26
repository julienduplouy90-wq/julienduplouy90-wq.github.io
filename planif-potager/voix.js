"use strict";
/* « Dire ce que j'ai fait » : la phrase est dictée avec le micro du clavier du téléphone (ou la dictée de l'ordinateur), comprise ici
   (rien n'est envoyé), puis montrée. Rien n'entre dans le potager sans « Valider ». */

/* ---------- Comprendre la phrase (sans toucher à la page) ---------- */
const NOMS_VOIX = {
  tomate: "tomate|tomate cerise|tomate ancienne", aubergine: "aubergine", poivron: "poivron", pdt: "pomme de terre|patate|pomme de terre nouvelle|patate nouvelle", courgette: "courgette|courgette ronde",
  concombre: "concombre|cornichon", courge: "courge|potiron|potimarron|citrouille|butternut|courge butternut", melon: "melon",
  haricot: "haricot|haricot vert|haricot beurre|haricot blanc|haricot rouge|haricot sec|haricot plat", pois: "petit pois|pois|petit poid|pois gourmand|pois mange tout|pois mangetout|mangetout", feve: "feve", chou: "chou|chou pomme|chou frise|chou de milan|chou vert|chou rouge|chou blanc",
  brocoli: "brocoli|chou brocoli", "chou-fleur": "chou fleur", radis: "radis|radis noir|radis rose", navet: "navet", roquette: "roquette", carotte: "carotte", panais: "panais",
  celeri: "celeri|celeri rave|celeri branche", persil: "persil", aneth: "aneth", laitue: "laitue|salade|batavia|romaine|feuille de chene|salade verte|salade a couper", chicoree: "chicoree|scarole|frisee|endive",
  mache: "mache|doucette", epinard: "epinard", blette: "blette|bette|cote de blette|cote de bette", betterave: "betterave|betterave rouge", oignon: "oignon|ognon|oignon blanc|oignon rouge|oignon jaune|oignon nouveau|oignon rose", ail: "ail|aille", echalote: "echalote",
  poireau: "poireau|poirot", mais: "maiss|mais doux|epi de maiss", basilic: "basilic", fraisier: "fraise|fraisier", capucine: "capucine",
};
// À reconnaître comme inconnus, plutôt que de les prendre pour un légume voisin.
const AUTRES_VOIX = ["chou de bruxelles", "chou rave", "chou kale", "chou chinois", "patate douce", "pomme", "piment"];
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, dizaine: 10, douzaine: 12, quinzaine: 15, vingtaine: 20, trentaine: 30, cinquantaine: 50, centaine: 100, paire: 2, mille: 1000 };
const nombreMot = (m) => NOMBRES[m] ?? (/aines$/.test(m || "") ? NOMBRES[m.slice(0, -1)] : undefined);
const ADJECTIFS = "magnifique superbe enorme joli jolie minuscule moyen moyenne nouveau nouvelle nouveaux premier premiere sacre sacree gros super delicieux delicieuse mur mure vrai vraie bio propre long longue rond ronde tendre fraiche frais plein pleine petit bon".split(" ");
// Contenants et façons de compter : on ne connaît pas leur poids, sauf la botte (estimation).
const CONTENANTS = new Set("botte bouquet poignee panier cagette caisse caissette cageot seau sac sachet barquette saladier bassine brouette bol bocal plateau grappe brin gousse feuille branche paquet carton corbeille plaque terrine godet pot motte".split(" "));
// Poids moyens d'une pièce et d'une botte, en grammes : ordres de grandeur, toujours annoncés comme estimés et modifiables.
const PIECE = { tomate: 120, aubergine: 250, poivron: 150, pdt: 100, courgette: 250, concombre: 350, courge: 2000, melon: 1000, chou: 1200, brocoli: 400, "chou-fleur": 1000, radis: 15, navet: 120, carotte: 80, panais: 150, celeri: 500, laitue: 300, chicoree: 400, betterave: 150, oignon: 100, ail: 60, echalote: 25, poireau: 200, mais: 250, fraisier: 15 };
const BOTTE = { radis: 250, carotte: 500, navet: 500, oignon: 400, betterave: 500, persil: 60, basilic: 50, aneth: 50, blette: 500, poireau: 1000, epinard: 500 };
const GRAMMES = { kg: 1000, kilo: 1000, kilos: 1000, kilogramme: 1000, kilogrammes: 1000, g: 1, gr: 1, gramme: 1, grammes: 1, livre: 500, livres: 500 };
const MOIS_VOIX = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const JOURS_VOIX = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const LIENS = new Set("de d du des la le les l belle belles beau beaux gros grosse grosses grand grandes petit petite petits petites plant plants pied pieds graine graines jeune jeunes tete tetes plante plantes semis bonne bonnes bon environ presque bulbe bulbes caieu caieux semence semences".split(" ").concat(ADJECTIFS, ADJECTIFS.map((x) => x + "s")));
const VIDES = new Set(("couche couches epaisseur epandu epandre etale etaler etalee verse apporte apporter amende amender incorpore enfoui surface fond dessus dessous rempli remplir remplie compose composee surfacage pied cm brouette brouettes pelletee pelletees litre litres arrosoir chose choses demain faut faudra faudrait prochaine prochain place moitie j ai je on a avons nous et puis ensuite aussi avec dans en au aux ce cet cette ces mon ma mes notre nos sur sous dehors dedans jardin potager matin midi soir apres nuit journee c est etait fait faire peu quelques environ presque moi m en y il elle ils tout toute toutes tous deja encore plus autre autres premier premiere premiers premieres ici chez par pour que qui alors donc bien voila euh bah ok oui planche bac carre serre rang rangs rangee rangees ligne lignes demi quart moins vient venons viens dernier derniere semaine frais fraiche ronde rondes ronds rond mais vert verte verts vertes rouge rouges jaune jaunes blanc blancs noir noirs mur mure murs mures terre pleine note noter ajoute ajouter mets mettre mis mise sont ont suis fais font fait faisait pese pesent pesait pesant faisant poids total ensemble chacun chacune chaque piece pieces unite moyenne fond coup hop allez ouais genre bonjour salut merci te plait tu peux enregistre marque rajoute inscris compte beaucoup plein pas mal assez vers heure heures debut finalement enfin tiens sorte type variete varietes appelle legume legumes kilo gramme fois qu quand comme si leur leurs ses son sa cela ca me se vous fini finie finis termine tranquille grosso modo pres dizaines semaines jour jours mois hui panier paniers femme mari fils fille enfants mere pere voisin voisine volee ecart metre metres cm centimetre centimetres juste cote cree creer creez creation fabrique construit construire construis monte monter prepare preparer amenage ouvert ouvrir nouvelles nouveaux nouvelle nouveau parcelle devant derriere droite gauche milieu centre appele " + [...LIENS].join(" ")).split(" "));

const singulier = (m) => (m === "radis" || m === "pois" || m === "panais" || m === "maiss" || m === "mais" ? m : m === "aulx" ? "ail" : m.replace(/eaux$/, "eau").replace(/oux$/, "ou").replace(/s$/, ""));
function mots(t) {
  return t.toLowerCase().replace(/œ/g, "oe").replace(/½|\b1\/2\b/g, " demi ").replace(/¼|\b1\/4\b/g, " un quart ").replace(/¾|\b3\/4\b/g, " trois quarts ").replace(/(\d) ?[x×*] ?(?=\d)/g, "$1 fois ").replace(/[x×] ?(?=\d)/g, " fois ").replace(/(\d) ?m(?:²|2\b)|\bm[eè]tres? carr[ée]s?/g, "$1 metrecarre ").replace(/(\d) ?m(?:³|3\b)|\bm[eè]tres? cubes?/g, "$1 metrecube ").replace(/ma[iï]s(?= doux)|maïs/g, "maiss").replace(/\b(du|de|le|les|des) mais\b/g, "$1 maiss").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(?:mini |petits? )?tun+(?:el|elle|e)?s? (?:nantais\w*|nante[sz]?)\b/g, "protection tunnelnantais")
    // « avec un contour en rondins de bois », « entouré de parpaings » : un seul mot, pour ne pas y voir des planches de culture
    .replace(/\b(?:(?:avec|et) )?(?:(?:une?|des|le|la|les|son|sa) )?(?:contours?|bordures?|bordee?s?|entouree?s?) (?:(?:tout autour|en|de|des|d|avec|par|rangs?|petite?s?|grosse?s?) )*(rondins?|planches?|parpaings?|blocs? beton|pierres?|briques?)(?: (?:de|en) (?:bois|beton|pierre))?\b/g, (t, m) => (/^planche/.test(m) && /entoure|borde/.test(t) && !/bois$/.test(t) ? t : ` bord${/^bloc/.test(m) ? "parpaings" : m.replace(/s?$/, "s")} `))
    .replace(/\bentoure[rz]? (?:le|la|l|mon|ma) (\w+) (?:de|d|avec des|par des|en) (rondin|parpaing|pierre|brique)s?(?: (?:de|en) \w+)?\b/g, "mets le $1 bord$2s") // « entoure le gravier de rondins »
    .replace(/\b\w+ +(bord(?:rondins|planches|parpaings|pierres|briques)) +(?:tout )?(?:autour )?(?:au|du|de la|de l|a la|a l|sur la|sur le) (\w+(?: \d+)?)\b/g, "mets le $2 $1") // « mets une bordure en pierres autour du gravier »
    // « un treillis entre le bac 14 et le bac 15 », « un treillis d'un bac à l'autre »
    .replace(/\b(treillis|treillage|arche)(?: qui va| qui relie| tendue?| posee?| allant| en arche)* (?:entre |de |du |)(?:le |la )?(bac|planche)s? (\d+) (?:et|a|au|jusqu au)(?: le| la)? (?:(bac|planche) )?(\d+)\b/g, (t, x, a, i, b, j) => `treillispont entre${[[a, i], [b || a, j]].map(([q, n]) => q[0] + [...n].map((c) => "cdfghjklmn"[c]).join("")).join("")}`) // les numéros en lettres : un seul mot
    .replace(/\b(?:treillis|treillage)(?: qui va| qui relie| tendue?| posee?| allant)* (?:d[' ]une? (?:bac|planche) (?:a|vers) (?:l[' ]|une? )?autre|(?:entre |)(?:les |mes )?deux (?:bacs|planches)|entre (?:les|mes|des) (?:bacs|planches))\b/g, "treillispont")
    .replace(/\bsous (?:un |le |la |l |mon |ma )?(?:tunnel|abri|chassis|verriere)\b/g, "sous serre").replace(/\b(dans|sous) (?:mon |le |un )(?:tunnel|chassis)\b/g, "sous serre")
    .replace(/\b(?:packs?|pacs?|backs?|bacques?|bags?)\b(?= (?:numero |n |no )?(?:\d|un\b|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize))/g, "bac") // mal entendu
    .replace(/\b(planche|bac|carre)s? (?:de |du |numeros? )+(?=(\d+|une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze) (?:a|au|jusqu a|jusqu au) (?:la |le )?(?:\d+|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize)\b(?! ?(?:m|metres?|cm)\b))/g, "$1s ") // « les planches de 1 à 3 »
    .replace(/\ble (\d{1,2})\/(0?[1-9]|1[0-2])(?:\/(?:20)?\d\d)?\b(?! ?c?m\b)/g, (t, j, m) => `le ${+j} ${MOIS_VOIX[m - 1]}`) // « le 12/05 »
    // « 120/80 » : 120 sur 80 ; une date (12/05) ou une fraction reste telle quelle
    .replace(/(^|[^\d\/.,])(\d+(?:[.,]\d+)?)( ?c?m)? ?\/ ?(\d+(?:[.,]\d+)?)(?![\d\/]|[.,]\d)/g, (t, a, x, u, y, k, T) => (u || /^ ?(c?m|(?:centi)?metres?)\b/.test(T.slice(k + t.length)) || /[.,]/.test(x + y) || (+x > 31 && +y < 1900) || (+y > 12 && +y < 1900) ? `${a}${x}${u || ""} sur ${y}` : t))
    // « bac de culture », « carré potager » : un bac, une planche ; « zone de culture » : une planche
    .replace(/\b(?:zone|parcelle|espace|surface|rangee)(s?) (?:de |a )?(?:cultures?|potager|potagere|maraichere?)s?\b/g, "planche$1").replace(/\b(planche|bac|carre)(s?) (?:de |a |pour (?:la |les |mes )?)?(?:cultures?|cultiver|jardinage|jardiner|potagers?|potageres?|maraicher(?:e?s?))\b(?! (?:de |des |du )(?!\d|une?\b|deux|trois|quatre|cinq|dix)[a-z])/g, "$1$2")
    .replace(/\b(planche|bac|carre)(s?) (?:de |pour )(?:la |les )?cultures? (?:de |des |du )(?=[a-z])/g, "$1$2 pour des ")
    .replace(/\b((?:sur|par|fois) \d+(?:[.,]\d+)?)( ?c?m| centimetres?| metres?)?[ ,]+(?:et )?(?:de |en |d une )?(?:hauteur|haut|profondeur) (?:de |d )?(?=\d)/g, "$1$2 sur ") // « 120 sur 80, hauteur 40 »
    // « sept bacs » s'écrit souvent « cette bacs », « cet bac », « set bacs »
    .replace(/\b((?:cree|creer|ajoute|ajouter|rajoute|rajouter|mets|met|mettre|fais|faire|installe|installer|pose|poser|place|placer|construis|construire|veux|voudrais|faut|dessine)(?: (?:moi|nous|y))?)[ -](?:moi |nous )?(cette|cet|set|sept) (bacs?|planches?|carres?)\b/g, (t, g, c, m) => `${g} ${c === "cette" && m === "planche" ? "une" : "sept"} ${m}`)
    .replace(/\bset (?=(?:bacs?|planches?|carres?)\b)/g, "sept ")
    .replace(/\b(cree|creer|ajoute|ajouter|rajoute|rajouter|installe|installer|construis|construire|dessine|mets|mettre|fais|faire|veux|voudrais)((?:[ -](?:moi|nous|y))?) (?:des|quelques|plusieurs) (?=(?:nouve\w+ )?(?:bacs|planches|carres)\b(?! \d))/g, "$1$2 deux ") // sans nombre : deux, à corriger ensuite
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
    const x = nombreMot(M[j]);
    if (x === undefined) { if (M[j] === "et" && n && v >= 20 && ["un", "une", "onze"].includes(M[j + 1])) continue; break; }
    if (x === 1000) v = Math.max(1, v) * 1000;
    else if (x === 100) v = v >= 1000 ? v - (v % 1000) + Math.max(1, v % 1000) * 100 : Math.max(1, v) * 100;
    else if (/aines?$|^paires?$/.test(M[j])) v = Math.max(1, v) * x;
    else if (x === 20 && v % 100 === 4) v += 76;
    else if (n && x >= (v % 100 >= 60 ? 20 : v % 10 ? 1 : v % 100 ? 10 : 100)) break;
    else v += x;
    n = j - i + 1;
  }
  return n ? { v, n } : null;
}
// Une longueur : « 2 m », « 1 m 80 », « un mètre quatre-vingts », « 80 cm » → { cm, n mots } ; nu : sans unité.
function mesureA(M, i) {
  const N = nombreA(M, i); if (!N) return null;
  let j = i + N.n;
  if (/^(cm|centimetres?|centis?)$/.test(M[j] || "")) return { cm: N.v, n: N.n + 1 };
  if (!/^(m|metres?)$/.test(M[j] || "")) return { cm: N.v >= 20 ? N.v : N.v * 100, n: N.n, nu: true };
  j++; let cm = N.v * 100;
  if (M[j] === "et" && /^demie?$/.test(M[j + 1] || "")) return { cm: cm + 50, n: j + 2 - i };
  const s = nombreA(M, j);
  const prof = s && /^(cm|centimetres?)$/.test(M[j + s.n] || "") && /^(de|d|en) (profond|haut)|^(profond|haut)/.test(M.slice(j + s.n + 1, j + s.n + 3).join(" ")); // « 1 m, 40 cm de profondeur » : deux mesures
  if (s && !prof && s.v < 100 && Number.isInteger(s.v) && !/^(m|metres?|kg|kilos?|g|gr|grammes?|fois|plants?|pieds?|rangs?)$/.test(M[j + s.n] || "") && !legumeA(M, j + s.n)) { cm += s.v < 10 ? s.v * 10 : s.v; j += s.n + (/^(cm|centimetres?)$/.test(M[j + s.n] || "") ? 1 : 0); }
  return { cm, n: j - i };
}
// Une protection à partir de i → { t, n } : voile d'hivernage, de forçage, tunnel nantais, filet anti-insectes. « voile » seul : selon le mois.
function protecA(M, i, mois) {
  let k = i; if (M[k] === "protection") k++;
  if (M[k] === "tunnelnantais") return { t: "tunnel", n: k + 1 - i };
  if (/^filets?$/.test(M[k] || "")) { k++; while (/^(anti|contre|a|les|aux|l|de|d|insectes?|antiinsectes?|protection|mouches?|altises?|pucerons?|pieride|mailles?|fines?)$/.test(M[k] || "")) { if (M[k] === "de" && !/^(protection|mailles?)$/.test(M[k + 1] || "")) break; if (/^(les|l|a|d)$/.test(M[k]) && !/^(insectes?|mouches?|altises?|pucerons?|mailles?)$/.test(M[k + 1] || "")) break; k++; } return { t: "filet", n: k - i }; }
  if (/^(voiles?|p17|p30)$/.test(M[k] || "")) {
    let t = M[k] === "p17" ? "forcage" : M[k] === "p30" ? "hiver" : ""; let j = k + 1; while (/^(de|d|anti|a|l)$/.test(M[j] || "")) j++;
    if (/^(hivernages?|hiver|gel|protection|p30)$/.test(M[j] || "")) { t = "hiver"; k = j; } else if (/^(forcages?|forsages?|croissance|p17)$/.test(M[j] || "")) { t = "forcage"; k = j; } else if (/^insectes?$/.test(M[j] || "")) { t = "filet"; k = j; }
    return { t: t || (mois >= 9 || mois <= 1 ? "hiver" : "forcage"), n: k + 1 - i };
  }
  return null;
}
// « 40 cm de profondeur », « profond de 40 cm » à partir de i → { cm, n }. haut : « 40 cm de haut » aussi
function profA(M, i, haut) {
  const mot = haut ? /^(profondeurs?|profonde?s?|haut|haute|hauteur)$/ : /^(profondeurs?|profonde?s?)$/, cm = (x) => Math.max(5, Math.min(200, Math.round(x.nu ? (parseFloat(x.cm) >= 500 ? x.cm / 100 : x.cm) : x.cm)));
  if (mot.test(M[i] || "")) { let k = i + 1; while (/^(de|d|est|fait|a|environ)$/.test(M[k] || "")) k++; const x = mesureA(M, k); return x ? { cm: cm(x), n: k + x.n - i } : null; }
  const x = mesureA(M, i); if (!x || (x.nu && /^une?$/.test(M[i]))) return null;
  let k = i + x.n; while (/^(de|d|en)$/.test(M[k] || "")) k++; return mot.test(M[k] || "") && !(/^profonde?s?$/.test(M[k]) && M[k + 1] === "de" && mesureA(M, k + 2)) ? { cm: cm(x), n: k + 1 - i } : null;
}
const BACS = /^(planches?|bacs?|carres?|parcelles?|plates?bandes?|platebandes?)$/, NEUF = /^nouve(au|aux|lles?)$/;
const CREER = /^(cree\w*|creation|ajoute\w*|rajoute\w*|construi\w*|fabriqu\w*|fait|faire|fais|monte[rsz]?|montee?s?|prepar\w*|install\w*|amenag\w*|ouvert\w*|ouvr\w*|mis|mets|mettre|pose[rs]?|posee?s?)$/;
const COTES = { cote: "", cotes: "", pres: "", proche: "", colle: "", collee: "", contre: "", suite: "", bout: "", long: "", bord: "", autour: "", niveau: "", sous: "", droite: "d", droit: "d", gauche: "g", derriere: "h", dessus: "h", haut: "h", devant: "b", dessous: "b", bas: "b", face: "b" };
/* « J'ai créé une nouvelle planche de 2 m sur 1,80 m à côté de la maison » : retire ces mots de M, y laisse un repère « @0 »
   et renvoie [{ l, w (cm), rond, serre, pres: id, cote, perdu: élément introuvable }]. reperes : [{ id, noms: [[mots]] }] */
function creationsA(M, reperes, valeur, avant = [], planches = []) {
  const C = [], copie = (n, k) => { if (n > 1) { C[k].lot = n; for (let q = 1; q < n; q++) C.push({ copie: k }); } };
  planchesSerre(M, C, reperes);
  for (let i = 0; i < M.length; i++) {
    if (M[i] === "plate" && /^bandes?$/.test(M[i + 1] || "")) M.splice(i, 2, "planche");
    if (/^(terrain|jardin|potager)$/.test(M[i])) { // « mon terrain fait 20 m sur 15 »
      let k = i + 1; while (/^(de|fait|mesure|est|d|environ|qui|faisant)$/.test(M[k] || "")) k++; const x = k > i + 1 && mesureA(M, k), y = x && /^(sur|par|fois)$/.test(M[k + x.n] || "") && mesureA(M, k + x.n + 1); if (!y) continue;
      const de = /^(mon|le|un|notre|ce)$/.test(M[i - 1] || "") ? i - 1 : i; M.splice(de, k + x.n + 1 + y.n - de, "@" + C.length); C.push({ el: "terrain", l: x.cm, w: y.cm }); i = de; continue;
    }
    const E = elementNeufA(M, i, C.length > 0 || avant.length > 0);
    if (E) { M.splice(E.de, E.n, "@" + C.length); C.push(E.o); copie(E.nb, C.length - 1); i = E.de; continue; }
    if (!BACS.test(M[i])) continue;
    let b = i - 1; while (NEUF.test(M[b] || "") || /^(autres?|petite?s?|grande?s?|belles?|beaux?|gros|grosse|longue|jolie?)$/.test(M[b] || "")) b--;
    const neuve = M.slice(b + 1, i).some((x) => NEUF.test(x)) || NEUF.test(M[i + 1] || ""), nb = b >= 0 && nombreA(M, b), defini = /^(la|le|cette|ce|ma|mon|l)$/.test(M[b] || "");
    if (neuve && defini) { // « dans la nouvelle planche »
      let q = C.length - 1; while (q >= 0 && C[q].el) q--; while (q > 0 && C[q].copie !== undefined) q = C[q].copie; let a = avant.length - 1; while (a >= 0 && avant[a].el) a--;
      if (q >= 0 || a >= 0) { M.splice(b, i + 1 - b, q >= 0 ? "@" + q : "§@" + a); i = b; continue; }
    }
    if (neuve && M[b] === "les" && (C.some((x) => !x.el) || avant.some((x) => !x.el))) { M.splice(b, i + 1 - b, "toutes", "les", "planches"); i = b + 2; continue; }
    const cree = M.slice(Math.max(0, b - 4), Math.max(0, b)).some((x) => CREER.test(x)) || CREER.test(M[b] || "") || (nb && C.length > 0 && /^(et|puis|plus|avec|@\d+)$/.test(M[b - 1] || "") && !/^\d/.test(M[i + 1] || "")) || (nb && C.length > 0 && !/^(dans|sur|de|d|a|les|des|la|le)$/.test(M[b - 1] || "") && !nombreA(M, i + 1) && !M.slice(0, b).some((x) => MAUVAIS_GESTE.test(x)));
    const batir = nb && (/^(cree|construi|fabriqu|amenag)/.test(M.slice(Math.max(0, b - 4), b).join("|").split("|").reverse().find((x) => CREER.test(x)) || "") || (C.length > 0 && /^(et|puis)$/.test(M[b - 1] || ""))); // « crée une planche de tomates »
    if (!neuve && !(nb && cree && (batir || (!legumeA(M, i + 2) && !legumeA(M, i + 1))))) continue;
    if (neuve && defini && !cree && !mesureA(M, M[i + 1] === "de" ? i + 2 : i + 1)) continue;
    const de = nb ? b : b + 1, o = { rond: /^rond/.test(M[i + 1] || "") || /^rond/.test(M[i - 1] || ""), ...(/^bacs?$/.test(M[i]) ? { bac: true } : {}) }, k = "@" + C.length;
    M.splice(de, i + 1 - de + (NEUF.test(M[i + 1] || "") ? 1 : 0), k); C.push(o); copie(Math.min(12, Math.round(nb?.v || 1)), C.length - 1);
    i = de;
  }
  if (!C.length) return C;
  // les numéros que ces planches porteront (comme nomLibre, dans app.js)
  const numeroter = (L) => { const n = {}; for (const mot of ["Planche", "Bac"]) n[mot] = Math.max(0, ...[...planches.map((p) => p.nom), ...avant.map((o) => o.numero || "")].map((x) => +(new RegExp("^" + mot + " (\\d{1,4})$", "i").exec(x.trim())?.[1] || 0))); for (const o of L) { const p = o.copie === undefined ? o : L[o.copie]; if (!p.el) { const mot = p.bac || p.rond ? "Bac" : "Planche"; o.numero = mot + " " + ++n[mot]; } } };
  for (let at = 0; at < M.length; at++) { const o = M[at][0] === "@" && C[+M[at].slice(1)]; if (!o) continue; if (o.el) detailsElement(M, at, o); else for (let k = at + 1; k <= at + 2; k++) if (/^(suree?leve|hors)/.test(M[k] || "") && (k === at + 1 || /^ronde?s?$/.test(M[at + 1]))) { o.bac = o.pieds = true; M.splice(k, M[k] === "hors" ? 2 : 1); break; } else if (/^(carree?s?|rectangulaires?|potagers?)$/.test(M[k] || "") && k === at + 1 && o.bac) { M.splice(k--, 1); } }
  numeroter(C);
  const rang = (i) => { let k = -1; for (let j = 0; j < M.length; j++) if (M[j][0] === "@" && (j <= i || k < 0)) k = +M[j].slice(1); return C[k]; };
  // l'endroit
  for (let i = 0; i < M.length; i++) {
    { // « un portail dans la clôture », « au milieu de la haie »
      const k = M[i] === "milieu" && M[i + 1] === "de" ? i + 2 : M[i] === "dans" ? i + 1 : 0, e = k && /^(la|ma|cette|l|une)$/.test(M[k] || "") && elementVoixA(M, k + 1);
      if (e && /^(cloture|haie)$/.test(e.t) && /^(portail|portillon)$/.test(rang(i)?.el || "")) { const a = M[i] === "milieu" && M[i - 1] === "au" ? i - 1 : i; M.splice(a, k - a, "contre"); i = a; }
    }
    if (/^(milieu|centre)$/.test(M[i])) { let a = i; while (/^(au|en|plein|dans|le|a)$/.test(M[a - 1] || "")) a--; const f = /^(du|de)$/.test(M[i + 1] || "") && /^(jardin|potager|terrain)$/.test(M[i + 2] || "") ? 3 : 1; rang(i).centre = true; M.splice(a, i + f - a); i = a - 1; continue; }
    if (M[i] === "autour" && /^(jardin|potager|terrain|parcelle)$/.test(M[i + 2] || "")) continue;
    // « une planche dans la serre », « une serre avec deux planches dedans »
    { const la = M[i] === "dans" && /^(la|ma|une|notre|cette)$/.test(M[i + 1] || "") && M[i + 2] === "serre" ? 3 : M[i] === "dedans" ? 1 : 0; let k = i - 1; while (k >= 0 && M[k][0] !== "@" && !legumeA(M, k)) k--;
      const o = la && k >= 0 && M[k][0] === "@" ? C[+M[k].slice(1)] : null, s = la === 3 || C.some((x) => x.el === "serre"); if (o && !o.el && s) { o.dans = true; M.splice(i, la); i--; continue; } }
    if (!Object.hasOwn(COTES, M[i]) || (M[i] === "sous" && M[i + 1] === "serre")) continue;
    let k = i + 1, cote = COTES[M[i]]; while (/^(de|du|des|d|la|le|les|l|a|au|ma|mon|mes|notre|tout|juste|droit|gauche|droite|cote|petit|petite|grand|grande|gros|vieux)$/.test(M[k] || "")) { cote ||= COTES[M[k]] || ""; k++; }
    if (k === i + 1 && !/^(derriere|devant|contre)$/.test(M[i])) continue;
    let x = null, n = 0;
    for (const p of reperes) for (const N of p.noms) if (N.length > n && N.every((y, j) => M[k + j] !== undefined && valeur(M[k + j]) === y)) { x = p; n = N.length; }
    if (!x) { // un élément créé dans la même phrase : « une terrasse contre la maison »
      const e = elementVoixA(M, k), moi = rang(i), T = [...avant, ...C], num = MOT_BAC.test(M[k] || "") && nombreA(M, k + 1); let q = -1;
      if (e) T.forEach((y, z) => { if (y !== moi && y.el === e.t && (!e.a || !y.aspect || y.aspect === e.a || e.a === "feuillu")) q = z; }); else if (num) q = T.findIndex((y) => y !== moi && y.numero && mots(y.numero).join(" ") === singulier(M[k]) + " " + num.v);
      if (q >= 0) { moi.presN = q; if (cote) moi.cote = cote; let a = i; while (/^(juste|tout|a|au|la|le|en|sur|vers|dans|plus|bien|l|du|collee?|situee?|placee?|pas|loin)$/.test(M[a - 1] || "")) a--; M.splice(a, k + (e ? e.n : 1 + num.n) - a); i = a - 1; continue; }
    }
    const num = !x && nombreA(M, k); if (num) { x = reperes.find((p) => p.noms.some((N) => N.length === 2 && N[0] === "planche" && N[1] === String(num.v))); n = num.n; } // « à côté de la 3 »
    if (!x && (num || !M[k] || M[k][0] === "@" || VIDES.has(M[k]) || LIENS.has(M[k]))) { if (!BACS.test(M[k] || "")) continue; n = 1 + (nombreA(M, k + 1)?.n || 0); }
    let a = i; while (/^(juste|tout|a|au|la|le|en|sur|vers|dans|plus|bien|l|du|collee?|situee?|placee?|pas|loin)$/.test(M[a - 1] || "")) a--;
    const o = rang(i); if (x) { o.pres = x.id; if (cote) o.cote = cote; } else { o.perdu = M.slice(k, k + (n || 1)).join(" "); n = n || 1; }
    M.splice(a, k + n - a); i = a - 1;
  }
  endroitTerrain(M, rang);
  // la taille : « 2 m sur 1,80 m », « 3 m de long et 80 cm de large », « 1 m de diamètre »
  const relie = /^(sur|par|fois|et|de|d|en)$/, mot = /^(longs?|longueur|larges?|largeur|diametre|cote|profondeur|hauts?|haute|hauteur)$/;
  for (let c = C.length - 1; c >= 0; c--) {
    const o = C[c], at = M.indexOf("@" + c); if (at < 0) continue;
    if (o.el === "terrain") continue;
    for (let i = at + 1; !o.el && i < M.length && M[i][0] !== "@"; i++) { const x = profA(M, i, true); if (!x) continue; let a = i; while (/^(et|avec|une?|de|d|sur|fait|a|la|sa)$/.test(M[a - 1] || "") && a - 1 > at) a--; o.prof = x.cm; o.bac = true; M.splice(a, i + x.n - a); break; }
    for (let i = at + 1; i < M.length && M[i][0] !== "@"; i++) {
      const A = mesureA(M, i); if (!A) continue; if (legumeA(M, i + A.n) || (A.nu && o.el && M[i + A.n] === undefined && !/^(de|d|fait|sur|par)$/.test(M[i - 1] || ""))) break;
      const role = (k) => { let j = k; if (/^(de|d|en|du)$/.test(M[j] || "")) j++; return mot.test(M[j] || "") ? { r: M[j], n: j + 1 - k } : { r: "", n: 0 }; };
      let j = i + A.n; const ra = role(j); j += ra.n; let s = j; while (relie.test(M[s] || "")) s++;
      const B = (s > j || ra.n) && mesureA(M, s), lie = B && (/^(sur|par|fois)$/.test(M[j] || "") || (!B.nu && !A.nu)) && !legumeA(M, s + B.n);
      if (A.nu && !lie) { i += A.n - 1; continue; }
      if (GRAMMES[M[i + A.n]]) { i += A.n - 1; continue; }
      let fin = j;
      if (lie) { fin = s + B.n; const rb = role(fin); fin += rb.n; [o.l, o.w] = /^larg/.test(ra.r) || /^long/.test(rb.r) ? [B.cm, A.cm] : [A.cm, B.cm]; const h = /^(sur|par|fois)$/.test(M[fin] || "") && mesureA(M, fin + 1); if (h && !legumeA(M, fin + 1 + h.n)) { o.prof ||= Math.max(5, Math.min(200, Math.round(h.cm))); o.bac = true; fin += 1 + h.n; } }
      else if (o.el && /^(haut|prof)/.test(ra.r)) { M.splice(i, fin - i); i--; continue; }
      else if (/^larg/.test(ra.r)) o.w = A.cm; else if (/^(diam|cote)/.test(ra.r) || o.rond || /^carre/.test(M[at + 1] || "")) { o.l = o.w = A.cm; if (/^diam/.test(ra.r)) o.rond = true; } else o.l = A.cm;
      let a = i; while (/^(de|d|fait|qui|mesure|mesurant|elle|il|faisant|environ|a|avec|dimensions?|taille)$/.test(M[a - 1] || "") && a - 1 > at) a--;
      M.splice(a, fin - a); break;
    }
    if (/^(ronde?|carree?|rectangulaire)$/.test(M[at + 1] || "")) { if (/^rond/.test(M[at + 1])) o.rond = true; M.splice(at + 1, 1); }
    if (M[at + 1] === "sous" && M[at + 2] === "serre") { o.serre = true; M.splice(at + 1, 2); }
  }
  for (let k = 0, n = C.length; k < n; k++) if (C[k].tour) { C[k].grp = "tour" + (avant.length + k); C[k].tour = "h"; for (const t of ["d", "b", "g"]) C.push({ ...C[k], tour: t, posDe: k }); }
  numeroter(C);
  return C.map((o) => {
    const { copie, ...x } = o, y = copie === undefined ? x : { ...C[copie], lot: undefined, numero: o.numero }; if (!y.el) return y;
    delete y.bac; delete y.prof; delete y.rond; if (y.surf) { if (y.l) y.w = (y.surf * 1e4) / y.l; } return y;
  });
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
  if (m === "la" && M[i + 1] === "semaine" && M[i + 2] === "derniere") return { d: il(7), n: 3 };
  if (m === "la" && M[i + 1] === "veille") return { d: il(1), n: 2 };
  if (JOURS_VOIX.includes(m)) return { d: il(((jour.getDay() - JOURS_VOIX.indexOf(m) + 6) % 7) + 1), n: 1 };
  const k = m === "le" ? 1 : 0, q = M[i + k] === "premier" ? { v: 1, n: 1 } : nombreA(M, i + k);
  if (q) {
    const p = i + k + q.n + (M[i + k + q.n] === "er" ? 1 : 0), mo = MOIS_VOIX.indexOf(M[p]);
    if (mo >= 0 && q.v >= 1 && q.v <= 31) { const a = new Date(jour.getFullYear(), mo, q.v); if (a > jour) a.setFullYear(a.getFullYear() - 1); return { d: isoVoix(a), n: p - i + 1 }; }
  }
  return null;
}
// Un poids à partir de i : « 50 g », « 2 kilos et demi », « trois quarts de kilo », « une demi-livre » → { g, n mots }. fin(p) dit si la phrase continue sur un légume.
function poidsA(M, i, fin = () => false) {
  let k = i; if (/^une?$/.test(M[k]) && /^(demie?|quart|bon|petit|gros)$/.test(M[k + 1] || "")) k++;
  if (/^(bon|petit|gros)$/.test(M[k]) && GRAMMES[M[k + 1]]) return { g: GRAMMES[M[k + 1]], n: k + 2 - i };
  if (/^demie?$/.test(M[k]) && GRAMMES[M[k + 1]]) return { g: GRAMMES[M[k + 1]] / 2, n: k + 2 - i };
  const quarts = /^quarts?$/.test(M[k]) ? { v: 1, n: 0 } : nombreA(M, k);
  if (quarts && /^quarts?$/.test(M[k + quarts.n] || "")) { let j = k + quarts.n + 1; if (["de", "d"].includes(M[j])) j++; if (GRAMMES[M[j]]) return { g: (quarts.v * GRAMMES[M[j]]) / 4, n: j + 1 - i }; }
  const N = nombreA(M, i); if (!N) return null;
  let j = i + N.n, demi = 0;
  if (/^demie?$/.test(M[j]) && GRAMMES[M[j + 1]] && N.v === 1) return { g: GRAMMES[M[j + 1]] / 2, n: j + 2 - i };
  const u = GRAMMES[M[j]]; if (!u) return null;
  j++; let g = N.v * u;
  if (M[j] === "et" && /^demie?$/.test(M[j + 1] || "")) { g += u / 2; j += 2; }
  else if (/^(et|un)$/.test(M[j]) && M[j + 1] === "quart") { g += u / 4; j += 2; }
  else if (u === 1000) { // « 2 kilos 500 », « 1 kg 5 »
    const et = M[j] === "et" ? 1 : 0, s = nombreA(M, j + et), p = s && j + et + s.n;
    if (s && s.v < 1000 && !/^(fois|kg|kilos?)$/.test(M[p] || "") && (/^(g|gr|grammes?)$/.test(M[p] || "") || (!et && !fin(p)) || ((s.v >= 100 || s.v < 10) && ["de", "d"].includes(M[p])))) { g += s.v < 10 && !/^g/.test(M[p] || "") ? s.v * 100 : s.v; j = p + (/^(g|gr|grammes?)$/.test(M[p] || "") ? 1 : 0); }
  }
  return { g: Math.round(g), n: j - i };
}
// Préparer le plan : enlever, vider, prévoir.
const OTER = /^(supprim\w*|enlev\w*|enleve\w*|retir\w*|effac\w*|vir(e|es|er|ee|ees|ez|ons)|degag\w*|elimin\w*|ote[rsz]?|otee?s?|jete[rsz]?|jetee?s?|jette)$/, VIDER = /^(vide[rz]?|videe?s?|vidons|debarrass\w*|nettoy\w*)$/;
const RASER = /^(arrach|abatt|demol|demont|detrui|deterr|ras(e|er|ee)$|coupe)/; // pour un élément du jardin : arbre, haie, cabanon…
const REMPLACER = /^(remplac\w*|substitu\w*)$/, CHANGER = /^(chang\w*|echang\w*|troqu\w*|permut\w*)$/, PREVOIR = /^(prevo\w*|prevu\w*|planifi\w*|programm\w*|ajoute[rsz]?|ajoutons|rajoute[rsz]?|rajoutons|ajouterai|rajouterai)$/;
const INTENTION = /\b(je (vais|dois|voudrais|veux|prefere\w*|souhait\w*)|on (va|veut|voudrait|doit)|nous (allons|voulons)|faut|demain|faudra|faudrait|j aimerais|je compte|je pense|reste a|(plante|seme|recolte|cueille|ramasse|repique|arrache|mett|install)(rai|rons|ra)|l annee prochaine|la saison prochaine|au printemps prochain|cette annee je mets)\b/;
// Ce qu'on met dans le sol. Les mots qui ont un autre sens (terre, bois, herbe…) ne comptent que pour une lasagne.
const SOL_VOIX = [["engraisvert", "engrais vert|moutarde|phacelie"], ["purin", "purin d ortie|purin d orties|purin de prele|purin de consoude|purin|extrait d ortie"], ["corne", "corne broyee|corne torrefiee|poudre de corne|corne"], ["sang", "sang seche|sang"], ["cendre", "cendre de bois|cendres de bois|cendre"], ["terreau", "terreau"], ["fumier", "fumier de cheval|fumier de poule|fumier de mouton|fumier de vache|fumier|crottin de cheval|crottin|fiente de poule|fiente"], ["compost", "compost maison|compost mur|compost|lombricompost|humus"], ["broyat", "broyat de bois|bois broye|broyat|brf|copeaux de bois|copeau"], ["engrais", "engrais organique|engrais naturel|engrais tomate|engrais|amendement|marc de cafe|algue|basalte|chaux"], ["paille", "paille|foin|paillis", 1], ["carton", "carton", 1], ["bois", "branche|branchage|buche|bois|rondin|brindille", 1], ["herbe", "tonte de gazon|tonte d herbe|tonte de pelouse|tonte|herbe|gazon|pelouse", 1], ["feuilles", "feuille morte|feuille", 1], ["terre", "terre de jardin|terre vegetale|terre", 1]]
  .flatMap(([m, l, flou]) => l.split("|").map((n) => ({ m, n: n.split(" "), flou: !!flou }))).sort((a, b) => b.n.length - a.n.length);
const matiereA = (M, i, tout) => SOL_VOIX.find((x) => (tout || !x.flou) && x.n.every((y, j) => M[i + j] !== undefined && singulier(M[i + j]) === singulier(y)));
const UNITES_SOL = { cm: "cm", centimetre: "cm", brouette: "brouette", seau: "seau", sac: "sac", kg: "kg", kilo: "kg", g: "g", gramme: "g", litre: "L", poignee: "poignée", pelletee: "pelletée", pelle: "pelletée", arrosoir: "arrosoir", bouchon: "bouchon" };
// « 2 brouettes de », « une couche de 5 cm de » juste avant i
function qteSolA(M, i) {
  for (let j = Math.max(0, i - 7); j < i; j++) { const N = nombreA(M, j), u = N && Object.hasOwn(UNITES_SOL, singulier(M[j + N.n] || "")) && UNITES_SOL[singulier(M[j + N.n])]; if (u && M.slice(j + N.n + 1, i).every((x) => /^(de|d|du|la|le|l|bon|beau|epaisseur)$/.test(x))) return { t: `${String(N.v).replace(".", ",")} ${u}${N.v > 1 && !/^(cm|kg|g|L)$/.test(u) ? (/eau$/.test(u) ? "x" : "s") : ""}`, cm: u === "cm" ? N.v : 0 }; }
  return null;
}
// Le geste dit à la position i : rec, pla, sem, ou « autre » (arroser, tailler… : pas suivi ici).
const AUX = new Set("ai a as avons avez ont et puis je on de d nous il elle ete est sont suis ensuite".split(" "));
function gesteA(M, i, quoi, q) {
  const m = M[i], aux = AUX.has(M[i - 1]) || i === 0 || /^(tout|bien|deja|encore|aussi|enfin|aujourdhui|hui|matin|midi|soir|hier)$/.test(M[i - 1]);
  const graine = () => M.slice(i + 1, i + 6).some((x) => /^(graines?|semences?|semis)$/.test(x));
  if (/^(recolt|cueill|ramass|arrach|deterr|preleve|moissonn|grappill)/.test(m) || (aux && /^(coupee?s?|couper|sorti(e|s|es|r)?|sors|pris(e|es)?|prendre|prends|rentree?s?|rapportee?s?|ramenee?s?|eu(e|s|es)?|obtenue?s?|trouvee?s?|donnee?s?|produite?s?|degustee?s?)$/.test(m))) return "rec";
  if (/^(arros|desherb|sarcl|butt|tuteur|binn?er?|binee?s?$|bech|tond|fertilis|eclairci|paille[rs]?$|paillee?s?$|paillage|bouillie|purin)/.test(m) || (aux && /^(taillee?s?|tailler|traitee?s?|traiter|pincee?s?|pincer|attachee?s?|attacher|nettoye\w*|protege\w*|amende\w*)$/.test(m))) return "autre";
  if (/^((re|res)?seme\w*|sement|aimer?|semailles?|germer|germination)$/.test(m) || (m === "semis" && (!quoi || M[i - 1] === "des" || M[i - 1] === "un"))) return "sem";
  if (/^(plantee?s?|plante[rsz]?)$/.test(m) && !(quoi && /^plantes?$/.test(m) && q)) return graine() ? "sem" : "pla";
  if (/^(replant|repiqu|transplant|plantations?$|install|enterre)/.test(m) || (aux && /^(mis(e|es)?|mets|mettre|placee?s?|placer|posee?s?|poser|piquee?s?|piquer|enfoncee?s?)$/.test(m))) return graine() || (M[i + 1] === "a" && /^germ/.test(M[i + 2] || "")) ? "sem" : "pla";
  return null;
}
/* → { actions: [{ quoi: rec|pla|sem|ote|prevu|supp (els : éléments entiers à supprimer), id, tout? (vider), part?, grp / pour (« à la place de »), g?, n?, rangs?, planche?, serre?, plus?, d }], inconnus: [mots], autres: [gestes non suivis], creees: [nouvelles planches], refus? }
   calc : le calcul en clair (« 3 × 50 g »), u : contenant
   planches : [{ id, nom }] */
function comprendre(texte, planches = [], jour = new Date(), objets = [], avantC = []) {
  let M = Array.isArray(texte) ? [...texte] : motsRang(texte); const actions = [], inconnus = [], autres = [];
  const valeur = (m) => { const q = nombreA([m], 0); return q ? String(q.v) : singulier(m); };
  const remplacer = (M) => { for (let i = 0; i < M.length; i++) if (REMPLACER.test(M[i]) || CHANGER.test(M[i])) { let k = i + 1; while (/^(la|le|les|l|mon|ma|mes)$/.test(M[k] || "")) k++; const j = M.findIndex((x, y) => y > k && /^(par|avec|en|contre)$/.test(x)); if (elementVoixA(M, k) && !legumeA(M, k) && j > 0) { M[i] = "supprime"; M[j] = "ajoute"; } } }; // « remplace la haie par une clôture »
  const REPERES = [...planches.map((p) => ({ id: p.id, noms: [mots(p.nom).map(valeur)] })), ...objets.map((o) => ({ id: o.id, ...(o.rangs ? { rangs: o.rangs } : {}), noms: o.noms.map((x) => mots(x).map(valeur)) }))].map((p) => ({ ...p, noms: p.noms.filter((n) => n.length) }));
  const nPlanches = (C) => [...avantC, ...C].filter((o) => !o.el && !o.tu).length, creer = () => { remplacer(M); return creationsA(M, REPERES, valeur, avantC, planches); };
  let creees = creer(); if (nPlanches(creees) < 2 && DEVOIX.recentes.length < 2 && (Array.isArray(texte) ? texte : motsRang(texte)).includes("nieme")) { M = sansRang(Array.isArray(texte) ? [...texte] : motsRang(texte)); creees = creer(); }
  const dC = avantC.length, CC = [...avantC, ...creees]; for (let i = 0; i < M.length; i++) if (M[i][0] === "@") M[i] = "@" + (+M[i].slice(1) + dC); for (const o of creees) if (o.presN !== undefined && o.presN < 0) delete o.presN;
  lieuxDits(M, planches, CC, M.some((m) => OTER.test(m) || VIDER.test(m) || REMPLACER.test(m)));
  const phrase = M.join(" "), intention = INTENTION.test(phrase), remplace = M.some((m) => REMPLACER.test(m)) || /\b(a la place|au lieu) d/.test(phrase), retire = remplace || M.some((m) => OTER.test(m) || VIDER.test(m));
  let grp = 0, echange = false, remplit = 0;
  const lasagne = /\blasagnes?\b/.test(phrase) || /\bcouches\b/.test(phrase); let nCouches = null;
  // « du fumier dans la planche 1 et la planche 2 est une lasagne » : le fumier n'en fait pas partie
  const pL = M.findIndex((m) => /^(lasagnes?|couches)$/.test(m)), iL = (i) => { for (let j = i + 1; j < pL; j++) if (lieuA(j)) return false; return true; };
  if (/\b(n (ai|avons|a|est|sont) (pas|rien|plus|jamais)|(pas|rien|jamais) (encore |pu |eu le temps )?(recolt|plant|sem|cueill|ramass|arrach|repiqu|mis\b))/.test(phrase) && !/\bpas mal\b/.test(phrase)) return { actions, inconnus, creees: [], refus: "Dites seulement ce qui est fait : la phrase dit « pas »." };
  if (intention && !retire && M.some((m) => /^(recolt|cueill|ramass)/.test(m))) return { actions, inconnus, creees: [], refus: "Dites plutôt ce qui est déjà fait, par exemple « j'ai récolté 2 kilos de tomates »." };
  const P = planches.map((p) => ({ p, n: mots(p.nom).map(valeur) })).filter((x) => x.n.length).sort((a, b) => b.n.length - a.n.length);
  let quoi = null, lieu = null, date = isoVoix(jour), q = null, dLieu = 0, dDate = 0, dVerbe = 0, plus = false, corrige = false;
  const lieuA = (i) => {
    if (M[i][0] === "§") return { ...lireLieu(M[i], planches), n: 1 };
    if (M[i][0] === "@") { // ce qui vient d'être créé : là que vont les légumes dits ensuite
      const k = +M[i].slice(1), o = CC[k], ici = /^(dans|sur|sous)$/.test(M[i - 1] || ""); if (o.el) return { rien: true, n: 1 };
      return { planche: o.lot > 1 ? undefined : M[i], planches: undefined, chaque: undefined, parmi: o.lot > 1 ? Array.from({ length: o.lot }, (_, x) => "@" + (k + x)) : undefined, auto: ici ? undefined : true, n: 1 };
    }
    for (const { p, n } of P) if (n.every((x, j) => M[i + j] !== undefined && valeur(M[i + j]) === x)) return { planche: p.id, n: n.length };
    // « dans la 2 » : la planche 2
    if (/^(la|le)$/.test(M[i]) && (/^(dans|sur)$/.test(M[i - 1] || "") || (retire && M[i - 1] === "de"))) { const x = nombreA(M, i + 1), k = x && i + 1 + x.n; if (x && !GRAMMES[M[k]] && !legumeA(M, k) && !LIENS.has(M[k])) { const y = P.find((z) => z.n.length === 2 && z.n[0] === "planche" && z.n[1] === String(x.v)); if (y) return { planche: y.p.id, n: 1 + x.n }; } }
    if (M[i] === "serre" && M[i - 1] !== "la" && M[i - 1] !== "sous" && M[i - 1] !== "en") return null;
    return M[i] === "serre" ? { serre: true, n: 1 } : null;
  };
  // Un élément du jardin nommé à partir de i ; tous : pluriel (« les arbres »)
  const REP = [...planches.map((p) => ({ id: p.id, noms: [p.nom] })), ...objets.filter((o) => !planches.some((p) => p.id === o.id))].map((o) => ({ id: o.id, noms: o.noms.map((x) => mots(x).map(valeur)).filter((x) => x.length) }));
  const elementA = (i, tous, avant) => {
    if (!avant && M[i]?.[0] === "§") { const L = lireLieu(M[i], planches); return { n: 1, els: L.planches || [L.planche] }; }
    if (!avant && M[i]?.[0] === "@") return { n: 1, els: [M[i]] };
    const dit = (n) => (avant ? n[0] === avant && n.slice(1).every((y, j) => M[i + j] !== undefined && valeur(M[i + j]) === y) && n.length > 1 : n.every((y, j) => M[i + j] !== undefined && valeur(M[i + j]) === y));
    let n = 0, els = [];
    for (const o of REP) for (const N of o.noms) if (dit(N)) { const l = N.length - (avant ? 1 : 0); if (l > n) { n = l; els = [o.id]; } else if (l === n && !els.includes(o.id)) els.push(o.id); }
    if (legumeA(M, i) && legumeA(M, i).n >= n) return null;
    if (n) return { n, els: tous || els.length < 2 ? els : els.map((x) => x + "?") };
    const E = !avant && elementVoixA(M, i), e = E ? CC.map((y, k) => (y.el === E.t && !y.tu && (!E.nom || y.nom === joliNom(E.nom)) ? "@" + k : "")).filter(Boolean) : []; if (e.length) return { n: E.n, els: tous ? e : e.slice(-1) };
    const x = !avant && BACS.test(M[i] || "") && nombreA(M, i + 1); return x && !legumeA(M, i + 1 + x.n) ? { n: 1 + x.n, perdu: `${M[i]} ${x.v}` } : null;
  };
  // La quantité annonce-t-elle le légume suivant (« 2 kilos de tomates ») ou complète-t-elle le précédent (« tomates, 2 kilos ») ?
  const ensuite = (i) => { while (LIENS.has(M[i]) && !legumeA(M, i)) i++; return !!legumeA(M, i) || !!varSeuleA(M, i) || M[i - 1] === "de" || M[i - 1] === "d"; };
  const suite = (i) => { while (LIENS.has(M[i]) && !legumeA(M, i) && !varSeuleA(M, i)) i++; return !!legumeA(M, i) || !!varSeuleA(M, i); };
  const quantite = (o, i, debut) => {
    const avant = actions[actions.length - 1];
    if (corrige) { corrige = false; if (q) { q = o; return; } if (avant && !suite(i)) { if (o.g) { delete avant.calc; avant.quoi ||= "rec"; } if (o.n && avant.g && !avant.calc) delete avant.g; Object.assign(avant, o); return; } }
    if (o.g && /^(et|plus)$/.test(M[debut - 1] || "")) { // « 1 kilo plus 500 g de tomates », « 2 kilos de tomates et 300 g »
      if (q?.g) { q = { g: q.g + o.g, calc: `${q.calc || qTxt(q)} + ${o.calc || qTxt(o)}` }; return; }
      if (avant?.g && !suite(i) && dDate === actions.length) { const { calc, n, u, ...b } = avant; actions.push({ ...b, ...o, d: isoVoix(jour) }); return; } // « 500 g hier et 300 g aujourd'hui »
      if (avant?.g && !suite(i)) { avant.calc = `${avant.calc || qTxt(avant)} + ${o.calc || qTxt(o)}`; avant.g += o.g; return; }
    }
    const der = actions[actions.length - 1], colle = o.g && der?.fin === debut && !["de", "d"].includes(M[i]); // « tomates 2 kg courgettes 1 kg »
    if ((colle || !ensuite(i)) && der && (actions.length > dVerbe || colle) && !der.g && (o.g ? der.quoi === "rec" || !der.quoi : !der.n && !der.rangs)) Object.assign(der, o, o.g ? { quoi: "rec" } : {}); else q = o;
  };
  // Un poids vient d'être lu entre i et j. « 3 courgettes de 50 g », « à 50 g pièce » : par pièce ; « 3 courgettes, 500 g », « pour 500 g », « en tout » : pour l'ensemble.
  const peser = (g, i, j) => {
    const der = actions[actions.length - 1]; let k = j, chacun = false, total = false, a = i - 1;
    while (/^(la|l|en|a|au|de|par|environ|peu|pres)$/.test(M[k] || "") && k < j + 3) k++;
    if (/^(chacune?s?|chaque|pieces?|unite|moyenne|une)$/.test(M[k] || "") && !(M[k] === "une" && M[k - 1] !== "l")) chacun = true;
    else if (/^(total|tout|ensemble)$/.test(M[k] || "")) total = true;
    const fin = chacun || total ? k + 1 : j;
    while (/^(environ|presque|peu|pres|bien|moins|plus|a)$/.test(M[a] || "") && a > i - 4) a--;
    const de = /^(de|d|a)$/.test(M[i - 1] || "") || (a !== i - 1 && /^(de|d)$/.test(M[a] || "")) || /^chacune?s?$/.test(M[a] || "") || (/^(fait|font|faisait|pese|pesent|pesait)$/.test(M[a] || "") && /^chacune?s?$/.test(M[a - 1] || ""));
    if (!suite(fin)) {
      const nus = actions.slice(dVerbe).filter((x) => !x.g && x.quoi !== "pla" && x.quoi !== "sem");
      if (chacun && nus.length > 1 && !nus.some((x) => x.n)) { for (const x of nus) { x.g = g; x.quoi = "rec"; } return fin; }
      if (total && nus.length > 1) return fin; // un poids pour plusieurs légumes : on demande le détail
      if (der?.n && !der.g && (de || chacun) && (der.quoi === "pla" || der.quoi === "sem")) return fin; // calibre des plants : sans intérêt
      if (der?.n && !der.g && !total && (chacun || (de && !(der.n > 1 && !der.u && PIECE[der.id] && g > PIECE[der.id] * 8)))) {
        if (der.n > 1) der.calc = `${der.n} × ${qTxt({ g })}`;
        der.g = der.n * g; der.quoi = "rec"; return fin;
      }
    }
    quantite({ g }, fin, i); return fin;
  };
  let corr = -1; const suitCorr = (i) => corr >= 0 && M.slice(corr + 1, i).every((x) => LIENS.has(x) || /^(plutot|non|en|dans|pas|mais|c|est|etait|un|une)$/.test(x)); // « non, plutôt des poivrons »
  for (let i = 0; i < M.length;) {
    for (const a of actions) a.pos ??= i;
    const m = M[i];
    const D = dateA(M, i, jour);
    if (D) { for (const a of actions.slice(dDate)) a.d = D.d; dDate = actions.length; date = D.d; i += D.n; continue; }
    const L = lieuA(i);
    if (L?.rien) { dLieu = actions.length; i++; continue; }
    if (L) {
      const { n, ...ou } = L, avant = actions.slice(dLieu);
      if (suitCorr(i) && actions.length) { const d = actions[actions.length - 1]; if (d.quoi !== "rec" && d.quoi !== "supp") Object.assign(d, ou); corrige = false; corr = -1; dLieu = actions.length; i += n; continue; }
      if (avant.length && !avant.every((a) => a.serre || (a.planche && !a.auto)) && (m[0] !== "@" || /^(dans|sur|sous)$/.test(M[i - 1] || ""))) { for (const a of avant) if (a.quoi !== "rec") Object.assign(a, ou); lieu = null; } else lieu = ou;
      dLieu = actions.length; i += n; continue;
    }
    if (/^(non|pardon|plutot|rectification|erreur)$/.test(m)) { corrige = true; corr = i; i++; continue; }
    if (/^(proteg|couvr|couvert|voile$)/.test(m) && M.slice(i + 1).some((_, j) => protecA(M, i + 1 + j, 0)) && !protecA(M, i, 0)) { quoi = null; i++; continue; } // « j'ai couvert la planche 2 avec un voile »
    const pro = protecA(M, i, jour.getMonth());
    if (pro) { let fin = false; for (let j = i - 1; j >= 0; j--) { if (OTER.test(M[j])) { fin = true; break; } if (/^(mis|mets|met|mettre|pos|install|couv|proteg|ajout|rajout|plant|sem)/.test(M[j])) break; }
      actions.push({ quoi: "prot", t: pro.t, ...(fin ? { parti: true } : {}), ...(lieu || {}), d: date }); i += pro.n; q = null; continue; }
    { // « la profondeur du bac 1 est de 40 cm », « le bac 1 fait 40 cm de profondeur »
      let x = profA(M, i, M.some((y) => /^bacs?$/.test(y))), n = x?.n;
      if (!x && m === "profondeur") for (let k = i + 1; k < Math.min(M.length, i + 9); k++) { const y = mesureA(M, k); if (y && (!y.nu || k > i + 3) && !nombreA(M, k - 1)) { const z = profA(["profondeur", ...M.slice(k, k + y.n)], 0); x = z; n = 1; M.splice(k, y.n); break; } }
      if (x && !(actions[actions.length - 1]?.quoi === "apport" && !/^bacs?$/.test(M.join(" ")))) { actions.push({ quoi: "prof", cm: x.cm, ...(lieu || {}), d: date }); i += n; q = null; continue; }
    }
    const X = m === "plein" && M[i + 1] === "soleil" ? ["soleil", 2] : /^(mi|demi)$/.test(m) && M[i + 1] === "ombre" ? ["matin", 2] : m === "soleil" ? (/\bmatin\b/.test(M.slice(i, i + 4).join(" ")) ? ["matin", 1] : /\b(apres|soir)\b/.test(M.slice(i, i + 5).join(" ")) ? ["aprem", 1] : ["soleil", 1]) : m === "ombre" ? ["ombre", 1] : null;
    if (X) { const a = actions[actions.length - 1]; if (a?.quoi === "expo" && !a.planche) a.x = X[0]; else actions.push({ quoi: "expo", x: X[0], ...(lieu || {}), d: date }); i += X[1]; continue; }
    const mat = quoi !== "ote" && quoi !== "rec" && !legumeA(M, i) && !/^(au|aux)$/.test(M[i - 1] || "") && matiereA(M, i, lasagne && iL(i));
    if (mat) {
      const t = qteSolA(M, i); q = null;
      if (lasagne && iL(i)) { if (!nCouches) actions.push(nCouches = { quoi: "sol", couches: [], ...(lieu || {}), d: date }); nCouches.couches.push({ m: mat.m, ...(t?.cm ? { e: t.cm } : {}) }); }
      else actions.push({ quoi: "apport", m: mat.m, ...(t ? { q: t.t } : {}), ...(lieu || {}), d: date });
      i += mat.n.length;
      let k = i; if (/^(au|aux|autour)$/.test(M[k] || "")) { while (/^(au|aux|autour|pieds?|de|d|du|des|mes|les|la|le|l|plants?)$/.test(M[k] || "")) k++; if (legumeA(M, k)) i = k + legumeA(M, k).n; } // « au pied des tomates »
      continue;
    }
    if (/^lasagnes?$/.test(m) && !nCouches) { actions.push(nCouches = { quoi: "sol", couches: [], ...(lieu || {}), d: date }); i++; continue; }
    // « remplace la mâche par un concombre », « mets un concombre à la place de la mâche », « enlève les radis », « vide la planche 2 »
    const dit = !legumeA(M, i) && (M[i - 1] === "ai" || M[i - 1] === "avons" || M[i - 1] === "est" || M[i - 1] === "sont" || M[i - 2] === "ai");
    if (REMPLACER.test(m) || (CHANGER.test(m) && /\b(par|contre|en|pour|avec)\b/.test(M.slice(i).join(" ")))) {
      echange = true; const suit = M[i + 1] === "par" || M[i + 1] === "avec";
      if (!suit) { quoi = "ote"; grp++; remplit = 0; dVerbe = actions.length; } i++; continue;
    }
    if (echange && /^(par|contre|avec|en|pour)$/.test(m) && (quoi === "ote" || quoi === "prevu")) {
      const der = actions[actions.length - 1];
      if (quoi === "prevu" && der?.pour && m === "par") { der.quoi = "ote"; der.grp = ++grp; delete der.pour; } // « … et les radis par des laitues »
      quoi = "prevu"; remplit = grp; dVerbe = actions.length; i++; continue;
    }
    if ((m === "a" && M[i + 1] === "la" && M[i + 2] === "place") || (m === "au" && M[i + 1] === "lieu") || (m === "en" && M[i + 1] === "remplacement")) {
      i += m === "a" ? 3 : 2;
      let k = i; while (/^(de|d|du|des|la|le|les|l|mes|mon|ma)$/.test(M[k] || "")) k++;
      if (k > i && (legumeA(M, k) || varSeuleA(M, k))) { // l'élément remplacé est dit après
        grp++; for (const a of actions.slice(dVerbe)) if (a.quoi !== "rec" && a.quoi !== "ote") { a.pour = grp; a.quoi ||= "prevu"; }
        remplit = grp; quoi = "ote"; dVerbe = actions.length; i = k;
      } else { remplit = grp; for (const a of actions.slice(dVerbe)) if (grp && a.quoi !== "rec" && a.quoi !== "ote") { a.pour = grp; a.quoi ||= "prevu"; } if (quoi === "ote") { quoi = "prevu"; dVerbe = actions.length; } }
      continue;
    }
    if (OTER.test(m) || RASER.test(m)) { // « supprime la planche 4 », « j'ai supprimé la mare » : l'élément entier
      let k = i + 1, pris = false;
      for (;;) {
        let a = k, tous = false; while (/^(la|le|les|l|mon|ma|mes|notre|nos|un|une|cette|ce|cet|tous|toutes|completement|entierement|vieux|vieille|grand|grande|petit|petite|moi)$/.test(M[a] || "")) { if (/^(les|mes|nos|tous|toutes)$/.test(M[a])) tous = true; a++; }
        const E = elementA(a, tous) || (pris && nombreA(M, a) && !legumeA(M, a + nombreA(M, a).n) && !GRAMMES[M[a + nombreA(M, a).n]] ? elementA(a, false, "planche") : null);
        if (!E) break;
        if (E.perdu) inconnus.push(E.perdu); else if (M[a][0] === "§") for (const x of E.els) actions.push({ quoi: "supp", els: [x], d: date }); else actions.push({ quoi: "supp", els: E.els, d: date });
        pris = true; k = a + E.n; if (/^(et|puis|ainsi|que)$/.test(M[k] || "")) k++; else break;
      }
      if (pris) { quoi = "ote"; grp++; remplit = 0; dVerbe = dLieu = actions.length; q = null; if (M[k - 1] === "et") k--; i = k; continue; }
    }
    if (OTER.test(m) || (/^arrach/.test(m) && (intention || remplace) && !dit) || (m === "plus" && /^(veux|veut|voulons|voudrais)$/.test(M[i - 1]) && /^(de|d|aucune?)$/.test(M[i + 1] || ""))) {
      const vise = M.slice(i + 1, i + 5), autre = vise.some((x) => /^(gourmands?|feuilles?|herbes?|limaces?|escargots?|pucerons?|doryphores?|chenilles?|bache|fleurs?|rejets?|stolons?|cailloux|terre|paillage)$/.test(x));
      if (autre) { quoi = "autre"; autres.push(m); } else { quoi = "ote"; grp++; remplit = 0; }
      dVerbe = actions.length; i++; continue;
    }
    const tout = (quoi === "ote" && ((m === "tout" && !legumeA(M, i + 1) && !(/^(le|l|du)$/.test(M[i + 1] || "") && legumeA(M, i + 2))) || (/^(tous|toutes|les|des)$/.test(m) && /^(legumes?|plantes?|plants?|cultures?|plantations?)$/.test(M[i + 1] === "les" ? M[i + 2] || "" : M[i + 1] || "") && !legumeA(M, i + 3) && !legumeA(M, i + 2))));
    if (tout || (VIDER.test(m) && (/^(la|le|toute?|entierement|completement|planche|bac|carre|mon|ma)$/.test(M[i + 1] || "") || lieuA(i + 1 < M.length ? i + 1 : i)))) {
      if (!tout) { quoi = "ote"; grp++; remplit = 0; dVerbe = actions.length; }
      if (!actions.some((a) => a.tout && a.grp === grp)) actions.push({ quoi: "ote", tout: true, grp, ...(lieu || {}), d: date });
      i++; while (/^(les|legumes?|plantes?|plants?|cultures?|ce|qu|qui|il|y|a|est|se|trouve|dedans|completement|entierement|tout|toute|plantations?)$/.test(M[i] || "")) i++;
      continue;
    }
    if (quoi === "ote" && /^(partout|toutes|tous)$/.test(m) && (m === "partout" || (M[i + 1] === "les" && BACS.test(M[i + 2] || "")))) { for (const a of actions.slice(dVerbe)) a.partout = true; i += m === "partout" ? 1 : 3; continue; }
    if (quoi === "ote" && m === "moitie") { q = { part: 0.5 }; i++; continue; }
    if (PREVOIR.test(m) && !(dit && /ajout/.test(m))) { const suit = actions.length > dVerbe && !actions[actions.length - 1].quoi; for (const a of actions.slice(dVerbe)) a.quoi ||= "prevu"; quoi = "prevu"; if (!suit) dVerbe = actions.length; i++; continue; }
    // « plant », « plants » et « semis » sont des noms quand un geste a déjà été dit
    let verbe = legumeA(M, i) ? null : gesteA(M, i, quoi, q);
    if (verbe === "rec" && retire && quoi === "ote" && /^(mis|mets|pris|prends)/.test(m)) verbe = null;
    if (!verbe && (intention || retire) && !dit && /^(mets|met|mettre|mettrai|mettons|mettra|mettez|placer|poser)$/.test(m)) verbe = "prevu";
    if ((verbe === "pla" || verbe === "sem") && !dit && (intention || retire)) verbe = "prevu"; // dit pour préparer, pas fait
    if (verbe) {
      let k = actions.length; while (k > 0 && !actions[k - 1].quoi) k--; // « les carottes sont semées » : le geste vient après
      const apres = k < actions.length;
      for (const a of actions.slice(k)) { a.quoi = verbe; if (lieu && verbe !== "rec") Object.assign(a, lieu); }
      if (verbe === "autre") autres.push(m);
      quoi = verbe; dVerbe = apres ? k : actions.length; i++; continue;
    }
    if (/^(treillis|grimpante?s?|palissee?s?|rames?)$/.test(m)) {
      const a = actions[actions.length - 1]; if (a && CULTURE[a.id + "-v"]) a.id += "-v"; i++; continue;
    }
    if (["encore", "autre", "autres"].includes(m) || (m === "plus" && M[i - 1] === "en")) { plus = true; if (actions.length > dVerbe && m === "plus") actions[actions.length - 1].plus = true; i++; continue; }
    let leg = legumeA(M, i), vari = null;
    if (leg?.id) { vari = varieteA(M, i, leg); if (vari) leg = { id: leg.id, n: vari.n }; }
    else if (!leg) { const d = actions[actions.length - 1], x = varSeuleA(M, i) || (d && VAR_VOIX.find((y) => y.id === d.id && y.n.length > 1 && suiteA(M, i, y.n))); if (x) { leg = { id: x.id, n: x.n.length }; vari = x; } }
    if (leg) {
      const der = actions[actions.length - 1];
      if (leg.id && der && der.id && suitCorr(i - (q ? nombreAvant(M, i) : 0)) && der.quoi !== "supp") { der.id = leg.id; delete der.v; if (vari) der.v = vari.v; Object.assign(der, q || {}); der.fin = i + leg.n; q = null; corrige = false; corr = -1; }
      else if (!leg.id) { inconnus.push((q ? qTxt(q) + " " : "") + M.slice(i, i + leg.n).join(" ")); q = null; }
      else if (!q && der && der.id === leg.id && der.fin === i) { der.fin = i + leg.n; if (vari) der.v = vari.v; } // « courge butternut » dit en deux noms
      else if (vari && der && der.id === leg.id && der.quoi === quoi && !der.v && !der.n && !der.g && !der.rangs) { Object.assign(der, { v: vari.v, ...(q || {}), fin: i + leg.n }); q = null; } // « mes tomates : 3 noires de Crimée »
      else if (quoi === "autre") { q = null; }
      else { const petit = leg.id === "tomate" && !vari && /^cerises?$/.test(M[i + leg.n - 1]); actions.push({ ...(petit ? { petit: true } : {}), quoi: q?.g ? (quoi === "pla" || quoi === "sem" ? quoi : "rec") : quoi, id: leg.id, ...(quoi === "ote" ? { grp } : remplit && quoi !== "rec" ? { pour: remplit } : {}), ...(vari ? { v: vari.v } : {}), ...(q || {}), ...(quoi !== "rec" && lieu ? lieu : {}), ...(!q && lieu?.auto && /^(de|d)$/.test(M[i - 1] || "") && M[i - 2]?.[0] === "@" ? { plein: true } : {}), ...(plus ? { plus: true } : {}), d: date, fin: i + leg.n }); q = null; plus = false; }
      i += leg.n; continue;
    }
    const der = actions[actions.length - 1];
    // « fois 3 » après coup
    if (m === "fois" && der?.g) { const x = nombreA(M, i + 1); if (x && !GRAMMES[M[i + 1 + x.n]]) { der.calc = `${x.v} × ${qTxt(der)}`; der.g *= x.v; i += 1 + x.n; continue; } }
    if (/^une?$/.test(m) && (/^(semis|semence)$/.test(M[i + 1] || "") || (/^demie?$/.test(M[i + 1] || "") && /^douzaines?$/.test(M[i + 2] || "")))) { i++; continue; }
    if (/^demie?$/.test(m) && /^douzaines?$/.test(M[i + 1] || "")) { quantite({ n: 6 }, i + 2, i); i += 2; continue; }
    const E = mesureA(M, i); if (E && !E.nu && !GRAMMES[M[i + E.n]]) { i += E.n; continue; } // « à 1 m d'écart », « 3 mètres de carottes »
    const W = poidsA(M, i, ensuite);
    if (W) { i = peser(W.g, i, i + W.n); continue; }
    const N = (m === "un" && M[i + 1] === "peu") || (/^une?$/.test(m) && /^demie?$/.test(M[i + 1] || "")) ? null : nombreA(M, i);
    if (N) {
      let j = i + N.n, v = Math.round(N.v), k = j;
      if (M[j] === "fois") { // « 3 fois 500 g »
        const x = poidsA(M, j + 1, ensuite), y = !x && nombreA(M, j + 1);
        if (x) { const e = j + 1 + x.n; quantite({ g: v * x.g, calc: `${v} × ${qTxt(x)}` }, e, i); i = e; continue; }
        if (y) { j += 1 + y.n; quantite({ n: v * y.v }, j, i); i = j; continue; }
      }
      // « 3 courgettes de 200, 300 et 250 g »
      if (der?.n && !der.g && /^(de|d|a)$/.test(M[i - 1] || "")) {
        const L = [N.v]; let e = j, x; while ((x = nombreA(M, M[e] === "et" ? e + 1 : e))) { L.push(x.v); e = (M[e] === "et" ? e + 1 : e) + x.n; }
        if (L.length > 1 && /^(g|gr|grammes?)$/.test(M[e] || "")) { der.g = L.reduce((a, b) => a + b, 0); der.calc = L.join(" + ") + " g"; der.quoi = "rec"; i = e + 1; continue; }
      }
      // « … et 2 de 100 g », « une de 200 g et une autre de 300 g »
      while (/^(autres?|petite?s?|grosses?|gros|grande?s?|belles?|beaux?)$/.test(M[k] || "")) k++;
      if (der?.n && der.quoi !== "pla" && der.quoi !== "sem" && /^(de|d|a|fait|pese)$/.test(M[k] || "")) {
        const x = poidsA(M, k + 1, ensuite), y = !x && nombreA(M, k + 1), g = x ? x.g : y && y.v >= 20 && !legumeA(M, k + 1 + y.n) ? y.v : 0, e = k + 1 + (x || y || { n: 0 }).n;
        if (g && !suite(e) && (!der.g || der.calc)) { const c = v > 1 ? `${v} × ${qTxt({ g })}` : qTxt({ g }); der.calc = der.g ? `${der.calc} + ${c}` : c; der.g = (der.g || 0) + v * g; der.quoi = "rec"; i = e; continue; }
      }
      if (/^(rang|rangee|ligne)s?$/.test(M[j] || "")) { // « 2 rangs de 10 laitues »
        const x = /^(de|d)$/.test(M[j + 1] || "") && !poidsA(M, j + 2) && nombreA(M, j + 2);
        if (x) { j += 2 + x.n; quantite({ n: v * x.v }, j, i); } else { j++; quantite({ rangs: v }, j, i); }
        i = j; continue;
      }
      k = j; while (LIENS.has(M[k]) && !/^(de|d|du|des)$/.test(M[k])) k++;
      const u = M[k] && singulier(M[k]);
      if (CONTENANTS.has(u) && !legumeA(M, k)) {
        const de = /^(de|d|a)$/.test(M[k + 1] || ""), x = de && poidsA(M, k + 2, ensuite), y = de && !x && nombreA(M, k + 2);
        if (x) { j = k + 2 + x.n; quantite({ g: v * x.g, ...(v > 1 ? { calc: `${v} × ${qTxt(x)}` } : {}) }, j, i); }
        else if (y) { j = k + 2 + y.n; quantite({ n: v * y.v }, j, i); }
        else { j = k + 1; quantite({ n: v, u }, j, i); }
        i = j; continue;
      }
      if (N.n === 1 && /^une?$/.test(m) && !legumeA(M, j) && !LIENS.has(M[j]) && !legumeA(M, j + 1)) { /* simple article */ }
      else quantite({ n: v }, j, i);
      i = j; continue;
    }
    // Un mot inconnu n'est signalé que là où l'on attend un légume ; « 3 splendides courgettes » : simple adjectif.
    const objet = q || i === 0 || LIENS.has(M[i - 1]) || /^(et|une?|mes|mon|ma|nos|quelques|autres?)$/.test(M[i - 1]) || gesteA(M, i - 1);
    if (q && !/^(de|d)$/.test(M[i - 1]) && legumeA(M, i + 1)) { i++; continue; }
    if (!VIDES.has(m) && m.length > 2 && objet && quoi !== "autre" && !CONTENANTS.has(singulier(m)) && !/^(vert|rouge|kilo|gramme)|ment$/.test(m)) { inconnus.push((q ? qTxt(q) + " " : "") + m); q = null; }
    i++;
  }
  for (const a of actions) a.pos ??= M.length;
  creees.forEach((o, c) => { let k = (o.posDe ?? c) + dC, j = M.indexOf("@" + k); while (j < 0 && k > dC) j = M.indexOf("@" + --k); o.pos = Math.max(0, j); });
  creees.forEach((o, c) => { // « trois planches avec des tomates, des carottes et des oignons » : une chacune ; « trois planches de tomates » : pleines
    if (!(o.lot > 1) || o.el) return; const k = "@" + (c + dC), at = M.indexOf(k), l = actions.filter((a) => a.parmi?.[0] === k); if (!/^(avec|de|d|pour|une)$/.test(M[at + 1] || "")) return;
    if (l.length === o.lot) l.forEach((a, i) => { a.planche = a.parmi[i]; delete a.parmi; }); else if (l.length === 1) { l[0].planches = l[0].parmi; l[0].chaque = true; delete l[0].parmi; }
  });
  for (const a of actions) {
    delete a.fin;
    if (!a.quoi && !a.g && intention) a.quoi = "prevu"; // « je voudrais 3 courgettes dans la planche 1 »
    if (a.quoi === "ote") { delete a.u; if (!a.planche) { const x = actions.find((y) => y.pour === a.grp && y.planche && y.planche[0] !== "@"); if (x) a.planche = x.planche; } }
    if (a.quoi === "prevu") delete a.u;
    if (!a.quoi && !a.g && (a.planche?.[0] === "@" || a.parmi || a.planches?.[0][0] === "@")) a.quoi = "pla"; // « une nouvelle planche avec 4 tomates »
    if ((a.quoi === "pla" || a.quoi === "sem") && a.u && !/^(godet|pot|motte|gousse|plaque)$/.test(a.u)) delete a.n; // « semé un sachet de radis »
    if (a.quoi === "pla" || a.quoi === "sem") delete a.u;
    if (a.quoi === "rec" || !a.quoi) { a.id = CULTURE[a.id].idb; } if (a.quoi === "rec") { delete a.planche; delete a.serre; delete a.planches; delete a.parmi; } }
  for (let i = actions.length; i--;) { // une demande par planche
    const a = actions[i], { planches: L, chaque } = a; for (const k of ["planche", "planches", "chaque", "parmi", "auto"]) if (a[k] === undefined || k === "chaque" || k === "auto" || k === "planches") delete a[k]; if (!L) continue;
    const part = (n, x) => (chaque ? n : Math.floor(n / L.length) + (x < n % L.length ? 1 : 0));
    actions.splice(i, 1, ...L.map((p, x) => ({ ...a, planche: p, ...(a.n ? { n: part(a.n, x) } : {}), ...(a.rangs ? { rangs: part(a.rangs, x) } : {}) })).filter((x) => (!a.n || x.n) && (!a.rangs || x.rangs)));
  }
  const solDit = actions.filter((a) => a.quoi === "apport" || a.quoi === "sol" || a.quoi === "expo" || a.quoi === "prof" || a.quoi === "prot");
  if (solDit.length) {
    if (intention && !solDit.some((a) => a.quoi === "expo" || a.quoi === "prof" || a.quoi === "prot") && actions.length === solDit.length) return { actions: [], inconnus: [], creees: [], refus: "Dites-le une fois que c'est fait, par exemple « j'ai mis du compost dans la planche 1 »." };
    for (let i = autres.length; i--;) if (/^(amend|fertilis|paill|purin)/.test(autres[i])) autres.splice(i, 1);
    actions.forEach((a, i) => { if (solDit.includes(a) && !a.planche) { const x = actions.slice(0, i).reverse().find((y) => y.planche); if (x) a.planche = x.planche; } });
  }
  // « enlève la mâche de la planche 2 et mets un concombre » : dans la même planche, à la même place
  let prec = null;
  for (const a of actions) if (a.quoi === "ote") prec = a; else if (prec && !a.pour && !a.planche && !a.serre && (a.quoi === "prevu" || a.quoi === "pla" || a.quoi === "sem")) a.pour = prec.grp;
  for (const a of actions) if (a.pour) { const x = actions.find((y) => y.grp === a.pour); if (!x) delete a.pour; else if (!a.planche && x.planche) a.planche = x.planche; else if (a.planche && x.planche && a.planche !== x.planche) delete a.pour; }
  return { actions: actions.filter((a) => a.quoi !== "autre"), inconnus, autres, creees };
}
// Combien de mots avant i disent le nombre (« plutôt huit | poivrons »)
const nombreAvant = (M, i) => { for (let n = 1; n < 5 && i - n >= 0; n++) { let x = null; for (let k = n; k < 6 && i - k >= 0; k++) { x = nombreA(M, i - k); if (x && x.n >= k - 1 && x.n <= k) return k; } } return 0; };
const qTxt = (q) => (q.part ? "la moitié" : q.g ? (q.g >= 1000 ? String(q.g / 1000).replace(".", ",") + " kg" : q.g + " g") : String(q.n || q.rangs));
// Poids proposé quand seules des pièces ou des bottes sont dites ; rien si la variété peut tout changer.
const estimer = (a) => (a.v || !a.n ? 0 : a.petit ? 12 : a.u === "botte" ? BOTTE[a.id] || 0 : a.u ? 0 : PIECE[a.id] || 0);

/* Branché par app.js, qui prête ses fonctions (comme creerJardin). */
function creerVoix({ etat, $, forme, hors, nbPlants, casesValides, base, ico, esc, uid, isoJour, jourTxt, kgTxt, cleL, recoltes, memo, rendre, info, nomBas, plants, casesDe, nouvellePlanche, reperes, poserPres, nouvelObjet, placerObjet, recopier, mettreTerrain, nomType, preciser, montrerPlanche, ouverte, avec, remettre, suivre, histo, poserHisto, allerA, versJardin, ouvrirPlanche, viser, gain, regler, tailleDite, choisi, genre, dansLaSerre, agencerSerre, contour, tourDuTerrain }) {
/* ---------- Placer sur une planche ---------- */
// Cherche la place de n plants (ou de rangs entiers) ; renvoie les cases à remplir et ce qui tient.
// dans : si donné, seulement sur ces cases (la place libérée).
function placerVoix(p, id, { n, rangs }, dans) {
  const cu = CULTURE[id], cases = { ...p.cases }, v = { ...p, cases }, [w, h] = forme(cu, p), neuves = {};
  const libre = (r, c, l, k) => { for (let i = r; i < r + k; i++) for (let j = c; j < c + l; j++) if (i >= p.rows || j >= p.cols || hors(p, i, j) || cases[i + "," + j] || (dans && !dans.has(i + "," + j))) return false; return true; };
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
  // par blocs sur toute la largeur de la planche, pour laisser le reste libre ; aligné d'abord, puis n'importe où
  for (const pas of [[h, w], [1, 1]]) for (let c = 0; c + w <= p.cols && mis < n; c += pas[1]) for (let r = 0; r + h <= p.rows && mis < n; r += pas[0]) if (libre(r, c, w, h)) { met(r, c, w, h); mis += par; }
  return { neuves, mis: Math.min(mis, n), voulu: n, plants: mis };
}

/* ---------- La dictée en direct ----------
   Une petite barre en bas, le plan au-dessus. Chaque demande comprise se crée après un court instant (DELAI), sans valider.
   Le potager est toujours recalculé à partir de son état d'avant la dictée (depart) : une demande corrigée ou annulée
   ne dérange pas les autres, et « Annuler » les enlève une à une, la dernière d'abord, même la barre fermée. */
const DELAI = 900;
let depart = null, B = null, histoAvant = [], vivant = "", faite = "", tCreer = 0, planche0 = "", vueAvant = "", dernierFait = [], cible = null;
let dedans = false; // redessiner enlève la case en cours : le navigateur envoie alors un « change » qu'il ne faut pas suivre
const surDepart = (f) => { dedans = true; try { return avec(B, f); } finally { dedans = false; } }; // lit et calcule sur le potager d'avant la dictée
// Les planches dites : { p: planche, l, w: tailles dites, pres, cote, perdu, non: annulée }
let neuves = [];
const toutes = () => [...etat().planches, ...neuves.filter((x) => !x.non && !x.el).map((x) => x.p)];
const vifs = () => dits.filter((a) => !a.non);
const carreaux = (cm, max) => Math.max(1, Math.min(max, Math.round(cm / 25)));
const metres = (c) => String(c / 4).replace(".", ",");
let dits = [], ditTexte = null, ditInconnus = [], ditAutres = [], ditRefus = "";
const VERBES = { rec: "Récolté", pla: "Planté", sem: "Semé" }, TITRES = { ...VERBES, ote: "À enlever", prevu: "À prévoir", apport: "Apporté", sol: "Sol", expo: "Exposition", prof: "Profondeur", prot: "Protection", supp: "À supprimer", regle: "Réglé" };
const auSol = (a) => a.quoi === "apport" || a.quoi === "sol" || a.quoi === "expo" || a.quoi === "prof" || a.quoi === "prot";
const surPlan = (a) => a.quoi === "ote" || a.quoi === "prevu" || a.quoi === "supp"; // prépare le plan : ni date, ni « fait »
const source = (a) => a.pour && dits.find((x) => x.grp === a.pour); // ce qui est remplacé par a
// Les planches où se trouve ce qu'il faut enlever, et ce qu'on y enlève : les plants entiers, les derniers d'abord.
const ouOter = (a) => (a.tout ? etat().planches.filter((p) => casesValides(p).length) : auPlanVoix(a.id).filter((p) => etat().planches.includes(p)));
function oterVoix(a, p) {
  if (a.tout) return { cles: Object.keys(p.cases), plants: 0 };
  const c = CULTURE[a.id], tous = plants(p).filter((t) => base(t.id) === base(a.id) && (!c.variete || !CULTURE[t.id].variete || CULTURE[t.id].variete === c.variete)), nb = (t) => nbPlants(CULTURE[t.id], t.w * t.h), total = tous.reduce((s, t) => s + nb(t), 0);
  let n = a.part ? total * a.part : a.n || Infinity; const cles = []; let ot = 0;
  for (const t of tous.reverse()) if (ot < n) { cles.push(...casesDe(t)); ot += nb(t); }
  return { cles, plants: ot, total };
}
// Avec une variété, on ne reconnaît sur le plan que la même, ou des plants dont la variété n'est pas précisée.
const auPlanVoix = (id) => toutes().filter((p) => casesValides(p).some(([, x]) => base(x) === base(id) && (!CULTURE[id].variete || !CULTURE[x].variete || CULTURE[x].variete === CULTURE[id].variete)));
function lireVoix() {
  const t = $("#ditTexte").value;
  if (t === ditTexte) return;
  if (JSON.stringify(etat()) !== vivant) figer();
  surDepart(() => comprendreDit(t)); suite();
}
function comprendreDit(t) {
  ditTexte = t;
  const z = $("#ditTexte"); z.style.height = "auto"; if (z.scrollHeight) { z.style.height = Math.min((window.visualViewport?.height || innerHeight) < 450 ? 46 : 74, z.scrollHeight + 4) + "px"; z.scrollTop = 1e5; } // les derniers mots dits restent visibles
  const R = comprendreTout(t, etat().planches, new Date(), reperes()), avant = [...neuves, ...dits], vus = {}, vu = Date.now();
  // Retrouve une demande déjà lue : la même au mot près (on garde ce qui a été corrigé à la main), ou la même encore en train d'être dite.
  const cle = (o, neuve) => { const { pos, tu, ...x } = o; const n = (k) => k + "#" + (vus[k] = (vus[k] || 0) + 1); return { sig: n(JSON.stringify(x)), sorte: n(neuve ? "neuve" + (o.el || "") : [o.quoi, o.id || o.m || o.t || o.x || o.els || o.cm].join("|")) }; };
  const reprendre = (o, c, faire) => {
    const m = avant.find((x) => x.sig === c.sig) || null, s = m || avant.find((x) => x.sorte === c.sorte), pos = o.pos, tu = !!o.tu; delete o.pos; delete o.tu;
    const y = m || (s?.touche ? s : { ...faire(), ...(s ? { k: s.k, vu: s.vu, non: s.non, oui: s.oui } : { vu }) }); Object.assign(y, c, { pos });
    if (tu !== !!y.tuDit) { y.tuDit = tu; y.non = tu; } return y;
  };
  ditInconnus = [...new Set(R.inconnus)]; ditRefus = R.refus || ""; ditAutres = [...new Set(R.autres || [])];
  neuves = R.creees.map((o) => { const c = cle(o, true), v = avant.find((x) => x.p && x.sorte === c.sorte); return reprendre(o, c, () => {
    if (o.el) return { ...o, p: { id: v ? v.p.id : uid() }, k: uid() };
    const p = nouvellePlanche(o.rond, o.bac); if (o.pieds) p.pieds = true; if (o.prof) p.prof = o.prof;
    if (o.l || o.w) { p.cols = carreaux(o.l || Math.max(o.w, p.cols * 25), p.rond ? 40 : 120); p.rows = p.rond ? p.cols : carreaux(o.w || p.rows * 25, 40); }
    if (o.serre || o.dans) p.serre = true;
    if (v) p.id = v.p.id;
    return { ...o, p, k: uid() };
  }); });
  let reste = 0, d = null;
  neuves.forEach((x, i) => { // les numéros dans l'ordre dit ; « trois planches » : l'une sous l'autre
    const o = R.creees[i]; if (o.el) return; x.p.nom = o.nomme || o.numero; x.suit = o.lot > 1 ? null : reste > 0 && !o.pres && o.presN === undefined && !o.vers ? d : null; if (o.lot > 1) reste = o.lot; reste--; d = x.p.id;
  });
  const vrai = (x) => (x?.[0] === "@" ? neuves[+x.slice(1)]?.p.id : x);
  const lus = R.actions.map((a) => [a, cle(a)]);
  dits = lus.map(([a, c]) => reprendre(a, c, () => {
    if (a.planche?.[0] === "@") a.planche = neuves[+a.planche.slice(1)].p.id;
    if (a.parmi) a.parmi = a.parmi.map((x) => neuves[+x.slice(1)].p.id);
    if (a.quoi === "regle") { const s = { ...a.set }, B = s.bouge; for (const k of ["comme", "echange"]) if (s[k]) s[k] = vrai(s[k]); if (B) s.bouge = { ...B, ...(B.pres ? { pres: vrai(B.pres) } : {}), ...(B.dans ? { dans: vrai(B.dans) } : {}) }; return { ...a, k: uid(), els: a.els.map(vrai), set: s }; }
    if (a.quoi === "supp") return { ...a, k: uid(), flou: a.els.length > 1 && a.els[0].endsWith("?"), els: a.els.map((x) => x.replace("?", "")) };
    if (auSol(a)) return { ...a, k: uid(), ou: a.planche || planche0 || "" };
    if (a.v) { a.id = avecVariete(a.id, a.v); connue(a.id); }
    a.dit = a.n;
    if (a.quoi === "rec" || !a.quoi) { const e = a.g ? 0 : estimer(a); if (e) a.est = `${a.n > 1 ? a.n + " × " : ""}${qTxt({ g: e })}`; if (e) { a.eg = a.n * e; if (a.quoi) a.g = a.eg; } return { ...a, k: uid(), unite: (a.g || 1000) < 1000 ? 1 : 1000 }; }
    if (a.quoi === "ote") {
      const la = ouOter(a); a.absent = !!a.planche && !la.some((p) => p.id === a.planche);
      return { ...a, k: uid(), ou: a.partout ? (la.length ? "tout" : "") : a.planche && !a.absent ? a.planche : a.planche ? "" : la.length === 1 && !a.tout ? la[0].id : la.some((p) => p.id === planche0) ? planche0 : "" };
    }
    if (a.pour && !(a.quoi !== "prevu" && auPlanVoix(a.id).length && a.planche && auPlanVoix(a.id).some((p) => p.id === a.planche))) return { ...a, k: uid(), ou: "place", n: a.n || 0 };
    const deja = a.quoi === "prevu" || a.parmi ? [] : auPlanVoix(a.id);
    // déjà prévu sur le plan : on coche, on ne plante pas en double (sauf « encore », « autres »)
    let ou = a.planche || "", choix = false;
    if (!a.plus && (a.planche ? deja.some((p) => p.id === a.planche) : deja.length)) ou = "deja";
    else if (!ou) choix = true; // rien de dit : l'appli choisit, et passe à la planche suivante quand c'est plein (simulerVoix)
    return { ...a, k: uid(), ou, choix, n: a.n || (a.plein ? 999 : 0) || (a.rangs ? 0 : CULTURE[a.id].place ? (CULTURE[a.id].place[1] > 1 ? 1 : 2) : nbPlants(CULTURE[a.id], 4)) };
  }));
  rendreVoix();
}
// Rejoue les plantations l'une après l'autre, sur une copie, pour savoir ce qui tient.
function simulerVoix() {
  const tailles = vifs().filter((a) => a.quoi === "regle"), regles = (p) => { const v = { ...p, cases: { ...p.cases } }; for (const a of tailles) if (a.els[0] === p.id) { if (a.set.rond) v.rond = true; const q = tailleDite(v, a.set, a.set.comme && elVoix(a.set.comme)); if (q) { v.cols = carreaux(q.l, v.rond ? 40 : 120); v.rows = v.rond ? v.cols : carreaux(q.w, 40); } if (a.set.serre) v.serre = true; } return v; };
  const etats = {}, de = (id) => (etats[id] ||= regles(toutes().find((x) => x.id === id)));
  for (const a of vifs()) if (a.quoi === "ote") {
    a.ote = null; a.libre = {};
    for (const id of a.ou === "tout" ? ouOter(a).map((p) => p.id) : a.ou ? [a.ou] : []) {
      const v = de(id), o = oterVoix(a, v); for (const k of o.cles) delete v.cases[k];
      a.libre[id] = new Set(o.cles); a.ote = { cles: (a.ote?.cles || 0) + o.cles.length, plants: (a.ote?.plants || 0) + o.plants, total: (a.ote?.total || 0) + (o.total || 0) };
    }
  }
  for (const a of vifs()) if (a.quoi === "ote" || a.quoi === "supp" || a.quoi === "regle" || auSol(a)) continue; else if (a.ou === "place") { // là où quelque chose vient d'être enlevé ; sans nombre dit : toute la place libérée
    const x = source(a), freres = vifs().filter((y) => y.pour === a.pour && y.ou === "place" && !y.n && !y.rangs); let reste = a.n || Infinity; a.place = { mis: 0, plants: 0, voulu: a.n || 0, neuves: {} };
    for (const [id, cles] of Object.entries(x?.libre || {})) {
      let dans = cles; if (freres.length > 1 && !a.n) { const l = [...cles].sort((p, q) => p.split(",")[1] - q.split(",")[1] || p.split(",")[0] - q.split(",")[0]), i = freres.indexOf(a), t = Math.ceil(l.length / freres.length); dans = new Set(l.slice(i * t, (i + 1) * t)); } // deux remplaçants : moitié-moitié
      const pose = (o, d) => { const v = de(id), r = placerVoix(v, a.id, o, d); Object.assign(v.cases, r.neuves); a.place.mis += r.mis; a.place.plants += r.plants; reste -= r.mis; };
      if (a.rangs) pose({ rangs: a.rangs }); else { pose({ n: reste === Infinity ? 9999 : reste }, dans); if (reste > 0 && (a.n || !a.place.mis)) pose({ n: a.n ? reste : 1 }); }
      if (reste <= 0) break;
    }
  } else if (a.choix && a.quoi && a.quoi !== "rec") repartir(a, de);
  else if (a.quoi && a.quoi !== "rec" && a.ou && a.ou !== "deja") {
    const v = de(a.ou); a.suite = null;
    a.place = placerVoix(v, a.id, a); if (a.plein && a.n === 999) a.place.voulu = a.place.mis; etats[a.ou] = { ...v, cases: { ...v.cases, ...a.place.neuves } };
  } else a.place = null;
  return etats;
}
/* Sans planche dite : on reste dans celle dont on parlait tant qu'il y a de la place, sinon la première où tout tient,
   sinon on remplit et la suite va dans les planches suivantes. Une fois créé, le choix ne bouge plus. */
function repartir(a, de) {
  const T = toutes().filter((p) => !a.serre || p.serre), V = vifs(), avant = V.slice(0, V.indexOf(a)).reverse().find((x) => x.ou && T.some((p) => p.id === x.ou)), lot = a.parmi && T.filter((p) => a.parmi.includes(p.id));
  const derniere = avant && (avant.suite?.length ? avant.suite[avant.suite.length - 1] : avant.ou), garde = estFaite(a) && T.some((p) => p.id === a.ou) ? a.ou : "", depuis = garde || (lot?.length ? (lot.some((p) => p.id === derniere) ? derniere : lot[0].id) : derniere || planche0);
  const i = Math.max(0, T.findIndex((p) => p.id === depuis)), ordre = [...T.slice(i), ...T.slice(0, i)], veut = a.rangs ? { rangs: a.rangs } : { n: a.n };
  const tout = ordre.find((p) => { const x = placerVoix(de(p.id), a.id, veut); return x.mis >= x.voulu; }), l = garde && tout?.id !== garde ? ordre : tout ? [tout] : ordre;
  a.place = { mis: 0, plants: 0, voulu: a.rangs || a.n, neuves: {} }; a.ou = ""; a.suite = [];
  for (const p of l) {
    const reste = a.place.voulu - a.place.mis; if (reste <= 0) break; const v = de(p.id), x = placerVoix(v, a.id, a.rangs ? { rangs: reste } : { n: reste }); if (!x.mis) continue;
    Object.assign(v.cases, x.neuves); a.place.mis += x.mis; a.place.plants += x.plants; if (a.ou) a.suite.push(p.id); else a.ou = p.id;
  }
}
const elDe = (id) => reperes().find((o) => o.id === id) || etat().planches.find((p) => p.id === id);
// L'élément du plan, ou celui qui vient d'être dit
const elVoix = (id) => etat().planches.find((p) => p.id === id) || (etat().objets || []).find((o) => o.id === id) || ((x) => x && (x.el ? { id, type: x.el, l: nomType(x).l, w: nomType(x).w, aspect: x.aspect, nom: nomType(x).nom } : x.p))(neuves.find((x) => x.p.id === id && !x.non));
const nomEl = (id) => { const o = elVoix(id); return o ? (o.cols ? o.nom : reperes().find((x) => x.id === id)?.nom || o.nom || nomType({ el: o.type }).nom) : ""; };
const enMetres = (q, o) => { const m = (cm) => String(Math.round(cm) / 100).replace(".", ","), c = (cm, max) => (o.cols ? carreaux(cm, max) * 25 : cm); return o.rond || nomType({ el: o.type || "maison" }).rond ? `Ø ${m(c(q.l, 40))} m` : `${m(c(q.l, 120))} × ${m(c(q.w, 40))} m`; };
// La taille d'un élément après ce réglage (et ceux dits avant lui)
function tailleApres(a) { let o = elVoix(a.els[0]); if (!o) return null; o = { ...o }; for (const x of dits) { if (x !== a && (x.non || x.quoi !== "regle" || x.els[0] !== a.els[0])) continue; if (x.set.rond) o.rond = true; const q = tailleDite(o, x.set, x.set.comme && elVoix(x.set.comme)); if (x === a) return q && { q, o }; if (q) { if (o.cols) { o.cols = carreaux(q.l, 120); o.rows = carreaux(q.w, 40); } else { o.l = q.l; o.w = q.w; } } } return null; }
const OU_VERS = { h: "en haut", b: "en bas", g: "à gauche", d: "à droite", N: "au nord", S: "au sud", E: "à l'est", O: "à l'ouest", c: "dans un coin" }, BOUGE = { h: "vers le haut", b: "vers le bas", g: "vers la gauche", d: "vers la droite", N: "vers le nord", S: "vers le sud", E: "vers l'est", O: "vers l'ouest" };
function resumeRegle(a) {
  const s = a.set, B = s.bouge, t = tailleApres(a), cm = (v) => (v >= 100 ? String(v / 100).replace(".", ",") + " m" : v + " cm");
  return [t && enMetres(t.q, t.o), s.rond && "rond", s.genre && { sol: "au sol", bac: "en bac", pieds: "en bac surélevé" }[s.genre], s.prof && `${s.prof} cm de profondeur`, s.aspect && (ASPECTS_JARDIN[s.aspect] || "").toLowerCase(), s.bord && `contour ${BORDS[s.bord][0].toLowerCase()}`, s.litres && `${s.litres.toLocaleString("fr-FR")} L`, s.poules && `${s.poules} poules`, s.coq && "un coq", Number.isFinite(s.age) && `${s.age} ans`, s.serre && "sous serre", s.nom && `s'appelle « ${esc(s.nom)} »`, s.tourne && `tourné de ${Math.abs(s.tourne)}°`, s.sens && (s.sens === "v" ? "à la verticale" : "à l'horizontale"), s.echange && `échangé avec ${esc(nomEl(s.echange))}`,
    B && (B.pres ? `près de : ${esc(nomEl(B.pres))}` : B.dans ? "dans la serre" : B.centre ? "au milieu" : B.dx ? `${cm(B.cm)} ${BOUGE[B.dx]}` : [...B.vers].map((v) => OU_VERS[v]).join(" "))].filter(Boolean).join(" · ") || "Rien à changer";
}
const surTerrain = (a) => !!(a.set.bouge || a.set.tourne || a.set.sens || a.set.echange);
const pretRegle = (a) => !!elVoix(a.els[0]) && Object.keys(a.set).some((k) => k !== "perdu") && (!surTerrain(a) || avecTerrain() || !!terrainDit());
const pretVoix = (a) => (!a.quoi ? false : a.quoi === "regle" ? pretRegle(a) : a.quoi === "supp" ? !a.flou && !!a.oui : auSol(a) ? !!a.ou : a.quoi === "ote" ? !!a.ote?.cles : a.quoi === "rec" ? a.g > 0 : a.ou === "deja" || (a.place && a.place.mis > 0));
function rendreVoix() {
  orphelins(); simulerVoix();
  const htmls = [...neuves.map((x) => {
    if (x.el) return [x, carteElement(x)];
    const { p } = x, dit = (cm, c) => cm && Math.abs(cm - c * 25) > 1;
    return [x, `${teteDit(x, "", esc(p.nom), `${p.rond ? "nouveau bac rond" : p.bac ? "nouveau bac" : "nouvelle planche"}, ${p.rond ? `Ø ${metres(p.cols)}` : `${metres(p.cols)} × ${metres(p.rows)}`} m${p.prof ? `, ${p.prof} cm de profondeur` : ""}${p.serre ? ", sous serre" : ""}`)}<div class="dit-corps">
      <div class="dit-champ dit-taille"><input type="text" inputmode="decimal" data-t="cols" value="${metres(p.cols)}" aria-label="${p.rond ? "Diamètre" : "Longueur"} en mètres">${p.rond ? "" : `<span>×</span><input type="text" inputmode="decimal" data-t="rows" value="${metres(p.rows)}" aria-label="Largeur en mètres">`}<em>m</em></div>
      ${etat().terrain ? `<label class="dit-champ"><span class="ou">Où ?</span><select data-t="pres" aria-label="Où ?"><option value="">Au milieu</option>${reperes().map((o) => `<option value="${o.id}" ${o.id === x.pres ? "selected" : ""}>Près de : ${esc(o.nom)}</option>`).join("")}</select></label>` : ""}
      ${x.perdu ? `<p class="alerte">« ${esc(x.perdu)} » n'est pas sur votre plan.</p>` : ""}<p class="note">${dit(x.l, p.cols) || dit(x.w, p.rows) ? "Arrondi : le plan avance par carrés de 25 cm. " : ""}${etat().terrain ? "Vous pourrez la glisser avec le doigt." : ""}</p></div>`];
  }), ...dits.filter((a) => a.quoi !== "regle" || elVoix(a.els[0])).map((a) => {
    if (a.quoi === "regle") {
      const tete = teteDit(a, "", esc(nomEl(a.els[0])), resumeRegle(a)), t = tailleApres(a), cm = (v) => String(Math.round(v) / 100).replace(".", ","), rond = t && /^Ø/.test(enMetres(t.q, t.o)); if (a.non) return [a, tete];
      return [a, `${tete}<div class="dit-corps">${t ? `<div class="dit-champ dit-taille"><input type="text" inputmode="decimal" data-t="l" value="${cm(t.q.l)}" aria-label="${rond ? "Diamètre" : "Longueur"} en mètres">${rond ? "" : `<span>×</span><input type="text" inputmode="decimal" data-t="w" value="${cm(t.q.w)}" aria-label="Largeur en mètres">`}<em>m</em></div>${t.o.cols && (Math.abs(t.q.l % 25) > 1 || (!rond && Math.abs(t.q.w % 25) > 1)) ? '<p class="note">Arrondi : le plan avance par carrés de 25 cm.</p>' : ""}` : ""}${a.set.perdu ? `<p class="alerte">« ${esc(a.set.perdu)} » n'est pas sur votre plan.</p>` : ""}${surTerrain(a) && !avecTerrain() && !terrainDit() ? '<p class="alerte">Dites d\'abord la taille du terrain : « mon terrain fait 20 mètres sur 15 ».</p>' : ""}</div>`];
    }
    const c = a.quoi === "supp" ? { nom: a.flou || a.els.length > 1 ? `${elDe(a.els[0]).nom} × ${a.els.length}` : elDe(a.els[0]).nom } : a.tout ? { nom: "Tout" } : a.quoi === "apport" ? { nom: MATIERES[a.m][0] } : a.quoi === "sol" ? { nom: "Lasagne" } : a.quoi === "expo" ? { nom: EXPOS[a.x] } : a.quoi === "prof" ? { nom: a.cm + " cm" } : a.quoi === "prot" ? { nom: PROTECS[a.t].nom } : CULTURE[a.id], tete = teteDit(a, a.tout || a.quoi === "supp" || auSol(a) ? "" : ico(c), `${esc(c.court || c.nom.split(" (")[0])}${c.variete ? ` ${esc(c.variete)}` : ""}`, esc(resumeDit(a)));
    if (a.non) return [a, tete];
    let corps;
    if (!a.quoi) corps = `<p>Qu'avez-vous fait ?</p><div class="actions">${Object.entries(VERBES).map(([k, t]) => `<button type="button" class="btn" data-quoi="${k}">${t}</button>`).join("")}</div>`;
    else if (a.quoi === "rec") corps = `<label class="dit-champ"><span>${a.g ? "Poids" : a.n ? `${a.n} ${(a.u || "pièce") + (a.n > 1 ? (/eau$/.test(a.u || "") ? "x" : "s") : "")}, poids` : "Quel poids ?"}</span><input type="number" inputmode="decimal" min="0" step="any" data-v="g" value="${a.g ? a.g / a.unite : ""}" placeholder="0" aria-label="Poids en ${a.unite === 1 ? "grammes" : "kilos"}"><em>${a.unite === 1 ? "g" : "kg"}</em></label>${a.calc ? `<p class="note calc">${a.calc} = ${qTxt(a)}</p>` : a.est && a.g ? `<p class="note calc">Estimé, ${a.est} environ. Corrigez si vous avez pesé.</p>` : ""}`;
    else if (a.quoi === "supp") {
      const dedans = [...new Set(etat().planches.filter((p) => a.els.includes(p.id)).flatMap((p) => casesValides(p).map(([, id]) => nomBas(CULTURE[id]))))];
      corps = a.flou ? `<p class="alerte">Vous en avez ${a.els.length} : touchez celui à enlever sur le plan, puis « Supprimer ».</p>` : `<button type="button" class="btn rouge" data-oui="1">Oui, supprimer</button><p class="note">${dedans.length ? `Avec ce qui est dedans : ${dedans.slice(0, 5).join(", ")}${dedans.length > 5 ? "…" : ""}.` : a.els.length > 1 ? "Tous seront retirés du plan." : "Sera retiré du plan."}</p>`;
    }
    else if (auSol(a)) corps = `<label class="dit-champ"><span class="ou">Où ?</span><select data-v="ou" aria-label="Où ?">${a.ou ? "" : '<option value="" selected>Choisir une planche</option>'}${toutes().map((p) => `<option value="${p.id}" ${p.id === a.ou ? "selected" : ""}>${esc(p.nom)}</option>`).join("")}</select></label>` +
      (a.quoi === "expo" ? "" : a.quoi === "prot" ? (a.parti ? '<p class="note">Sera noté comme retiré.</p>' : "") : a.quoi === "prof" ? (toutes().some((p) => p.id === a.ou && !estBac(p)) ? '<p class="note">Cette planche deviendra un bac.</p>' : "") : a.quoi === "apport" ? (a.q ? `<p class="note">${esc(a.q)}</p>` : "") : `<p class="note">${a.couches.length ? "Du fond vers le haut : " + a.couches.map((x) => MATIERES[x.m][0].toLowerCase() + (x.e ? ` ${x.e} cm` : "")).join(", ") + "." : "Vous pourrez détailler les couches avec « Sol »."}</p>`);
    else if (a.quoi === "ote") {
      const la = ouOter(a), x = a.ote, tous = !x || x.plants >= x.total;
      corps = !la.length ? `<p class="alerte">Il n'y en a pas sur votre plan.</p>` : `${a.absent ? `<p class="alerte">Il n'y en a pas dans ${esc(etat().planches.find((p) => p.id === a.planche)?.nom || "cette planche")}.</p>` : ""}<label class="dit-champ"><span class="ou">D'où ?</span><select data-v="ou" aria-label="D'où ?">${a.ou ? "" : '<option value="" selected>Choisir une planche</option>'}${la.map((p) => `<option value="${p.id}" ${p.id === a.ou ? "selected" : ""}>${esc(p.nom)}</option>`).join("")}${la.length > 1 ? `<option value="tout" ${a.ou === "tout" ? "selected" : ""}>Toutes les planches</option>` : ""}</select></label>` +
        (x ? `<p class="note">${a.tout ? "Tout ce qui est planté sera enlevé." : tous ? (x.plants > 1 ? `Les ${x.plants} plants seront enlevés.` : "Le plant sera enlevé.") : `${x.plants} plants enlevés sur ${x.total}.`.replace(/^1 plants enlevés/, "1 plant enlevé")}</p>` : "");
    } else {
      const deja = a.quoi === "prevu" ? [] : auPlanVoix(a.id), x = a.place, src = source(a);
      corps = `<label class="dit-champ"><span class="ou">Où ?</span><select data-v="ou" aria-label="Où ?">${src ? `<option value="place" ${a.ou === "place" ? "selected" : ""}>À la place : ${src.tout ? "tout" : nomBas(CULTURE[src.id])}</option>` : ""}${deja.length ? `<option value="deja" ${a.ou === "deja" ? "selected" : ""}>Déjà au plan : cocher</option>` : ""}${a.ou ? "" : '<option value="" selected>Choisir une planche</option>'}${toutes().map((p) => `<option value="${p.id}" ${p.id === a.ou ? "selected" : ""}>Ajouter dans ${esc(p.nom)}${a.suite?.length && p.id === a.ou ? " et la suite" : ""}</option>`).join("")}</select></label>` +
        (a.choix && !a.ou && x && !x.mis ? `<p class="alerte">Plus assez de place dans vos planches. Dites « ajoute une planche » pour continuer.</p>` : "") +
        (a.ou && a.ou !== "deja" && x ? (a.rangs ? "" : `<label class="dit-champ"><span>Nombre de plants</span><input type="number" inputmode="numeric" min="1" max="999" data-v="n" value="${a.n || x.plants || ""}" aria-label="Nombre de plants"></label>`) +
          `<p ${x.mis && x.mis >= x.voulu && !a.rangs && (!a.n || x.plants <= a.n) ? "hidden" : ""} class="${x.mis < x.voulu ? "alerte" : "note"}">${!x.mis ? (src && !src.ou ? "Choisissez d'abord d'où l'enlever." : "Pas de place dans cette planche.") : x.mis < x.voulu ? `Il n'y a de la place que pour ${x.mis}${a.rangs ? " rang" + (x.mis > 1 ? "s" : "") : ""}.` : a.rangs ? `${a.rangs} rang${a.rangs > 1 ? "s" : ""}, environ ${x.plants} plants.` : x.plants > a.n ? `La place sera remplie : environ ${x.plants} plants.` : ""}</p>` : "");
    }
    if (a.place && a.quoi !== "rec") { // plantation ou prévision dans une planche trop à l'ombre
      const ids = a.ou === "place" ? Object.keys(source(a)?.libre || {}) : [a.ou], dite = (id) => vifs().filter((y) => y.quoi === "expo" && y.ou === id).pop()?.x || toutes().find((p) => p.id === id)?.expo;
      if (ids.some((id) => manqueSoleil(dite(id), a.id))) corps += `<p class="alerte">Pas assez de soleil ici pour ce légume.</p>`;
    }
    return [a, `${tete}<div class="dit-corps">${corps}</div>`];
  })].sort((x, y) => x[0].pos - y[0].pos).map(([x, h]) => `<div class="dit ${classeDit(x)}" ${x.p ? `data-n="${x.p.id}"` : `data-k="${x.k}"`}>${h}</div>`);
  $("#ditListe").innerHTML = htmls.join("") + (ditRefus ? `<p class="alerte">${ditRefus}</p>` : "") + (ditAutres.length ? `<p class="alerte">Arroser, tailler, pailler… ne se comptent pas ici : écrivez-le plutôt dans « Mes notes ».</p>` : "") + (ditInconnus.length ? `<p class="alerte">Pas compris, donc pas ajouté : ${ditInconnus.map((x) => `« ${esc(x)} »`).join(", ")}.</p>` : "") +
    (!ditTexte.trim() && !etat().terrain && !etat().planches.length ? '<p class="note">Commencez par la taille : « Mon terrain fait 10 mètres sur 8 ». Puis : « Ajoute trois planches, avec des tomates dans la première ».</p>' : "") +
    (!dits.length && !neuves.length && !ditRefus && !ditAutres.length && !ditInconnus.length && ditTexte.trim().length > 8 ? '<p class="note">Je n\'ai pas encore reconnu de légume.</p>' : "");
  $("#ditDlg").classList.toggle("parle", !!ditTexte.trim());
  if (!$("#ditListe .dit.ouvert")) $("#ditListe").scrollTop = 1e5; // la dernière demande dite
  majBoutons();
}
// Un élément du jardin (maison, serre, arbre…) en train d'être créé
function carteElement(x) {
  const T = x.el === "terrain" ? { nom: "Terrain", l: x.l, w: x.w } : nomType(x), cm = (v) => String(Math.round(v) / 100).replace(".", ","), l = x.l || T.l, w = T.rond ? l : x.w || T.w, dim = T.point ? "" : T.rond ? `Ø ${cm(l)} m` : x.tour ? "tout le côté" : `${cm(l)} × ${cm(w)} m`, champ = (t, v, n) => `<input type="text" inputmode="decimal" data-t="${t}" value="${cm(v)}" aria-label="${n} en mètres">`;
  const cotes = { h: "en haut", b: "en bas", g: "à gauche", d: "à droite" }, sansPlan = !neuvePrete(x);
  return `${teteDit(x, "", esc(T.nom), [x.non ? "" : "Créé", dim, x.tour ? cotes[x.tour] : "", x.bord ? `contour ${BORDS[x.bord][0].toLowerCase()}` : "", x.litres ? `${x.litres.toLocaleString("fr-FR")} L` : "", x.poules ? `${x.poules} poules` : "", Number.isFinite(x.age) ? `${x.age} ans` : ""].filter(Boolean).join(" · "))}<div class="dit-corps">${sansPlan ? '<p class="alerte">Dites d\'abord la taille du terrain : « mon terrain fait 20 mètres sur 15 ».</p>' : ""}
    ${T.point || x.tour ? "" : `<div class="dit-champ dit-taille">${champ("l", l, T.rond ? "Diamètre" : "Longueur")}${T.rond ? "" : `<span>×</span>${champ("w", w, "Largeur")}`}<em>m</em></div>`}
    ${etat().terrain && x.el !== "terrain" && !x.tour ? `<label class="dit-champ"><span class="ou">Où ?</span><select data-t="pres" aria-label="Où ?"><option value="">Place conseillée</option>${reperes().map((o) => `<option value="${o.id}" ${o.id === x.pres ? "selected" : ""}>Près de : ${esc(o.nom)}</option>`).join("")}</select></label>` : ""}
    ${x.perdu ? `<p class="alerte">« ${esc(x.perdu)} » n'est pas sur votre plan.</p>` : ""}<p class="note">Vous pourrez ${x.el === "terrain" ? "le changer avec « Terrain »" : "le glisser avec le doigt"}.</p></div>`;
}
const terrainDit = () => neuves.find((y) => y.el === "terrain" && !y.non), avecTerrain = () => (depart ? /"terrain":\{/.test(depart) : !!etat().terrain);
const neuvePrete = (x) => !x.el || x.el === "terrain" || avecTerrain() || !!terrainDit();
const estFaite = (x) => dernierFait.includes(x.k);
const classeDit = (x) => (x.non ? "non" : ((x.p ? neuvePrete(x) : pretVoix(x)) ? (estFaite(x) ? "fait" : "vient") : "attend ouvert") + (x.ouvert ? " ouvert" : ""));
const teteDit = (x, image, nom, texte) => `<div class="dit-tete">${image ? `<span class="mini">${image}</span>` : ""}<b>${nom}<small>${texte}</small></b>${x.non ? '<button type="button" class="lien" data-remet="1">Remettre</button>' : `${x.quoi === "supp" ? "" : `<button type="button" class="lien" data-edit="1" aria-expanded="${!!x.ouvert}" aria-label="${x.ouvert ? "Fermer" : "Modifier"} : ${nom}">${x.ouvert ? "Fermer" : "Modifier"}</button>`}<button type="button" class="lien rouge" data-non="1" aria-label="Annuler : ${nom}">Annuler</button>`}</div>`;
// Une demande en quelques mots : « Planté × 6, Planche 1 »
function resumeDit(a) {
  const ou = [a.ou, ...(a.suite || [])].map((id) => toutes().find((p) => p.id === id)?.nom).filter(Boolean).join(" + ") || (a.ou === "place" ? "à la place" : a.ou === "tout" ? "toutes les planches" : ""), jour = a.quoi && !surPlan(a) && a.d !== isoJour() ? ` le ${jourTxt(a.d)}` : "";
  const n = a.quoi === "rec" ? (a.g ? `${a.est || a.calc ? " : " + (a.est ? "environ " : "") : " : "}${kgTxt(a.g)}` : "") : a.quoi === "ote" ? (a.ote?.plants ? ` × ${a.ote.plants}` : "") : a.rangs ? ` : ${a.rangs} rang${a.rangs > 1 ? "s" : ""}` : a.id && a.ou !== "deja" ? (a.place?.mis ? ` × ${a.place.plants && !a.n ? a.place.plants : Math.min(a.n || a.place.mis, a.place.mis)}` : "") : a.n && a.id ? ` × ${a.n}` : "";
  return a.quoi ? TITRES[a.quoi] + n + jour + (ou ? `, ${ou}` : "") : "Qu'avez-vous fait ?";
}
function majBoutons() { const L = [...neuves, ...dits], b = $("#ditAnnuler"), reste = L.some((x) => !x.non); b.disabled = !L.length; b.textContent = reste || !L.length ? "Tout annuler" : "Tout remettre"; }
/* Une unité = une demande : une planche créée, un légume, ou un échange (ce qu'on enlève et ce qui le remplace). */
function unites() {
  const U = new Map();
  for (const x of [...neuves, ...dits]) { const g = x.grp || x.pour, k = g ? "g" + g : x.k; if (!U.has(k)) U.set(k, { pos: x.pos, membres: [] }); const u = U.get(k); u.membres.push(x); u.pos = Math.min(u.pos, x.pos); }
  const l = [...U.values()];
  for (const u of l) if (u.membres[0].p) for (const v of l) if (v !== u && v.membres.some((a) => a.ou === u.membres[0].p.id)) u.pos = Math.min(u.pos, v.pos - 0.5); // « 4 tomates dans une nouvelle planche »
  for (const u of l) if (u.membres[0].el === "terrain") u.pos = -1; // le terrain d'abord : le reste s'y pose
  return l.sort((a, b) => a.pos - b.pos);
}
const uniteDe = (x) => unites().find((u) => u.membres.includes(x));
// Une planche annulée : ce qui devait y aller attend une autre place, et la retrouve si on la remet.
function orphelins() { for (const a of dits) { if (a.choix) continue; const x = neuves.find((y) => y.p.id === (a.ou || a.ouAvant)); if (x?.non && a.ou) { a.ouAvant = a.ou; a.ou = ""; } else if (x && !x.non && !a.ou && a.ouAvant) { a.ou = a.ouAvant; } } }
const redire = () => { surDepart(rendreVoix); suite(true); };
// Crée ce qui est mûr tout de suite, et revient quand le reste le sera.
function suite(vite) {
  clearTimeout(tCreer);
  if (!vite && document.activeElement?.matches("#ditListe input")) { tCreer = setTimeout(suite, 400); return; } // une correction est en train d'être tapée
  creer(vite);
  const t = Math.min(...[...neuves, ...dits].filter((x) => !x.non && !estFaite(x) && (x.p ? neuvePrete(x) : pretVoix(x))).map((x) => x.vu + DELAI - Date.now()));
  if (Number.isFinite(t)) tCreer = setTimeout(suite, Math.max(40, t));
}
function creer(vite) {
  if (JSON.stringify(etat()) !== vivant) return figer();
  const mur = (x) => vite === "tout" || estFaite(x) || Date.now() - x.vu >= DELAI - 5;
  const L = unites().map((u) => u.membres.filter((x) => !x.non && (x.p ? neuvePrete(x) : pretVoix(x)) && mur(x) && (!x.el || x.el === "terrain" || avecTerrain() || mur(terrainDit())) && !neuves.some((n) => (n.p.id === x.ou || x.els?.includes(n.p.id)) && !mur(n)))).filter((l) => l.length && !l.some((a) => a.pour && !l.some((y) => y.grp === a.pour) && a.ou === "place"));
  const cle = JSON.stringify(L.map((l) => l.map(({ vu, ouvert, pos, sig, sorte, touche, tuDit, dire, place, ote, libre, ouAvant, ...x }) => x)));
  if (cle === faite) return;
  const avantS = JSON.parse(vivant), avant = dernierFait, vieux = faite ? JSON.parse(faite).flat() : []; faite = cle; dernierFait = L.flat().map((x) => x.k);
  const photos = []; let r = null;
  for (let n = 0; n <= L.length; n++) {
    const s = JSON.parse(depart); remettre(s); suivre();
    if (n) { r = appliquer(L.slice(0, n).flat()); preciser(r.precis); if (n < L.length) suivre(); }
    if (n < L.length) photos.push(n ? JSON.stringify(s) : depart);
  }
  faits = r ? r.fait : []; poserHisto([...histoAvant, ...photos]);
  rendre(); if (etat().terrain && !avantS.terrain) versJardin(); vivant = JSON.stringify(etat());
  surDepart(rendreVoix);
  // Montrer ce qui vient de changer
  const neufs = L.flat().filter((x) => !avant.includes(x.k)), change = neufs.length ? neufs : L.flat().filter((x) => { const y = vieux.find((z) => z.k === x.k); return y && JSON.stringify([y.ou, y.n, y.p?.cols, y.p?.rows, y.pres, y.set]) !== JSON.stringify([x.ou, x.n, x.p?.cols, x.p?.rows, x.pres, x.set]); }), x = change[change.length - 1] || vieux.filter((y) => !dernierFait.includes(y.k)).pop();
  const g = gain(B); $("#ditGain").textContent = g; $("#ditGain").hidden = !g;
  const Z = zones(avantS), plantes = Z.filter((z) => z.cases); // les plants posés d'abord, sinon les éléments neufs
  if (Z.length) { cible = plantes.length ? plantes : Z; viser(cible); }
  else if (x) { const id = x.p?.id || (x.quoi === "regle" ? x.els[0] : x.ou === "deja" ? auPlanVoix(x.id)[0]?.id : x.ou === "place" ? Object.keys(source(x)?.libre || {})[0] : x.ou === "tout" || x.quoi === "supp" ? "" : x.ou); cible = id ? [{ id, cases: null }] : null; if (x.quoi !== "rec") viser(cible); }
}
// Ce qui a changé sur le plan depuis l'état d'avant : [{ id, cases: [[r, c]] ou null pour tout l'élément }]
function zones(avant) {
  const V = new Map([...avant.planches, ...(avant.objets || [])].map((o) => [o.id, o])), L = [];
  for (const o of [...etat().planches, ...(etat().objets || [])]) { const v = V.get(o.id); if (!v) { L.push({ id: o.id, cases: null, neuf: true }); continue; } const change = ["x", "y", "rot", "l", "w", "cols", "rows", "aspect", "bord", "nom", "rond", "bac", "pieds", "poules", "litres", "coq"].some((k) => (o[k] || 0) !== (v[k] || 0)); if (!o.cols) { if (change) L.push({ id: o.id, cases: null }); continue; } const c = [...new Set([...Object.keys(o.cases), ...Object.keys(v.cases)])].filter((k) => o.cases[k] !== v.cases[k]); if (change) L.push({ id: o.id, cases: null }); else if (c.length) L.push({ id: o.id, cases: c.map((k) => k.split(",").map(Number)) }); }
  return L;
}
let faits = [];
// Le potager a changé autrement (autre onglet, au doigt) : on repart de là, sans rien défaire.
const retenir = () => { const l = neuves.filter((x) => estFaite(x) && !x.el).map((x) => x.p.id); if (l.length) { DEVOIX.recentes = l; DEVOIX.quand = Date.now(); } }; // « la première » dira la première de celles-là
function figer() { retenir(); depart = vivant = JSON.stringify(etat()); B = JSON.parse(depart); histoAvant = histo(); neuves = []; dits = []; dernierFait = []; faite = ""; faits = []; $("#ditTexte").value = ""; ditTexte = null; surDepart(() => comprendreDit("")); }
function annulerDit() { // la dernière demande encore là
  const u = unites().filter((y) => y.membres.some((x) => !x.non)).pop(); if (!u) return false;
  for (const x of u.membres) x.non = true; redire(); return true;
}
/* La barre se pose au-dessus du clavier, et le plan prend toute la place qui reste. */
function placer() {
  const d = $("#ditDlg"), v = window.visualViewport, H = v ? v.height : innerHeight, haut = v ? v.offsetTop : 0; if (!d.open) return;
  d.classList.toggle("clavier", innerHeight - H > 90);
  d.style.bottom = Math.max(0, Math.round(innerHeight - H - haut)) + "px"; d.style.setProperty("--vu", Math.round(H) + "px");
  const r = d.getBoundingClientRect(), cote = r.width < innerWidth * 0.7 && H < 480, R = document.documentElement.style, h = Math.round(cote ? H : r.top - haut), l = Math.round(cote ? r.left : innerWidth), etait = R.getPropertyValue("--plan-h") + R.getPropertyValue("--plan-l");
  R.setProperty("--plan-t", Math.round(haut) + "px"); R.setProperty("--plan-h", Math.max(60, h) + "px"); R.setProperty("--plan-l", l + "px");
  if (etait !== R.getPropertyValue("--plan-h") + R.getPropertyValue("--plan-l")) viser(cible, true);
}
new ResizeObserver(placer).observe($("#ditDlg"));
for (const c of [window.visualViewport, window]) for (const t of ["resize", "scroll"]) c?.addEventListener(t, placer);
function ouvrirDit() {
  const d = $("#ditDlg"); if (d.open) return $("#ditTexte").focus();
  vueAvant = document.body.dataset.vue; planche0 = ouverte(); if (Date.now() - (DEVOIX.quand || 0) > 9e5) DEVOIX.recentes = []; const sur = planche0 || choisi(); DEVOIX.choisie = sur;
  d.show(); document.body.classList.add("dicte"); cible = sur ? [{ id: sur, cases: null }] : null;
  if (vueAvant !== "plan") allerA("plan"); if (etat().terrain) versJardin();
  $("#ditGain").hidden = true; figer(); placer(); viser(cible, true);
  $("#ditTexte").focus({ preventScroll: true }); // le clavier, et donc son micro, s'ouvre tout de suite
}
function fermerDit() {
  lireVoix(); suite("tout"); clearTimeout(tCreer);
  const attend = dits.filter((a) => !a.non && !estFaite(a)).length, fait = faits, plan = L0().some((x) => x.p || x.quoi !== "rec"), id = planche0;
  retenir(); $("#ditDlg").close(); document.body.classList.remove("dicte"); neuves = []; dits = []; dernierFait = []; depart = null; $("#ditTexte").blur();
  if (etat().planches.some((p) => p.id === id) && etat().terrain) ouvrirPlanche(etat().planches.find((p) => p.id === id));
  else if (!plan && vueAvant !== "plan") allerA(vueAvant);
  else { rendre(); montrerPlanche(null); if (cible) viser(cible, true); }
  if (fait.length || attend) info([fait.length > 4 ? `${fait.length} demandes notées ✔` : fait.length ? `Noté : ${fait.join(", ")} ✔` : "", attend ? `${attend > 1 ? `${attend} demandes incomplètes n'ont` : "Une demande incomplète n'a"} pas été ${attend > 1 ? "créées" : "créée"}.` : ""].filter(Boolean).join(" "));
}
const L0 = () => [...neuves, ...dits].filter(estFaite);
$("#btnDire").onclick = $("#planDire").onclick = $("#plancheDire").onclick = () => {
  ouvrirDit();
};
addEventListener("keydown", (e) => { if (e.key === "Escape" && depart && !document.querySelector("dialog:modal")) fermerDit(); });
/* Sur ordinateur, pas de micro au clavier : on explique la dictée du système, qui écrit dans le cadre. */
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const ua = navigator.userAgent, [titre, etapes, aide] = /Windows/.test(ua)
    ? ["Pour parler avec Windows", ["Cliquez dans le cadre ci-dessous.", "Appuyez en même temps sur <kbd>Windows</kbd> et <kbd>H</kbd>.", "Parlez : le texte s'écrit tout seul.", "Refaites <kbd>Windows</kbd> + <kbd>H</kbd> pour arrêter."], "La touche Windows porte un logo à quatre carrés, en bas à gauche du clavier."]
    : /Mac/.test(ua)
    ? ["Pour parler avec un Mac", ["Cliquez dans le cadre ci-dessous.", "En haut de l'écran, ouvrez le menu <b>Édition</b>, puis <b>Démarrer la dictée</b>. Sur les Mac récents, la touche <kbd>micro</kbd> fait pareil.", "Parlez : le texte s'écrit tout seul.", "Appuyez sur <kbd>Échap</kbd> pour arrêter."], "Si rien ne se passe : Réglages Système, Clavier, puis activez Dictée."]
    : /CrOS/.test(ua)
    ? ["Pour parler avec un Chromebook", ["Cliquez dans le cadre ci-dessous.", "Appuyez en même temps sur la touche <kbd>Recherche</kbd> et <kbd>D</kbd>.", "Parlez : le texte s'écrit tout seul."], "Si rien ne se passe : Paramètres, Accessibilité, puis activez la dictée."]
    : ["Sur cet ordinateur", ["Écrivez votre phrase dans le cadre ci-dessous, comme vous la diriez."], ""];
  $("#ditOrdi").innerHTML = `<b>${titre}</b><ol>${etapes.map((x) => `<li>${x}</li>`).join("")}</ol>${aide ? `<small>${aide}</small>` : ""}`;
  $("#ditOrdi").hidden = false; $("#ditClavier").hidden = true;
}
$("#ditTexte").addEventListener("input", lireVoix);
$("#ditEffacer").onclick = () => { $("#ditTexte").value = ""; lireVoix(); $("#ditTexte").focus(); };
$("#ditAnnuler").onclick = () => { const L = [...neuves, ...dits], non = L.some((x) => !x.non); for (const x of L) { x.non = non; x.ouvert = false; x.vu = 0; } redire(); }; // tout d'un coup ; une seule demande : « Annuler » sur sa ligne
$("#ditDlg form").addEventListener("submit", (e) => e.preventDefault());
const demandeDe = (e) => { const d = e.target.closest(".dit"); return d && (d.dataset.n ? neuves.find((x) => x.p.id === d.dataset.n) : dits.find((x) => x.k === d.dataset.k)); };
$("#ditListe").addEventListener("click", (e) => {
  const b = e.target.closest("button"), a = b && demandeDe(e); if (!a) return;
  const { non, remet, edit, oui, quoi } = b.dataset;
  if (edit) { const o = !a.ouvert; for (const x of [...neuves, ...dits]) x.ouvert = false; a.ouvert = o; surDepart(rendreVoix); if (o) document.querySelector("#ditListe .dit.ouvert")?.scrollIntoView({ block: "nearest" }); return; }
  if (non || remet) for (const x of uniteDe(a).membres) { x.non = !!non; x.ouvert = false; x.vu = 0; }
  if (oui) { a.oui = true; a.vu = 0; }
  if (quoi) { a.touche = true; a.quoi = quoi; if (a.quoi === "rec" && a.eg) { a.g = a.eg; a.unite = a.g < 1000 ? 1 : 1000; } if (a.quoi !== "rec") surDepart(() => { a.ou = auPlanVoix(a.id).length ? "deja" : (toutes().find((p) => placerVoix(p, a.id, { n: a.n || 1 }).mis) || {}).id || ""; a.n = a.n || 1; a.choix = false; a.suite = null; }); }
  redire();
});
$("#ditListe").addEventListener("input", (e) => {
  const a = e.target.dataset.v === "g" && demandeDe(e);
  if (!a) return;
  const v = parseFloat(e.target.value.replace(",", ".")) || 0;
  a.g = Math.min(1e6, Math.round(v * (v < 5 ? 1000 : a.unite))); a.touche = true; a.ouvert = true; // « 0,6 » ou « 2 » : des kilos, même si la case est en grammes
  // sans redessiner : le clavier reste ouvert
  delete a.calc; delete a.est; e.target.closest(".dit").querySelector(".calc")?.remove();
});
$("#ditListe").addEventListener("change", (e) => {
  const a = demandeDe(e), v = e.target.dataset.v, t = e.target.dataset.t; if (!a || dedans) return;
  a.touche = true;
  if (a.quoi === "regle") { const m = parseFloat(e.target.value.replace(",", ".")), q = surDepart(() => tailleApres(a))?.q; if (m > 0 && q) { const s = { ...a.set, l: q.l, w: q.w, [t]: m * 100 }; for (const k of ["dl", "dw", "fl", "fw", "surf", "comme"]) delete s[k]; a.set = s; } }
  else if (t === "pres") { a.pres = e.target.value; a.cote = ""; a.perdu = ""; a.vers = ""; delete a.presN; }
  else if (t) { const m = parseFloat(e.target.value.replace(",", ".")); if (m > 0 && a.el) a[t] = Math.round(m * 100); else if (m > 0) { a.p[t] = carreaux(m * 100, t === "rows" || a.p.rond ? 40 : 120); if (a.p.rond) a.p.rows = a.p.cols; } if (!a.el) a.l = a.w = 0; }
  if (v === "g" && a.g > 0) a.unite = a.g < 1000 ? 1 : 1000;
  if (v === "ou") { a.ou = e.target.value; a.choix = false; a.suite = null; }
  if (v === "n") a.n = Math.max(1, Math.min(999, Math.round(+e.target.value) || 1));
  redire();
});
$("#ditOk").onclick = fermerDit;
// Inscrit des demandes dans le potager en cours ; renvoie ce qui a été fait, en clair.
let garde2 = []; // toutes les créations dites, dans l'ordre (repères « près de la maison » dite juste avant)
function appliquer(L) {
  const garde = [dits, neuves]; garde2 = neuves; dits = L.filter((x) => !x.p); neuves = L.filter((x) => x.p).map((x) => ({ ...x, p: JSON.parse(JSON.stringify(x.p)) }));
  try { return inscrire(); } finally { [dits, neuves] = garde; }
}
function inscrire() {
  for (const a of dits) if (a.quoi === "regle") a.dire = resumeRegle(a);
  const etats = simulerVoix(), fait = [], posees = neuves, precis = [];
  neuves = []; let serreFaite = null; // les planches dites ensemble dans une serre se rangent ensemble
  for (const x of posees) {
    const pres = x.presN !== undefined ? garde2[x.presN]?.p.id : x.pres;
    if (x.el === "terrain") { mettreTerrain(x.l, x.w); fait.push("terrain"); continue; }
    if (x.tour && contour() && posees.filter((y) => y.tour && y.el === x.el).length >= 4) { if (x.tour === "h") { etat().objets.push(...tourDuTerrain(nouvelObjet(x, x.p.id))); fait.push(`${nomType(x).nom.toLowerCase()} (créé)`); } continue; }
    if (x.el) { const o = nouvelObjet(x, x.p.id); (etat().objets ||= []).push(o); (x.clone ? (y, ou) => recopier(y, x.clone, ou) : placerObjet)(o, { pres, cote: x.cote, vers: x.vers, tour: x.tour }); if (!x.tour || x.tour === "h") fait.push(`${nomType(x).nom.toLowerCase()} (créé)`); continue; }
    etat().planches.push(x.p); if (etat().terrain && !(x.ds !== undefined && (serreFaite ||= agencerSerre(posees.filter((y) => y.ds !== undefined).map((y) => ({ p: y.p, ou: y.ds, l: y.l, w: y.w })))).has(x.p.id)) && !(x.dans && dansLaSerre(x.p, "", !!(x.l || x.w)))) (x.clone ? (y, ou) => recopier(y, x.clone, ou) : placerObjet)(x.p, x.suit && etat().planches.some((p) => p.id === x.suit) ? { pres: x.suit, cote: "b" } : { pres, cote: x.cote, vers: x.vers }); fait.push(`${x.p.nom} créée`.replace(/^(Bac.*)e$/, "$1")); }

  etat().faits ||= {};
  for (const a of dits) {
    if (auSol(a)) {
      if (a.quoi === "prot") {
        const p = toutes().find((x) => x.id === a.ou), l = (p.protec || []).filter((x) => x.t !== a.t); if (!a.parti) l.push({ t: a.t, d: a.d }); if (l.length) p.protec = l; else delete p.protec;
        fait.push(`${PROTECS[a.t].nom.toLowerCase()} ${a.parti ? "retiré" : "posé"} (${p.nom})`); continue;
      }
      if (a.quoi === "prof") { const p = toutes().find((x) => x.id === a.ou); p.prof = a.cm; if (!p.rond) p.bac = true; fait.push(`${a.cm} cm de profondeur (${p.nom})`); continue; }
      if (a.quoi === "expo") { const p = toutes().find((x) => x.id === a.ou); p.expo = a.x; fait.push(`${EXPOS[a.x].toLowerCase()} (${p.nom})`); continue; }
      const p = toutes().find((x) => x.id === a.ou), s = (p.sol ||= { couches: [], apports: [] });
      if (a.quoi === "apport") s.apports.push({ m: a.m, d: a.d, ...(a.q ? { q: a.q } : {}) }); else { s.type = "lasagne"; if (a.couches.length) s.couches = a.couches; }
      fait.push(`${a.quoi === "sol" ? "lasagne" : MATIERES[a.m][0].toLowerCase()} (${p.nom})`); continue;
    }
    if (a.quoi === "regle") {
      const id = a.els[0], p = etat().planches.find((x) => x.id === id), nom = nomEl(id); if (p && a.set.genre) genre(p, { sol: "sol", bac: "bac", pieds: "haut" }[a.set.genre]);
      if (p && a.set.prof) { p.prof = a.set.prof; if (!p.rond) p.bac = true; }
      fait.push(`${esc(nom)} : ${a.dire}`); regler(id, a.set); continue;
    }
    if (a.quoi === "supp") { fait.push(`${esc(elDe(a.els[0]).nom)}${a.els.length > 1 ? " × " + a.els.length : ""} (supprimé)`); continue; }
    if (a.quoi === "ote") { fait.push(`${a.tout ? "tout" : nomBas(CULTURE[a.id])} (enlevé)`); continue; }
    const c = CULTURE[a.id], nom = nomBas(c);
    if (a.quoi === "prevu") { fait.push(`${nom} (prévu)`); continue; }
    if (a.quoi === "rec") { recoltes().push({ id: a.k, c: c.idb, g: a.g, d: a.d, ...(a.n > 0 && !a.u ? { n: a.n } : {}), ...(c.variete ? { v: c.variete } : {}) }); fait.push(`${kgTxt(a.g)} de ${nom}`); continue; }
    const la = a.ou === "deja" ? auPlanVoix(a.id).filter((p) => !a.planche || p.id === a.planche || !auPlanVoix(a.id).some((x) => x.id === a.planche)) : a.ou === "place" ? Object.keys(source(a)?.libre || {}).map((id) => toutes().find((p) => p.id === id)) : [a.ou, ...(a.suite || [])].map((id) => toutes().find((p) => p.id === id));
    for (const p of la) {
      const k = cleL({ c, serre: p.serre }) + "|" + a.quoi, prevus = casesValides(p).length && a.ou === "deja" ? plants(p).filter((t) => base(t.id) === base(a.id) || CULTURE[t.id].idb === c.idb).reduce((s, t) => s + nbPlants(CULTURE[t.id], t.w * t.h), 0) : 0;
      etat().faits[k] = a.d; precis.push({ k, quoi: a.quoi, id: a.id, d: a.d, p: p.id, nom: p.nom, n: a.dit || (a.ou === "deja" ? prevus : la.length === 1 ? a.place?.plants : 0), rangs: a.rangs });
    }
    // déjà prévu sans variété : on précise laquelle sur les plants cochés
    if (a.ou === "deja" && c.variete && !la.some((p) => casesValides(p).some(([, x]) => base(x) === c.idb && CULTURE[x].variete === c.variete))) {
      let reste = a.dit || Infinity;
      for (const p of la) for (const t of plants(p)) if (reste > 0 && base(t.id) === c.idb && !CULTURE[t.id].variete) { const id = avecVariete(t.id, c.variete); connue(id); for (const k of casesDe(t)) p.cases[k] = id; reste -= nbPlants(CULTURE[id], t.w * t.h); }
    }
    fait.push(`${nom} (${a.quoi === "sem" ? "semis" : "plantation"})`);
  }
  for (const [id, v] of Object.entries(etats)) { const p = toutes().find((x) => x.id === id); if (p.apres) for (const k of Object.keys(p.apres)) if (base(p.cases[k]) !== base(v.cases[k])) delete p.apres[k]; p.cases = v.cases; }
  const partis = new Set(dits.flatMap((a) => (a.quoi === "supp" ? a.els : [])));
  if (partis.size) { etat().planches = etat().planches.filter((p) => !partis.has(p.id)); etat().objets = (etat().objets || []).filter((o) => !partis.has(o.id)); }
  return { fait, precis };
}
return { annuler: () => !!depart && annulerDit() };
}
