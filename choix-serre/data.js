// Types de serres. Notes de 1 (faible) à 5 (fort) : appréciation de l'appli, d'après les faits cités.
// Prix en € TTC par m² au sol, relevés en ligne ; `base` et `aer` sont des estimations sauf mention contraire.
const RELEVE = "décembre 2026";

const SOURCES = {
  tunnel: ["Espace Cocon, prix des serres tunnel 2026", "https://espace-cocon.com/prix-serre-tunnel-jardin"],
  pro: ["Les Serres du Cédon, serre tunnel professionnelle", "https://lesserresducedon.fr/jardin/serre-tunnel-professionnel/"],
  potager: ["Mon Potager, tunnel ou mini-serre", "https://mon-potager.com/serre-jardin-tunnel-mini-serre-choisir/"],
  bache: ["Jardin Couvert, bâche 200 microns", "https://jardincouvert.com/baches-films-serre/15-1002-bache-lumisol-thermique.html"],
  pc: ["MaSerreVerte, prix d'une serre en polycarbonate", "https://maserreverte.com/blog/prix-dune-serre-de-jardin/"],
  epaisseur: ["Les Serres du Cédon, épaisseur du polycarbonate", "https://lesserresducedon.fr/jardin/epaisseur-polycarbonate-serre/"],
  matiere: ["L'Atelier des Serres, verre ou polycarbonate", "https://www.latelier-des-serres.com/verre-ou-polycarbonate"],
  harmony: ["Palram Canopia Harmony, fiche technique", "https://chestergarden.com/products/harmony-6x8-silver-polycarbonate-garden-greenhouse-palram-canopia"],
  verre: ["Gamm vert, serres en verre Juliana", "https://www.gammvert.fr/c/serre-en-verre-juliana"],
  adossee: ["Serre2Jardin, serre adossée", "https://www.serre2jardin.com/types-serres/serre-adossee/"],
  atee: ["ATEE, fiche technique sur l'isolation des serres (PDF)", "https://atee.fr/system/files/2025-09/FE10%20-%20Isolation%20thermique%20des%20serres_0.pdf"],
  dome: ["Jardin Couvert, serre géodésique", "https://blog.jardincouvert.com/utiliser-et-entretenir-une-serre-tunnel/tout-savoir-sur-la-serre-geodesique/"],
  domekit: ["Sol-Eco, serre dôme géodésique", "https://sol-eco-huile.fr/produit/serre-dome-geodesique/"],
  palettes: ["Chantier Facile, serre faite maison", "https://chantier-facile.fr/serre-de-jardin-fait-maison/"],
  aeration: ["Les Serres du Cédon, ventilation d'une serre", "https://lesserresducedon.fr/jardin/ventilation-serre-de-jardin/"],
  taille: ["Les Serres du Cédon, choisir sa serre", "https://lesserresducedon.fr/jardin/choisir-sa-serre-de-jardin-guide-complet/"],
  urbanisme: ["Fiche officielle, autorisation pour une serre (22 avril 2026)", "https://www.justice.fr/fiche/faut-autorisation-urbanisme-installer-serre"],
};

const CRITERES = {
  chal: "Garde la chaleur", lum: "Lumière", vent: "Tient au vent", neige: "Tient à la neige",
  mont: "Facile à monter", duree: "Dure longtemps", esth: "Belle au jardin",
};

