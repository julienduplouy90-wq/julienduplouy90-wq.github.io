/* Base de cultures — valeurs moyennes pour un potager amateur en France (climat tempéré).
   place : [longueur, largeur] d'un plant en carrés de 25 cm, pour les légumes placés un par un ;
   dens : plants (ou poquets) par m² une fois éclaircis, pour les autres (sources : docs/SOURCES.md) ;
   par : pour ces derniers, plants dans un carré de 25 cm, la plus petite surface qu'on peut planter ; rdt : kg récoltés par m² ; prix : €/kg (prix bio marché, indicatif)
   sa, sd, pl, re : ajoutés plus bas depuis DATES (semis au chaud, semis en place, plantation, récolte, par climat) */
const FAMILLES = {
  sol: { nom: "Solanacées", couleur: "#e4572e" },
  cuc: { nom: "Cucurbitacées", couleur: "#f4a259" },
  fab: { nom: "Fabacées", couleur: "#8cb369" },
  bra: { nom: "Brassicacées", couleur: "#5b8e7d" },
  api: { nom: "Apiacées", couleur: "#f6bd60" },
  ast: { nom: "Astéracées", couleur: "#90be6d" },
  ama: { nom: "Amaranthacées", couleur: "#bc4b51" },
  all: { nom: "Alliacées", couleur: "#9b7ebd" },
  aut: { nom: "Autres", couleur: "#7d8597" },
};

