/* Variétés courantes par légume : « Nom:à quoi la reconnaître ». Connaissance générale, sans effet sur les dates ni les kilos.
   « ^ » devant un haricot : à rames. L'utilisateur peut aussi écrire la sienne : le nom est gardé dans l'identifiant
   de la culture, « tomate~Noire de Crimée ». */
const VARIETES = Object.fromEntries(Object.entries({
  tomate: "Noire de Crimée:grosse, rouge sombre|Cœur de bœuf:grosse, charnue|Cornue des Andes:allongée, peu de graines|Marmande:côtelée, classique|Saint-Pierre:ronde, classique|Rose de Berne:rose, douce|Ananas:grosse, jaune et rouge|Green Zebra:verte zébrée|Roma:allongée, pour les sauces|San Marzano:allongée, pour les sauces|Montfavet:ronde, rouge|Merveille des marchés:ronde, rouge|Brandywine:grosse, rose|Noire russe:rouge sombre|Beauté blanche:blanc crème|Tigerella:rouge rayée d'orange|Fournaise:ronde, précoce|Cerise rouge:petite, en grappes|Cerise noire:petite, brun pourpre|Sungold:cerise orange|Miel du Mexique:cerise rouge|Poire jaune:petite, en forme de poire",
  aubergine: "Violette de Barbentane:longue, violette|Violette longue:longue, violette|Black Beauty:grosse, ronde, noire|Violetta di Firenze:ronde, violet clair|Ronde de Valence:ronde, violet foncé|Listada de Gandia:rayée violet et blanc|Blanche ronde à œuf:petite, blanche|Bonica:ovale, violet foncé",
  poivron: "Corno di toro rosso:long, rouge|Corno di toro giallo:long, jaune|Doux d'Espagne:long, rouge|Doux très long des Landes:long et fin|Yolo Wonder:carré, rouge|California Wonder:carré, rouge|Petit marseillais:petit, jaune orangé|Chocolat:brun|Lamuyo:gros, allongé|Cubanelle:long, peau fine",
  pdt: "Charlotte:chair ferme|Ratte:petite, chair ferme|Amandine:chair ferme|Belle de Fontenay:chair ferme, précoce|Nicola:chair ferme|Roseval:peau rouge, chair ferme|Corne de gatte:petite, allongée|Bintje:frites et purée|Agria:frites et purée|Monalisa:polyvalente|Désirée:peau rouge, polyvalente|Samba:polyvalente|Sirtema:précoce|Vitelotte:chair violette|Bleue d'Artois:chair bleue",
  courgette: "Black Beauty:longue, vert foncé|Verte non coureuse des maraîchers:longue, verte|Ronde de Nice:ronde, à farcir|Gold Rush:longue, jaune|Cocozelle:longue, rayée|Blanche de Virginie:longue, vert pâle|Diamant:longue, verte",
  concombre: "Marketmore:long, vert foncé|Le Généreux:demi-long, vert|Vert long maraîcher:long, vert|Rollinson's Telegraph:très long, lisse|Tanja:long, vert|Lemon:rond, jaune|Blanc long parisien:long, blanc|Vert petit de Paris:cornichon|Fin de Meaux:cornichon",
  courge: "Butternut:beige, en forme de poire|Red Kuri:potimarron orange|Musquée de Provence:grosse, côtelée|Rouge vif d'Étampes:potiron rouge|Bleu de Hongrie:potiron gris bleu|Galeuse d'Eysines:rose, peau à verrues|Spaghetti végétal:chair en filaments|Patidou:petite, côtelée|Delicata:petite, allongée, rayée|Pâtisson blanc:plat, à bord festonné|Longue de Nice:très longue|Jack O'Lantern:citrouille d'Halloween|Atlantic Giant:géante",
  melon: "Charentais:chair orange|Petit gris de Rennes:chair orange, peau grise|Noir des Carmes:chair orange, peau sombre|Sucrin de Tours:chair orange, peau brodée|Ogen:chair verte|Ananas d'Amérique à chair verte:petit, chair verte|Jaune canari:peau jaune, chair blanche",
  haricot: "Contender:nain, filet vert|Cupidon:nain, filet vert|Fin de Bagnols:nain, filet fin|Triomphe de Farcy:nain, filet fin|Roi des Belges:nain, noir en grain|Beurre de Rocquencourt:nain, gousse jaune|Purple Teepee:nain, gousse violette|Coco nain blanc:nain, à écosser|Coco de Paimpol:à écosser|Flageolet Chevrier:nain, à écosser|Lingot:nain, grain sec|^Tarbais:à rames, grain sec|^Blauhilde:à rames, gousse violette|^Cobra:à rames, gousse verte|^Fortex:à rames, longue gousse verte|^Neckarkönigin:à rames, gousse verte|^Merveille de Venise:à rames, gousse jaune|^Phénomène:à rames, gousse verte|^Saint-Fiacre:à rames, gousse verte|^Borlotto langue de feu:à rames, à écosser",
  pois: "Merveille de Kelvedon:nain, à écosser|Petit provençal:nain, à écosser|Douce Provence:nain, à écosser|Plein le panier:à écosser|Utrillo:à écosser|Téléphone:à rames, à écosser|Corne de bélier:mangetout, à rames|Carouby de Maussane:mangetout, à rames|Norli:mangetout, nain",
  feve: "Aguadulce:longue gousse|De Séville:longue gousse, précoce|The Sutton:naine|Trois fois blanche:grain clair",
  chou: "Cœur de bœuf:pointu, de printemps|Express:pointu, précoce|Quintal d'Alsace:gros, à choucroute|Brunswick:gros, plat|Filderkraut:pointu, à choucroute|Milan de Pontoise:frisé, d'hiver|Gros des Vertus:frisé, Milan|Tête noire:rouge",
  brocoli: "Calabrais:vert, à jets|Waltham 29:vert|Marathon:vert, grosse tête|Belstar:vert|Violet à jets:petites têtes violettes",
  "chou-fleur": "Merveille de toutes saisons:blanc|Boule de neige:blanc, précoce|Géant d'automne:blanc, gros|Igloo:blanc|Romanesco:vert, en pointes|Violet de Sicile:violet",
  radis: "De dix-huit jours:rose et blanc, long|Flamboyant:rouge et blanc, long|National:rouge et blanc, rond|Gaudry:rouge et blanc, rond|Cherry Belle:rouge, rond|Glaçon:blanc, long|Noir gros rond d'hiver:noir, à garder|Noir gros long d'hiver:noir, à garder|Rose de Chine:rose, d'hiver|Red Meat:vert dehors, rose dedans",
  navet: "De Milan à collet rose:plat, blanc et rose|De Nancy:rond, violet et blanc|Blanc globe à collet violet:rond|Boule d'or:rond, jaune|Des Vertus Marteau:allongé, blanc|De Croissy:long, blanc",
  roquette: "Cultivée:feuille large|Sauvage:feuille fine, vivace",
  carotte: "Nantaise:demi-longue, orange|Touchon:demi-longue, orange|De Colmar:grosse, à garder|Chantenay:courte et large|De Guérande:courte et large|Berlicum:longue, à garder|Marché de Paris:ronde, petite|Jaune du Doubs:jaune|Blanche à collet vert:blanche|Cosmic Purple:violette dehors, orange dedans",
  panais: "Demi-long de Guernesey:demi-long|Hollow Crown:long|Tender and True:long|White Gem:court",
  celeri: "Tall Utah:branche, vert|Plein blanc doré:branche, blond|D'Elne:branche, vert|Violet de Tours:branche, violet|Géant de Prague:rave|Monarch:rave",
  persil: "Géant d'Italie:plat, grandes feuilles|Commun:plat|Frisé vert foncé:frisé",
  aneth: "Dukat:très feuillu|Mammoth:grand|Bouquet:compact|Fernleaf:nain",
  laitue: "Reine de mai:pommée, de printemps|Grosse blonde paresseuse:pommée, d'été|Kinemontepas:pommée, d'été|Merveille des quatre saisons:pommée, rouge|Val d'Orge:pommée, d'hiver|Rougette de Montpellier:petite, rouge, d'hiver|Reine des glaces:batavia croquante|Batavia dorée:batavia|Iceberg:pomme serrée|Feuille de chêne blonde:à couper|Feuille de chêne rouge:à couper|Lollo rossa:à couper, frisée rouge|Romaine blonde maraîchère:romaine|Sucrine:petite romaine|Gotte jaune d'or:petite, précoce",
  chicoree: "Fine de Louviers:frisée|Wallonne:frisée|Grosse bouclée:scarole|Cornet d'Anjou:scarole|Géante maraîchère:scarole|Pain de sucre:pomme allongée, verte|Rouge de Vérone:rouge, ronde|Palla rossa:rouge, ronde",
  mache: "Verte de Cambrai:petite feuille|Coquille de Louviers:feuille en cuillère|À grosse graine:grande feuille|Verte d'Étampes:feuille foncée|Vit:feuille longue",
  epinard: "Géant d'hiver:grande feuille|Monstrueux de Viroflay:très grande feuille|Matador:feuille lisse|Junius:lent à monter|Butterfly:feuille lisse",
  blette: "Verte à carde blanche:côte blanche|Blonde à carde blanche:feuille claire|À carde rouge:côte rouge|Bright Lights:côtes de toutes les couleurs",
  betterave: "De Détroit:ronde, rouge|Crapaudine:longue, peau rugueuse|Plate d'Égypte:plate, précoce|Cylindra:allongée|Chioggia:cercles roses et blancs|Burpee's Golden:jaune|Albina Vereduna:blanche",
  oignon: "Jaune paille des Vertus:jaune, à garder|Stuttgarter Riesen:jaune, en bulbilles|Rosé de Roscoff:rose|Rouge de Florence:rouge, long|De Brunswick:rouge, plat|Doux des Cévennes:gros, doux|De Trébons:long, doux, de Bigorre|Blanc de Paris:blanc, à botter",
  ail: "Germidour:violet, d'automne|Messidrome:blanc, d'automne|Thermidrome:blanc, d'automne|Violet de Cadours:violet, d'automne|Rose de Lautrec:rose|Printanor:rosé, de printemps|Flavor:rosé, de printemps",
  echalote: "Grise:petite, peau grise|Longor:longue, cuivrée|Jermor:longue, cuivrée|Mikor:demi-longue|Red Sun:ronde, rouge|Golden Gourmet:ronde, jaune",
  poireau: "Monstrueux de Carentan:gros et court, d'hiver|Bleu de Solaise:bleuté, d'hiver|De Saint-Victor:violacé, d'hiver|Gros long d'été:long, d'été|Jaune gros du Poitou:gros, feuille claire|Long de Mézières:long",
  mais: "Golden Bantam:grain jaune|Damaun:grain jaune, très doux|Stowell's Evergreen:grain blanc|Fraise:petit épi rouge, à pop-corn",
  basilic: "Grand vert:classique|Génois:pour le pesto|Marseillais:feuille parfumée|Fin vert:petites feuilles|Feuille de laitue:très grandes feuilles|Pourpre:feuille violette|Citron:goût citron|Thaï:goût anisé",
  fraisier: "Gariguette:allongée, précoce|Mara des bois:remontante, goût des bois|Charlotte:remontante|Ciflorette:allongée, précoce|Cirafine:remontante|Darselect:grosse, de saison|Manille:de saison|Reine des vallées:petite, des quatre saisons",
  capucine: "Naine Alaska:naine, feuille marbrée|Empress of India:naine, rouge|Grande grimpante:grimpante",
}).map(([id, l]) => [id, l.split("|").map((x) => { const [n, d] = x.split(":"); return { n: n.replace("^", ""), d, rames: n[0] === "^" }; })]));