const TYPES = [
  {
    id: "mini", nom: "Mini-serre ou châssis", art: "la mini-serre", forme: "chassis", surf: [0.5, 3], larg: 1, haut: 0.6,
    pm2: [50, 150], base: [0, 0], aer: [0, 0], racheter: 2,
    note: { chal: 2, lum: 4, vent: 3, neige: 3, mont: 5, duree: 2, esth: 2 },
    resume: "Un coffre vitré posé au sol, pour les semis et les salades d'hiver. On n'y entre pas.",
    faits: { chal: "Gagne quelques degrés, gèle par grand froid", lum: "Bonne, vitrée sur le dessus", vent: "Basse, à lester", neige: "À déneiger à la main", mont: "Moins d'une heure", duree: "3 à 5 ans (estimation)", esth: "Discrète" },
    phrases: { chal: "Ne protège pas d'un vrai gel sans voile en plus.", lum: "Lumière directe sur les semis.", mont: "Se pose en moins d'une heure, se déplace à deux.", duree: "Matériaux légers : comptez la racheter une fois ou deux en dix ans.", esth: "Purement utilitaire." },
    src: ["potager"],
  },
  {
    id: "tl", nom: "Tunnel léger", art: "le tunnel léger", forme: "arche", mat: "filet", surf: [3, 18], larg: 2, haut: 2,
    pm2: [14, 42], base: [0, 40], aer: [0, 0], housse: 2,
    note: { chal: 1, lum: 4, vent: 1, neige: 1, mont: 4, duree: 1, esth: 1 },
    resume: "Arceaux fins et housse à fenêtres, vendu en grande surface. Le moins cher à l'achat, le plus fragile.",
    faits: { chal: "Faible : un seul film", lum: "Bonne quand la housse est neuve", vent: "Peut s'arracher dès 60 à 70 km/h si mal ancré", neige: "À déneiger tout de suite", mont: "Quelques heures à deux", duree: "Housse : 2 à 4 saisons", esth: "Aspect provisoire" },
    phrases: { chal: "Se refroidit presque aussi vite que dehors la nuit.", lum: "Bonne lumière tant que la housse est neuve.", vent: "Un coup de vent de 60 à 70 km/h peut l'arracher.", neige: "Plie sous la neige : il faut la retirer aussitôt.", mont: "Monté en quelques heures, et facile à démonter.", duree: "La housse est à changer au bout de 2 à 4 saisons.", esth: "Aspect provisoire." },
    src: ["tunnel", "potager"],
  },
  {
    id: "tm", nom: "Tunnel maraîcher", art: "le tunnel maraîcher", forme: "arche", mat: "film", surf: [9, 100], larg: 4, haut: 2.4,
    pm2: [35, 80], base: [0, 80], aer: [0, 0], bache: 1,
    note: { chal: 2, lum: 5, vent: 3, neige: 2, mont: 3, duree: 3, esth: 2 },
    resume: "La serre des maraîchers en petit : tubes galvanisés et bâche de 200 microns enterrée. Beaucoup de place pour peu d'argent.",
    faits: { chal: "Faible : film simple (U 7 à 8)", lum: "Très bonne : environ 90 %", vent: "Correct si la bâche est enterrée", neige: "Limité : à déneiger", mont: "Un à deux jours à deux, avec tranchée", duree: "Structure longue, bâche 4 à 8 ans", esth: "Aspect agricole" },
    phrases: { chal: "Protège du vent et de la pluie, peu du gel.", lum: "Environ 90 % de la lumière passe : idéal pour les tomates.", vent: "Tient bien si la bâche est enterrée dans une tranchée.", neige: "La neige lourde doit être retirée.", duree: "La structure reste, seule la bâche se change tous les 4 à 8 ans.", esth: "Aspect agricole, visible de loin." },
    src: ["tunnel", "pro", "bache", "atee"],
  },
  {
    id: "pcl", nom: "Polycarbonate léger", art: "le polycarbonate léger", forme: "pignon", mat: "pc", surf: [3, 15], larg: 2, haut: 2.1,
    pm2: [55, 150], base: [50, 250], aer: [30, 60],
    note: { chal: 4, lum: 3, vent: 2, neige: 2, mont: 3, duree: 3, esth: 3 },
    resume: "Cadre en aluminium et plaques de 4 mm. La serre de jardin la plus courante, bonne pour un jardin abrité.",
    faits: { chal: "Bonne : plaques de 4 mm (U 3,9)", lum: "Correcte : environ 82 %, diffuse", vent: "Annoncé 90 km/h sur un modèle courant", neige: "Annoncé 75 kg/m²", mont: "Environ une journée à deux", duree: "Plaques 10 à 20 ans avec anti-UV", esth: "Sobre" },
    phrases: { chal: "Les plaques à double paroi isolent mieux que le verre ou la bâche.", vent: "Annoncé autour de 90 km/h : les plaques peuvent se déboîter en rafale.", neige: "Charge annoncée modeste, 75 kg/m² environ.", duree: "Plaques prévues pour 10 à 20 ans avec un traitement anti-UV." },
    src: ["epaisseur", "harmony", "matiere", "potager"],
  },
  {
    id: "pcr", nom: "Polycarbonate renforcé", art: "le polycarbonate renforcé", forme: "ogive", mat: "pc", surf: [6, 40], larg: 3, haut: 2.3,
    pm2: [80, 210], base: [50, 300], aer: [30, 60],
    note: { chal: 4, lum: 3, vent: 5, neige: 5, mont: 3, duree: 4, esth: 3 },
    resume: "Arceaux en acier galvanisé rapprochés et plaques de 6 mm. La plus solide face au vent et à la neige.",
    faits: { chal: "Bonne : plaques de 6 mm (U 3,3)", lum: "Correcte : environ 80 %, diffuse", vent: "Annoncé jusqu'à 180 km/h, bien ancrée", neige: "Annoncé jusqu'à 240 kg/m²", mont: "Une à deux journées à deux", duree: "Plaques 10 à 20 ans, acier garanti 5 ans", esth: "Sobre, ronde" },
    phrases: { chal: "Ses plaques de 6 mm isolent mieux que le verre et la bâche.", vent: "Donnée jusqu'à 180 km/h par un fabricant, si elle est bien ancrée.", neige: "Donnée jusqu'à 240 kg/m² de neige par un fabricant.", duree: "Acier galvanisé et plaques prévues pour 10 à 20 ans." },
    src: ["pc", "epaisseur", "matiere"],
  },
  {
    id: "verre", nom: "Serre en verre", art: "la serre en verre", forme: "pignon", mat: "verre", surf: [3, 25], larg: 3, haut: 2.5,
    pm2: [350, 490], base: [300, 700], aer: [30, 60],
    note: { chal: 3, lum: 5, vent: 3, neige: 4, mont: 2, duree: 5, esth: 5 },
    resume: "Verre trempé sur cadre en aluminium. La plus belle et la plus durable, la plus chère aussi.",
    faits: { chal: "Moyenne : verre simple (U 5 à 6)", lum: "Très bonne : environ 90 %", vent: "Bon sur base scellée, variable selon le cadre", neige: "Bon, toit pentu", mont: "Deux à trois jours, base bien plane", duree: "25 ans et plus", esth: "La plus élégante" },
    phrases: { lum: "Environ 90 % de lumière, et le verre ne jaunit pas.", neige: "Le toit pentu et le verre trempé encaissent bien la neige.", mont: "Demande une base parfaitement plane et deux à trois jours de montage.", duree: "Prévue pour 25 ans et plus.", esth: "La plus belle : on y met volontiers une table." },
    src: ["verre", "matiere", "atee"],
  },
  {
    id: "adossee", nom: "Serre adossée", art: "la serre adossée", forme: "appentis", mat: "verre", surf: [2, 15], larg: 2, haut: 2.4,
    pm2: [130, 500], base: [300, 700], aer: [30, 60],
    note: { chal: 5, lum: 4, vent: 4, neige: 3, mont: 2, duree: 4, esth: 4 },
    resume: "Fixée à un mur au soleil, qui rend la nuit la chaleur du jour. En polycarbonate ou en verre.",
    faits: { chal: "Très bonne : jusqu'à 5 à 8 °C de plus, selon un guide", lum: "Bonne, d'un seul côté", vent: "Bon : tenue par le mur", neige: "Attention à la neige qui tombe du toit", mont: "Deux à trois jours, perçage et étanchéité", duree: "10 à 20 ans et plus selon la matière", esth: "Prolonge la maison" },
    phrases: { chal: "Le mur rend la nuit la chaleur du jour : 5 à 8 °C de gagnés selon un guide.", lum: "Bonne lumière si le mur regarde le sud.", vent: "Le mur la tient et la protège du vent.", mont: "Il faut percer le mur et soigner l'étanchéité.", duree: "Dure au moins aussi longtemps que ses plaques, 10 à 20 ans.", esth: "Prolonge la maison, accessible en chaussons." },
    src: ["adossee", "epaisseur"],
  },
  {
    id: "dome", nom: "Dôme géodésique", art: "le dôme", forme: "dome", mat: "film", surf: [10, 50], larg: 4, haut: 2.3,
    pm2: [100, 295], base: [0, 150], aer: [0, 60], bache: 1,
    note: { chal: 3, lum: 4, vent: 4, neige: 4, mont: 1, duree: 3, esth: 4 },
    resume: "Une demi-sphère de triangles. Solide et originale, mais longue à monter et basse sur les bords.",
    faits: { chal: "Moyenne : peu de parois, film simple", lum: "Bonne, de tous côtés", vent: "Forme favorable, sans valeur annoncée", neige: "La neige glisse, sans valeur annoncée", mont: "Difficile : beaucoup de pièces", duree: "Structure longue, film 4 à 8 ans", esth: "Originale" },
    phrases: { lum: "Reçoit le soleil de tous les côtés.", vent: "Sa forme ronde offre peu de prise au vent.", neige: "La neige glisse sur ses pentes.", mont: "Montage long et exigeant, avec beaucoup de pièces.", esth: "Une vraie présence dans le jardin." },
    src: ["dome", "domekit", "atee"],
  },
  {
    id: "palettes", nom: "Serre en palettes", art: "la serre en palettes", forme: "pignon", mat: "palette", surf: [4, 15], larg: 2.4, haut: 2.2,
    pm2: [8, 25], base: [20, 60], aer: [0, 0], bache: 1,
    note: { chal: 2, lum: 3, vent: 2, neige: 2, mont: 1, duree: 2, esth: 3 },
    resume: "À construire soi-même : palettes marquées HT, bâche ou vieilles fenêtres. Presque gratuite, si vous avez le temps.",
    faits: { chal: "Faible sans double paroi", lum: "Correcte : le bois fait de l'ombre", vent: "Dépend de votre ancrage", neige: "Dépend de votre charpente", mont: "Plusieurs week-ends", duree: "5 à 8 ans (estimation), bois hors sol", esth: "Rustique, à votre goût" },
    phrases: { chal: "Isole peu sans double paroi.", vent: "Tient comme vous l'avez construite : soignez l'ancrage.", neige: "La charpente doit être pensée pour la neige.", mont: "Plusieurs week-ends de travail, avec des outils.", duree: "Le bois pourrit vite s'il touche la terre : posez-le sur des plots.", esth: "Du bois, et une serre qui ne ressemble à aucune autre." },
    src: ["palettes"],
  },
];