const CULTURES = [
  { id: "tomate", nom: "Tomate", e: "🍅", fam: "sol", c: "#f28b82", place: [3, 2], rdt: 4, prix: 4, amis: ["basilic", "carotte", "persil", "laitue", "oignon", "ail"], ennemis: ["pdt", "chou", "brocoli", "chou-fleur", "mais"] },
  { id: "aubergine", nom: "Aubergine", e: "🍆", fam: "sol", c: "#b39ddb", place: [3, 2], rdt: 3, prix: 4.5, amis: ["haricot", "basilic"], ennemis: ["pdt"] },
  { id: "poivron", nom: "Poivron", e: "🫑", fam: "sol", c: "#aed581", place: [2, 2], rdt: 2.5, prix: 5, amis: ["basilic", "carotte", "oignon"], ennemis: ["haricot"] },
  { id: "pdt", nom: "Pomme de terre", e: "🥔", fam: "sol", c: "#d7b98e", place: [2, 2], rdt: 3, prix: 1.5, amis: ["haricot", "feve", "chou", "mais"], ennemis: ["tomate", "aubergine", "courge", "concombre", "courgette"] },
  { id: "courgette", nom: "Courgette", e: "🥒", fam: "cuc", c: "#81c784", place: [4, 4], rdt: 4.5, prix: 2.5, amis: ["haricot", "mais", "radis", "capucine"], ennemis: ["pdt"] },
  { id: "concombre", nom: "Concombre", e: "🥒", fam: "cuc", c: "#a5d6a7", place: [4, 2], rdt: 3, prix: 3, amis: ["haricot", "laitue", "mais", "aneth"], ennemis: ["pdt", "tomate"] },
  { id: "courge", nom: "Courge / potiron", e: "🎃", fam: "cuc", c: "#ffb74d", place: [6, 4], rdt: 4, prix: 2, amis: ["mais", "haricot"], ennemis: ["pdt"] },
  { id: "melon", nom: "Melon", e: "🍈", fam: "cuc", c: "#dce775", place: [4, 4], rdt: 2.5, prix: 4, amis: ["mais", "haricot"], ennemis: ["concombre", "pdt"] },
  { id: "haricot", nom: "Haricot vert", e: "🫛", fam: "fab", c: "#9ccc65", dens: 25, rdt: 1.5, prix: 6, amis: ["carotte", "mais", "courge", "courgette", "pdt", "aubergine"], ennemis: ["oignon", "ail", "poireau", "echalote", "poivron"] },
  { id: "pois", nom: "Petit pois", e: "🫛", fam: "fab", c: "#c5e1a5", dens: 70, rdt: 1, prix: 7, amis: ["carotte", "navet", "radis", "laitue"], ennemis: ["oignon", "ail", "poireau", "echalote"] },
  { id: "feve", nom: "Fève", e: "🫘", fam: "fab", c: "#a1887f", dens: 12, rdt: 2, prix: 4, amis: ["pdt", "mais", "laitue"], ennemis: ["oignon", "ail", "poireau"] },
  { id: "chou", nom: "Chou pommé", e: "🥬", fam: "bra", c: "#80cbc4", place: [2, 2], rdt: 4, prix: 2.5, amis: ["celeri", "betterave", "laitue", "pdt", "oignon"], ennemis: ["tomate", "fraisier"] },
  { id: "brocoli", nom: "Brocoli", e: "🥦", fam: "bra", c: "#4db6ac", place: [2, 2], rdt: 1.5, prix: 5, amis: ["celeri", "betterave", "oignon"], ennemis: ["tomate", "fraisier"] },
  { id: "chou-fleur", nom: "Chou-fleur", e: "🥦", fam: "bra", c: "#e0e0e0", place: [3, 2], rdt: 2, prix: 3.5, amis: ["celeri", "laitue"], ennemis: ["tomate", "fraisier"] },
  { id: "radis", nom: "Radis", e: "🔴", fam: "bra", c: "#f48fb1", dens: 120, rdt: 1.5, prix: 6, amis: ["carotte", "laitue", "pois", "epinard"], ennemis: ["chou"] },
  { id: "navet", nom: "Navet", e: "⚪", fam: "bra", c: "#f8bbd0", dens: 40, rdt: 2.5, prix: 2.5, amis: ["pois", "laitue"], ennemis: [] },
  { id: "roquette", nom: "Roquette", e: "🌿", fam: "bra", c: "#7cb342", dens: 40, rdt: 1, prix: 15, amis: ["laitue"], ennemis: [] },
  { id: "carotte", nom: "Carotte", e: "🥕", fam: "api", c: "#ffa726", dens: 70, rdt: 3.5, prix: 2.5, amis: ["poireau", "oignon", "radis", "tomate", "laitue", "pois", "haricot"], ennemis: ["aneth"] },
  { id: "panais", nom: "Panais", e: "🥕", fam: "api", c: "#ffe0b2", dens: 24, rdt: 3, prix: 4, amis: ["radis", "oignon"], ennemis: [] },
  { id: "celeri", nom: "Céleri", e: "🥬", fam: "api", c: "#c0ca33", place: [2, 2], rdt: 3, prix: 3, amis: ["chou", "brocoli", "chou-fleur", "poireau", "tomate"], ennemis: ["laitue"] },
  { id: "persil", nom: "Persil", e: "🌿", fam: "api", c: "#66bb6a", dens: 32, rdt: 1, prix: 12, amis: ["tomate"], ennemis: ["laitue"] },
  { id: "aneth", nom: "Aneth", e: "🌿", fam: "api", c: "#aed581", dens: 15, rdt: 0.6, prix: 20, amis: ["concombre", "chou"], ennemis: ["carotte"] },
  { id: "laitue", nom: "Laitue", e: "🥬", fam: "ast", c: "#c5e1a5", dens: 16, rdt: 3, prix: 3.5, amis: ["carotte", "radis", "fraisier", "concombre", "chou", "pois"], ennemis: ["persil", "celeri"] },
  { id: "chicoree", nom: "Chicorée / scarole", e: "🥬", fam: "ast", c: "#dcedc8", place: [2, 1], rdt: 2.5, prix: 3, amis: ["poireau"], ennemis: [] },
  { id: "mache", nom: "Mâche", e: "🌱", fam: "aut", c: "#689f38", dens: 200, rdt: 0.6, prix: 18, amis: ["poireau", "oignon"], ennemis: [] },
  { id: "epinard", nom: "Épinard", e: "🌱", fam: "ama", c: "#388e3c", dens: 45, rdt: 1.5, prix: 6, amis: ["radis", "fraisier", "chou"], ennemis: ["betterave"] },
  { id: "blette", nom: "Blette", e: "🥬", fam: "ama", c: "#e57373", place: [2, 1], rdt: 3.5, prix: 3.5, amis: ["chou", "oignon"], ennemis: [] },
  { id: "betterave", nom: "Betterave", e: "🟣", fam: "ama", c: "#ad1457", dens: 25, rdt: 3.5, prix: 2.5, amis: ["chou", "brocoli", "oignon", "laitue"], ennemis: ["epinard", "haricot"] },
  { id: "oignon", nom: "Oignon", e: "🧅", fam: "all", c: "#ce93d8", dens: 40, rdt: 3, prix: 2.5, amis: ["carotte", "betterave", "laitue", "tomate", "chou", "fraisier"], ennemis: ["haricot", "pois", "feve"] },
  { id: "ail", nom: "Ail", e: "🧄", fam: "all", c: "#f3e5f5", dens: 32, rdt: 0.8, prix: 12, amis: ["tomate", "fraisier", "carotte", "betterave"], ennemis: ["haricot", "pois", "feve"] },
  { id: "echalote", nom: "Échalote", e: "🧅", fam: "all", c: "#e1bee7", dens: 20, rdt: 1.5, prix: 7, amis: ["carotte", "fraisier", "betterave"], ennemis: ["haricot", "pois"] },
  { id: "poireau", nom: "Poireau", e: "🌱", fam: "all", c: "#9575cd", dens: 28, rdt: 3, prix: 3, amis: ["carotte", "celeri", "fraisier", "mache"], ennemis: ["haricot", "pois", "feve"] },
  { id: "mais", nom: "Maïs doux", e: "🌽", fam: "aut", c: "#fff176", place: [2, 1], rdt: 1.5, prix: 4, amis: ["haricot", "courge", "courgette", "concombre", "pdt"], ennemis: ["tomate"] },
  { id: "basilic", nom: "Basilic", e: "🌿", fam: "aut", c: "#43a047", dens: 12, rdt: 0.8, prix: 20, amis: ["tomate", "poivron", "aubergine"], ennemis: [] },
  { id: "fraisier", nom: "Fraisier", e: "🍓", fam: "aut", c: "#ef5350", place: [2, 1], rdt: 1, prix: 10, amis: ["ail", "oignon", "poireau", "laitue", "epinard"], ennemis: ["chou", "brocoli", "chou-fleur"] },
  { id: "capucine", nom: "Capucine (auxiliaire)", e: "🌼", fam: "aut", c: "#ffcc80", place: [2, 2], rdt: 0, prix: 0, amis: ["courgette", "tomate", "chou"], ennemis: [] },
];