const COURTS = { courge: "Courge", chou: "Chou", haricot: "Haricot", capucine: "Capucine", chicoree: "Chicorée" };
const racine = (id) => String(id).split(/[~@]/)[0] /* « @ » : apres.js */;
const nomVariete = (t) => String(t || "").replace(/[~|<>"&\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
// Identifiant d'une culture avec sa variété ; un haricot à rames passe tout seul sur treillis.
function avecVariete(id, v) {
  v = nomVariete(v);
  const b = CULTURE[racine(id)], connu = VARIETES[b.idb]?.find((x) => x.n === v);
  const r = b.idb === "haricot" && connu ? (connu.rames ? "haricot-v" : "haricot") : racine(id);
  return v ? r + "~" + v : r;
}
// Fait exister la culture « tomate~Noire de Crimée » ; renvoie false si l'identifiant ne veut rien dire.
function connue(id) {
  if (typeof id !== "string") return false;
  if (Object.hasOwn(CULTURE, id)) return true;
  const r = racine(id), v = id.slice(r.length + 1);
  if (!Object.hasOwn(CULTURE, r) || !v || nomVariete(v) !== v) return false;
  const c = CULTURE[r];
  CULTURE[id] = { ...c, id, base: c.idb, variete: v, court: r === c.idb ? COURTS[r] || c.nom : c.nom, detail: VARIETES[c.idb]?.find((x) => x.n === v)?.d || "" };
  CULTURE[id].nom = CULTURE[id].court + " · " + v;
  return true;
}