const PAS_SURFACE = [1, 2, 3, 4, 6, 8, 10, 12, 15, 18, 24, 30, 40, 60];
const PAS_BUDGET = [100, 150, 200, 300, 400, 500, 700, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7000, 10000];

// `poids` : ce que la réponse ajoute à l'importance de chaque critère.
const QUESTIONS = [
  { id: "usage", titre: "Que voulez-vous en faire ?", aide: "Plusieurs choix possibles", multi: true, choix: [
    { v: "semis", t: "Mes semis et mes plants", poids: { lum: 2, chal: 1 } },
    { v: "ete", t: "Tomates et légumes d'été", poids: { lum: 3 } },
    { v: "annee", t: "Récolter toute l'année", poids: { chal: 3, lum: 2 } },
    { v: "agrumes", t: "Abriter agrumes et plantes fragiles", poids: { chal: 4 } },
    { v: "detente", t: "Un coin pour s'asseoir", poids: { esth: 5, chal: 1 } }] },
  { id: "surface", titre: "Quelle place avez-vous ?", pas: PAS_SURFACE, unite: "m²" },
  { id: "budget", titre: "Quel budget pour tout installer ?", pas: PAS_BUDGET, unite: "€" },
  { id: "expo", titre: "Votre jardin est…", choix: [
    { v: "abrite", t: "Abrité", poids: { vent: 1 } },
    { v: "vent", t: "Venté", poids: { vent: 5 } },
    { v: "neige", t: "Souvent enneigé", poids: { neige: 5, vent: 1 } },
    { v: "deux", t: "Venté et enneigé", poids: { vent: 4, neige: 4 } }] },
  { id: "hiver", titre: "Vos hivers sont…", choix: [
    { v: "doux", t: "Doux, il gèle peu", poids: {} },
    { v: "moyen", t: "Froids, avec des gelées", poids: { chal: 1 } },
    { v: "rude", t: "Rudes, sous −10 °C", poids: { chal: 3 } }] },
  { id: "montage", titre: "Et pour le montage ?", choix: [
    { v: "simple", t: "Le plus simple possible", poids: { mont: 4 } },
    { v: "journee", t: "Un week-end à deux", poids: { mont: 2 } },
    { v: "bricole", t: "J'aime bricoler, j'ai le temps", poids: {} }] },
  { id: "duree", titre: "Vous la voulez pour…", choix: [
    { v: "court", t: "Deux ou trois ans, ou à déplacer", poids: { prix: 4, mont: 1 } },
    { v: "dix", t: "Une dizaine d'années", poids: { duree: 2 } },
    { v: "long", t: "Le plus longtemps possible", poids: { duree: 5 } }] },
];

const DEFAUT = { usage: ["ete"], surface: 10, mur: false, budget: 2000, expo: "abrite", hiver: "moyen", montage: "journee", duree: "dix" };

if (typeof module !== "undefined") module.exports = { TYPES, QUESTIONS, SOURCES, CRITERES, DEFAUT, PAS_SURFACE, PAS_BUDGET };