/* ---------- Dates par climat ----------
   Une ligne par geste : sa semis au chaud, sd semis en place, pl plantation, re récolte.
   Six colonnes : Méditerranée | Sud-Ouest, littoral atlantique et vallée du Rhône | Bassin parisien, Centre et Océanique
   | Semi-continental | Moyenne montagne | Haute montagne.
   « 5.5-7 » : du 16 mai au 30 juin (la fin n'est pas comprise) ; « 10-3 » passe le Nouvel An ; « + » sépare deux périodes ; vide : à éviter.
   Les légumes qui craignent le gel ne sortent qu'après les dernières gelées relevées par Météo-France (docs/SOURCES.md). */
const DATES = {
  tomate: { sa: "2-4 | 2.5-4.5 | 3-4.5 | 3-4.5 | 3-5 | 3.5-5", pl: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-7 | 6.5-7", re: "7-11 | 7.5-11 | 7.5-10.5 | 8-10 | 8-10 | 8.5-10" },
  aubergine: { sa: "2-3.5 | 2.5-4 | 2.5-4 | 3-4 | 3-4 | 3-4", pl: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-7 | 6.5-7", re: "7-11 | 7.5-10.5 | 8-10 | 8-10 | 8.5-10 | 8.5-10" },
  poivron: { sa: "2-3.5 | 2.5-4 | 2.5-4 | 3-4 | 3-4 | 3-4", pl: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-7 | 6.5-7", re: "7-11 | 7.5-10.5 | 8-10.5 | 8.5-10 | 8.5-10 | 9-10" },
  pdt: { pl: "2.5-4.5 | 3-5 | 3.5-5.5 | 4-5.5 | 4.5-6 | 5-6.5", re: "5.5-8.5 | 6-10 | 6.5-10 | 7-10 | 7.5-10 | 8-10" },
  courgette: { sa: "3-4.5 | 4-5.5 | 4-5.5 | 4.5-5.5 | 4.5-6 | 5-6.5", sd: "4.5-7 | 5-7 | 5.5-7 | 5.5-6.5 | 6-7 | 6.5-7", pl: "4.5-6.5 | 5-7 | 5.5-7 | 5.5-7 | 6-7 | 6.5-7", re: "6-11 | 6.5-10.5 | 7-10.5 | 7-10 | 7.5-10 | 8-10" },
  concombre: { sa: "3-4.5 | 4-5 | 4-5.5 | 4.5-5.5 | 4.5-6 | 5-6", sd: "4.5-6.5 | 5.5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-6.5 |", pl: "4.5-6.5 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-7 | 6.5-7", re: "6.5-10.5 | 7-10 | 7-10 | 7.5-10 | 8-9.5 | 8-9.5" },
  courge: { sa: "3.5-4.5 | 4-5 | 4-5.5 | 4.5-5.5 | 4.5-6 | 5-6", sd: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6 | 6-6.5 |", pl: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-6.5 | 6.5-7", re: "9-11 | 9-11 | 9-10.5 | 9-10.5 | 9-10 | 9-10" },
  melon: { sa: "3-4.5 | 3.5-5 | 4-5 | 4-5 | 4.5-5.5 | 4.5-5.5", pl: "4.5-6 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-6.5 | 6.5-7", re: "7-10 | 7.5-10 | 8-10 | 8.5-10 | 8.5-10 | 8.5-10" },
  haricot: { sd: "4.5-8.5 | 5-8 | 5.5-7.5 | 5.5-7.5 | 6-7 | 6.5-7", re: "6.5-11 | 7-10.5 | 7.5-10.5 | 7.5-10 | 8-10 | 8.5-10" },
  pois: { sd: "1.5-3.5 + 10.5-12 | 2-4.5 + 11-12 | 2.5-5 | 3-5 | 4-5.5 | 4.5-6.5", re: "4.5-6.5 | 5-7 | 6-8 | 6-8 | 6.5-8.5 | 7.5-9" },
  feve: { sd: "10.5-12 + 1-3 | 10.5-12 + 2-3.5 | 2.5-4.5 | 3-4.5 | 4-5 | 4.5-6", re: "4.5-6.5 | 5-7 | 6-7.5 | 6.5-8 | 7-8.5 | 7.5-9" },
  chou: { sa: "6-8 | 3-6 | 3-5.5 | 3-5.5 | 4-5.5 | 4-5.5", pl: "7.5-9.5 | 5-8 | 5-8 | 5.5-7.5 | 5.5-7 | 6-7", re: "10.5-4 | 9-2 | 8.5-1 | 9-12 | 9-11.5 | 9-11" },
  brocoli: { sa: "5.5-8 | 3-6.5 | 3-6 | 3-5.5 | 4-6 | 4.5-6", pl: "7-9.5 | 5-8 | 5-7.5 | 5-7.5 | 5.5-7 | 6-7", re: "10-3 | 7-12 | 7-11 | 7.5-11 | 8-10.5 | 8.5-10.5" },
  "chou-fleur": { sa: "5.5-7.5 | 4-6.5 | 4-6 | 4-5.5 | 4-5.5 | 4.5-5.5", pl: "7-9 | 5.5-8 | 5.5-7.5 | 5.5-7.5 | 6-7 | 6-7", re: "10.5-3 | 9-1 | 9-11.5 | 9-11 | 9-10.5 | 9-10.5" },
  radis: { sd: "2-5.5 + 9-11.5 | 3-6 + 8.5-10 | 3.5-7 + 8-9.5 | 4-7 + 8-9 | 4.5-8.5 | 5-8.5", re: "3.5-6.5 + 10-1 | 4-7 + 9.5-11.5 | 4.5-7.5 + 9-11 | 5-7.5 + 9-10.5 | 5.5-10 | 6-10" },
  navet: { sd: "2-4 + 8.5-10.5 | 3-5 + 7.5-9.5 | 3.5-5 + 7.5-9 | 4-5.5 + 7-8.5 | 4.5-8 | 5-7.5", re: "4.5-6.5 + 10.5-2 | 5-7 + 9.5-12 | 5.5-7 + 9.5-12 | 6-7.5 + 9-11.5 | 6.5-11 | 7-10.5" },
  roquette: { sd: "2.5-5 + 9-11 | 3-6 + 8.5-10 | 3.5-6 + 8-9.5 | 4-6 + 8-9 | 4.5-8.5 | 5-8", re: "4-6 + 10-1 | 4.5-7 + 9.5-12 | 5-7 + 9-11 | 5.5-7 + 9-10.5 | 6-10 | 6.5-9.5" },
  carotte: { sd: "2-5 + 7.5-9.5 | 3-7.5 | 3.5-7.5 | 4-7 | 4.5-6.5 | 5-6.5", re: "5-8 + 10.5-3 | 6-12 | 6.5-12 | 7-11.5 | 8-11 | 8.5-10.5" },
  panais: { sd: "2.5-5 | 3-5.5 | 3-6 | 3.5-6 | 4-6 | 5-6", re: "10-3 | 10-3 | 10-3 | 10-3 | 10-12 | 10-11" },
  celeri: { sa: "2-4 | 2.5-4 | 3-4.5 | 3-4.5 | 3-4.5 | 3.5-4.5", pl: "4.5-6.5 | 5-6.5 | 5.5-6.5 | 5.5-6.5 | 6-7 | 6.5-7", re: "9-12 | 9-12 | 9-11.5 | 9-11 | 9-11 | 9.5-10.5" },
  persil: { sd: "2.5-5.5 + 8.5-10 | 3-8 | 3.5-8 | 4-8 | 4.5-7.5 | 5-7", re: "5-1 | 5.5-1 | 6-12 | 6.5-11.5 | 7-11 | 7.5-10" },
  aneth: { sd: "3-6 | 4-7 | 4.5-7.5 | 5-7 | 5-7 | 5.5-7", re: "5-8 | 5.5-9 | 6-10 | 6.5-9.5 | 6.5-9.5 | 7-9" },
  laitue: { sa: "1-3 | 2-3.5 | 2-4 | 2.5-4 | 3-5 | 4-5.5", sd: "2.5-5 + 8.5-10.5 | 3-6.5 + 8.5-10 | 3.5-9 | 4-8.5 | 4.5-8 | 5-7.5", pl: "2.5-5 + 9-11 | 3-6.5 + 9-10.5 | 3.5-9.5 | 4-9 | 5-8.5 | 5.5-8", re: "4-7 + 10.5-1 | 4.5-7.5 + 10-12 | 5-11 | 5.5-11 | 6.5-10.5 | 7-10" },
  chicoree: { sd: "6.5-9 | 6-8.5 | 6-8 | 6-7.5 | 6-7 | 6-7", pl: "7.5-10 | 7-9 | 7-8.5 | 7-8 | 7-8 | 7-7.5", re: "9.5-2 | 9-1 | 9-12 | 9-11.5 | 9-11 | 9-10" },
  mache: { sd: "9-11 | 8.5-10.5 | 8-10 | 8-9.5 | 8-9 | 7.5-8.5", re: "11-3.5 | 10.5-3.5 | 10-3.5 | 10-3 | 10-12 + 3-4 | 9.5-11" },
  epinard: { sd: "2-4 + 9-11 | 2.5-4.5 + 8.5-10 | 3-5 + 8-10 | 3.5-5 + 8-9.5 | 4-5.5 + 8-9 | 5-6 + 7.5-8.5", re: "4-6 + 11-3 | 4.5-6.5 + 10.5-3 | 4.5-6.5 + 10-12 | 5-7 + 10-12 | 5.5-7 + 10-11 | 6.5-8 + 9-10.5" },
  blette: { sd: "3-6 + 8-9 | 4-7 | 4.5-7 | 5-7 | 5-6.5 | 5.5-6.5", re: "5.5-1 | 6.5-12 | 7-11.5 | 7.5-11 | 7.5-10.5 | 8-10" },
  betterave: { sd: "3-6 | 4-7 | 4.5-7 | 5-6.5 | 5-6.5 | 5.5-6.5", re: "6-11 | 7-11.5 | 7.5-11 | 8-11 | 8-10.5 | 8.5-10" },
  oignon: { pl: "2-4 | 2.5-4.5 | 3-4.5 | 3.5-5 | 4-5 | 5-6", re: "6-8 | 6.5-8.5 | 7-9 | 7.5-9 | 8-9.5 | 8.5-10" },
  ail: { pl: "10.5-2 | 10.5-12 + 2-3 | 10.5-12 + 2-3.5 | 10-11.5 + 2.5-4 | 10-11 + 3-4.5 | 4-5.5", re: "5.5-7.5 | 6-7.5 | 6.5-8 | 7-8.5 | 7.5-8.5 | 8-9" },
  echalote: { pl: "1-3 | 2-3.5 | 2.5-4 | 3-4.5 | 3.5-5 | 4.5-5.5", re: "6-7.5 | 6.5-8 | 7-8.5 | 7.5-8.5 | 8-9 | 8.5-9.5" },
  poireau: { sa: "3-5.5 | 2.5-5 | 2.5-4.5 | 2.5-4.5 | 3-4.5 | 3-4.5", pl: "6.5-9 | 5-8 | 5-8 | 5.5-7.5 | 5.5-7 | 6-7", re: "10-3.5 | 9-3.5 | 9-3.5 | 9.5-3 | 9.5-12 | 9.5-11" },
  mais: { sd: "4.5-7 | 5-7 | 5.5-6.5 | 5.5-6.5 | 6-6.5 | 6-6.5", re: "7.5-10 | 8-10 | 8.5-10 | 8.5-10 | 9-10 | 9-10" },
  basilic: { sa: "2.5-4.5 | 3.5-5 | 4-5.5 | 4-5.5 | 4.5-6 | 5-6", pl: "4.5-7 | 5-7 | 5.5-7 | 5.5-7 | 6-7 | 6.5-7", re: "5.5-10.5 | 6-10 | 6.5-10 | 7-9.5 | 7-9.5 | 7.5-9" },
  fraisier: { pl: "3-4.5 + 9-11 | 3-4.5 + 8.5-10.5 | 3.5-5 + 8.5-10 | 4-5 + 8-9.5 | 4.5-5.5 + 8-9 | 5-6 + 8-9", re: "4.5-7 | 5-8 | 5.5-8 | 6-8 | 6-8.5 | 6.5-9" },
  capucine: { sd: "4-6 | 4.5-6.5 | 5-6.5 | 5.5-7 | 5.5-7 | 6-7", re: "|||||" },
};
// Colonnes de DATES ; les climats d'une même colonne se distinguent dans app.js (calSeg).
const COLONNES = { med: 0, atl: 1, so: 1, rhone: 1, oce: 2, par: 2, cont: 3, mont: 4, haut: 5 };
// « 5.5-7 + 10-3 » → [[4.5, 6], [9, 14]] sur l'axe 0-12 (0 = 1er janvier).
const lireDates = (t) => t.trim() ? t.split("+").map((x) => { const [a, b] = x.trim().split("-").map((y) => Number(y) - 1); return [a, b <= a ? b + 12 : b]; }) : [];
for (const c of CULTURES) for (const [k, t] of Object.entries(DATES[c.id])) { const l = t.split("|").map(lireDates); c[k] = l.some((x) => x.length) ? l : []; }

// Les mêmes, menées en hauteur sur un treillis : le plant tient au sol dans moins de place.
// `base` renvoie au légume d'origine (photo, voisins, dates, carnet). Sources : docs/SOURCES.md.
const GRIMPANTS = [
  { base: "concombre", nom: "Concombre grimpant", place: [2, 2], rdt: 5 },
  { base: "courge", nom: "Courge grimpante", place: [3, 2], rdt: 5 },
  { base: "melon", nom: "Melon grimpant", place: [2, 2], rdt: 4 },
  { base: "haricot", nom: "Haricot à rames", dens: 16, rdt: 2 },
].map((g) => ({ ...CULTURES.find((c) => c.id === g.base), ...g, id: g.base + "-v", treillis: true }));

for (const c of [...CULTURES, ...GRIMPANTS]) if (c.place) c.dens = 16 / (c.place[0] * c.place[1]);
for (const c of [...CULTURES, ...GRIMPANTS]) if (!c.place) c.par = Math.max(1, Math.round(c.dens / 16));
const CULTURE = Object.fromEntries([...CULTURES, ...GRIMPANTS].map((c) => [c.id, c]));
for (const c of Object.values(CULTURE)) c.idb = c.base || c.id;
