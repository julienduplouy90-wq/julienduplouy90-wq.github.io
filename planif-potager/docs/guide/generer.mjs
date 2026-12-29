#!/usr/bin/env node
/* Fabrique les pages de conseils de misterpotager.com (dossier mister-potager/) à partir des données de l'application :
   dates, climats, distances, rendements, voisins, variétés, et les gelées calculées sur les relevés de Météo-France (gel.json).
   Rien n'est écrit à la main dans les pages : on change les données ou ce fichier, puis « node generer.mjs ».
   MAJ : à changer seulement quand le contenu change vraiment. */
import { readFileSync, writeFileSync, mkdirSync,  } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { NOMS, DEPARTEMENTS, CLIMATS } from "./noms.mjs";
const ici = dirname(fileURLToPath(import.meta.url)), app = join(ici, "../.."), site = join(app, "../mister-potager"), URL0 = "https://misterpotager.com";
const MAJ = "2026-12-29", CSS = "/guide.css?v=1";

/* ---------- Les données de l'application, lues dans son propre code ---------- */
const lire = (f) => readFileSync(join(app, f), "utf8"), A = lire("app.js"), bout = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error("introuvable : " + a); return t.slice(i, j); };
const ctx = vm.createContext({});
vm.runInContext([lire("data.js"), lire("varietes.js"), bout(lire("quantites.js"), "const DOSES", "const EN_TERRE"), bout(lire("eau.js"), "const SOIF ", "\nfunction "), bout(lire("sol.js"), "const PLEIN_SOLEIL", "const manqueSoleil"),
  "const S = {}, apres = {};", bout(A, "const ZONES", "/* ---------- Démarrage du potager"), bout(A, "function recolle(", "const couper"), bout(A, "const DEPTS", "const depDe"),
  "globalThis.D = { CULTURES, CULTURE, FAMILLES, VARIETES, DOSES, SOIF, SOIF_DE, PLEIN_SOLEIL, OMBRE_LEGERE, ZONES, ETE, DEPTS, HAUTS, abri: (c, z) => z.abri.includes(c.idb), cal: (c, z) => { S.climat = z; const C = calPlein(c); return { sa: recolle(C.sa, true), sd: recolle(C.sd, true), pl: recolle(C.pla, true), re: recolle(C.rec, true) }; } };"].join("\n"), ctx);
const D = ctx.D, GEL = JSON.parse(readFileSync(join(ici, "gel.json"), "utf8")), LEG = D.CULTURES.filter((c) => NOMS[c.id]), Z = Object.fromEntries(D.ZONES.map((z) => [z.id, z]));
const FROIDS = Object.keys(CLIMATS);

/* ---------- Écrire les dates et les nombres ---------- */
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], FIN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const maj = (s) => s[0].toUpperCase() + s.slice(1), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), nb = (n, d = 1) => n.toLocaleString("fr-FR", { maximumFractionDigits: d });
const le = (j) => (j === 1 ? "1er" : j);
const debut = (v) => { v = ((v % 12) + 12) % 12; const m = Math.floor(v + 0.001); return `${le(v - m > 0.4 ? 16 : 1)} ${MOIS[m]}`; };
const fin = (v) => { v = (((v - 0.001) % 12) + 12) % 12; const m = Math.floor(v); return `${v - m > 0.5 ? FIN[m] : 15} ${MOIS[m]}`; };
const periode = (L) => L.map(([a, b]) => `du ${debut(a)} au ${fin(b)}`).join(", puis "), court = (L) => L.map(([a, b]) => `${debut(a)} – ${fin(b)}`).join("<br>") || "–";
const jour = (n) => { let m = 0; while (n >= FIN[m]) n -= FIN[m++]; return `${le(n + 1)} ${MOIS[m]}`; }; // 0 = 1er janvier
const liste = (L) => (L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " et " + L.at(-1)), lien = (h, t) => `<a href="${h}">${t}</a>`;
const page = { leg: (id) => `/quand-planter/${NOMS[id][0]}/`, cli: (z) => `/calendrier-des-semis/${CLIMATS[z][0]}/` };
const legL = (id) => (NOMS[id] ? lien(page.leg(id), D.CULTURE[id].nom.toLowerCase()) : D.CULTURE[id].nom.replace(/ \(.*/, "").toLowerCase());

/* ---------- Le modèle de page ---------- */
const faites = [];
const EDITEUR = { "@type": "Organization", "@id": URL0 + "/#editeur", name: "Mister Potager", url: URL0 + "/", logo: URL0 + "/img/mister-180.png", email: "contact@misterpotager.com" };
function ecrire(chemin, { titre, h1, desc, fil = [], corps, plus = [], appel = "Voyez ces dates sur votre propre jardin", type = "Article" }) {
  const u = URL0 + chemin, F = [["Accueil", "/"], ...fil, [h1, chemin]];
  const ld = { "@context": "https://schema.org", "@graph": [{ "@type": type, "@id": u + "#page", headline: h1, name: h1, description: desc, url: u, mainEntityOfPage: u, inLanguage: "fr", datePublished: "2026-12-29", dateModified: MAJ, author: { "@id": EDITEUR["@id"] }, publisher: { "@id": EDITEUR["@id"] }, image: URL0 + "/img/partage.jpg" }, EDITEUR, { "@type": "BreadcrumbList", itemListElement: F.map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: URL0 + h })) }, ...plus] };
  let html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titre)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#14382a">
  <link rel="canonical" href="${u}">
  <meta property="og:type" content="article"><meta property="og:site_name" content="Mister Potager"><meta property="og:locale" content="fr_FR">
  <meta property="og:url" content="${u}"><meta property="og:title" content="${esc(titre)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${URL0}/img/partage.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96"><link rel="apple-touch-icon" href="/img/mister-180.png">
  <link rel="preload" href="/polices/mister.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${CSS}">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
  <header><a class="logo" href="/"><img src="/img/mister-tete.webp" alt="" width="42" height="42">Mister Potager</a><a class="bouton petit" href="/#adresse">Créer mon potager</a></header>
  <main>
    <nav class="fil" aria-label="Fil d'Ariane">${F.slice(0, -1).map(([n, h]) => lien(h, n)).join(" › ")}</nav>
    <h1>${h1}</h1>
${corps}
    <aside class="appel"><div><b>${appel}</b><p>Écrivez votre adresse : votre jardin s'affiche vu du ciel, vous y placez vos légumes, et les dates suivent votre climat. Gratuit pour le moment.</p></div><a class="bouton" href="/#adresse">Créer mon potager</a></aside>
    <p class="maj">Mis à jour le <time datetime="${MAJ}">${Number(MAJ.slice(8))} ${MOIS[+MAJ.slice(5, 7) - 1]} ${MAJ.slice(0, 4)}</time> par Mister Potager. Une erreur, une date qui ne colle pas chez vous ? Écrivez à <a href="mailto:contact@misterpotager.com">contact@misterpotager.com</a>.</p>
  </main>
  <footer><span>Mister Potager</span>${[["/guide/", "Tous les conseils"], ["/calendrier-des-semis/", "Calendrier des semis"], ["/dernieres-gelees/", "Dernières gelées"], ["/mentions-legales.html", "Mentions légales"], ["/vos-donnees.html", "Vos données"]].map(([h, t]) => lien(h, t)).join("")}</footer>
</body>
</html>
`;
  html = html.replace(/(\d) (m|kg|cm|%|000|juin|mai|mars|avril|août|juillet|janvier|février|septembre|octobre|novembre|décembre)(?![\p{L}\d])/gu, "$1\u00a0$2").replace(/1er (?=\p{L})/gu, "1er\u00a0"); mkdirSync(join(site, chemin), { recursive: true }); writeFileSync(join(site, chemin, "index.html"), html); faites.push(chemin);
}
const tableau = (tetes, lignes, legende, cl = "") => `    <div class="large" tabindex="0" role="region" aria-label="${esc(legende)}"><table${cl ? ` class="${cl}"` : ""}><caption><span>${legende}</span></caption><thead><tr>${tetes.map((t) => `<th scope="col">${t}</th>`).join("")}</tr></thead><tbody>\n${lignes.map((l) => `<tr${l.id ? ` id="${l.id}"` : ""}>${l.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("\n")}\n</tbody></table></div>`;
const SOURCE_GEL = `<a href="https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-quotidiennes" rel="noopener">relevés quotidiens de Météo-France</a> (Licence Ouverte 2.0)`;
const METHODE = `<p>Les dates viennent de trois calendriers comparés légume par légume (<a href="https://www.ecolotheque.montpellier3m.fr/sites/default/files/documents/Calendrier%20des%20cultures%20potag%C3%A8res.pdf" rel="noopener">Écolothèque de Montpellier</a>, <a href="https://draaf.auvergne-rhone-alpes.agriculture.gouv.fr/IMG/pdf/FICHE_TECH_CALENDRIER_SEMIS_PLANTATIONS_RECOLTES-2_cle091634.pdf" rel="noopener">CIVAM et DRAAF Auvergne-Rhône-Alpes</a>, <a href="https://natpro.be/wp-content/uploads/2024/08/CET-CalendrierDesSemis-2022-Web.pdf" rel="noopener">Cycle en Terre</a>), puis recalées sur les gelées que nous avons calculées à partir des ${SOURCE_GEL}. En montagne, nous n'avons pas trouvé de calendrier local : ces dates-là sont déduites des gelées, elles sont moins sûres.</p>`;

/* ---------- Une page par légume ---------- */
const ordre = ["med", "so", "par", "cont", "mont"];
for (const c of LEG) {
  const [, un, des, du] = NOMS[c.id], C = Object.fromEntries(FROIDS.map((z) => [z, D.cal(c, z)])), P = C.par, ete = D.ETE.has(c.id);
  const plante = P.pl.length > 0, geste = plante ? "pl" : "sd", verbe = plante ? "plante" : "sème", inf = !plante ? "semer" : P.sa.length || P.sd.length ? "semer et planter" : "planter";
  const h1 = `Quand ${inf} ${des} ?`, dit = (z) => periode(C[z][geste]);
  const autres = [["med", "en climat méditerranéen"], ["so", "dans le Sud-Ouest"], ["cont", "dans l'Est"], ["mont", "entre 500 et 1 000 m d'altitude"]].filter(([z]) => C[z][geste].length);
  const rep = `Dans le Bassin parisien et le Centre, on ${verbe} ${des} ${plante ? "au jardin " : "en pleine terre "}<b>${dit("par")}</b>. ${autres.map(([z, n], i) => `${i ? n : maj(n)} : ${dit(z)}`).join(" ; ")}.${P.sa.length ? ` Le semis au chaud, à l'intérieur, se fait ${periode(P.sa)}.` : ""} ${P.re.length ? `La récolte va ${periode(P.re)}.` : ""}`;
  const cols = [["sa", "Semis au chaud"], ["sd", "Semis en place"], ["pl", "Plantation"], ["re", "Récolte"]].filter(([k]) => FROIDS.some((z) => C[z][k].length));
  const T = tableau(["Climat", ...cols.map((x) => x[1])], FROIDS.map((z) => [lien(page.cli(z), maj(CLIMATS[z][2])) + (D.abri(c, Z[z]) ? "<small>sous serre ou tunnel conseillé</small>" : ""), ...cols.map(([k]) => court(C[z][k]))]), `Dates pour ${des}, en plein air, selon le climat`);
  // La place, le rendement
  const s = D.DOSES[c.id], cm = (x) => (x < 10 ? Math.round(x) : Math.round(x / 5) * 5), pm = c.dens, ecart = s?.r && !c.place ? cm(1e4 / (c.dens * s.r)) : 0;
  const place = c.place ? (c.place[0] === c.place[1] ? `${c.place[0] * 25} cm de chaque côté` : `${c.place[0] * 25} cm sur ${c.place[1] * 25} cm`) : "";
  const dist = c.place ? `Comptez <b>${place}</b> par plant, soit environ ${nb(pm)} plant${pm >= 2 ? "s" : ""} par m².${s?.poquet ? ` En semis direct : ${s.poquet} graines par trou, puis on garde la plus belle pousse.` : ""}` : ecart ? `Gardez <b>un plant tous les ${ecart} cm environ</b>, sur des rangs espacés de ${s.r} cm, soit environ ${nb(pm, 0)} plants par m².${s.poquet ? ` On sème ${s.poquet} graines par trou, puis on garde la plus belle pousse.` : s.k >= 1.5 ? " On sème plus serré, puis on éclaircit." : ""}` : `Gardez <b>un plant tous les ${cm(100 / Math.sqrt(pm))} cm</b> en tous sens, soit environ ${nb(pm, 0)} plants par m².`;
  const r = c.rdt, parPlant = c.place && r / pm >= 0.2 ? `, soit ${nb(r / pm)} kg par plant` : "", rend = `Environ <b>${nb(r)} kg par m²</b>${parPlant}, pour un potager amateur en plein air. C'est une moyenne prudente : la terre, l'arrosage et la variété changent beaucoup le résultat.${ete ? ` Les légumes d'été donnent davantage dans le Midi, et environ ${Math.round((1 - Z.mont.f) * 100)} % de moins entre 500 et 1 000 m (estimation).` : ""}`;
  const soif = D.SOIF[D.SOIF_DE[c.id] || "moyen"], sol = D.PLEIN_SOLEIL.has(c.id) ? "Il faut une place en plein soleil : comptez 8 heures par jour, et pas moins de 6." : D.OMBRE_LEGERE.has(c.id) ? "3 à 4 heures de soleil par jour suffisent." : "Une demi-journée de soleil suffit.";
  const V = D.VARIETES[c.id] || [], fam = LEG.filter((x) => x.fam === c.fam && x.id !== c.id && c.fam !== "aut");
  const froid = ete ? `    <h2>Attention au gel</h2>\n    <p>${maj(un)} ne supporte pas le gel. En plaine, la dernière gelée tombe en moyenne le ${jour(GEL.climat.par.m)} dans le Bassin parisien et le Centre, mais dans les coins froids, une année sur dix, elle arrive encore après le ${jour(GEL.climat.par.froid)}. C'est pour cela que nous y conseillons d'attendre le ${debut(P[geste][0][0])}. Regardez ${lien("/dernieres-gelees/", "les dernières gelées dans votre département")}, et la météo avant de planter.</p>\n` : "";
  ecrire(page.leg(c.id), {
    titre: `${h1.replace(" ?", "")} : dates par région`, h1, fil: [["Quand planter", "/quand-planter/"]],
    desc: `${h1} Dans le Bassin parisien, ${dit("par")}. Dates pour 9 climats de France, distances et rendement.`,
    corps: `    <p class="reponse">${rep}</p>
    <h2>Les dates selon votre climat</h2>
${T}
    <p>Vous ne savez pas dans quel climat vous êtes ? ${lien("/calendrier-des-semis/#departements", "Cherchez votre département")}. Au-dessus de 500 m, prenez toujours une des deux lignes « montagne ».</p>
${froid}    <h2>À quelle distance ${plante ? "planter" : "semer"} ${des} ?</h2>
    <p>${dist}</p>
    <h2>Quel rendement au m² ?</h2>
    <p>${rend}</p>
    <h2>Soleil et eau</h2>
    <p>${sol} Côté arrosage, comptez ${soif[0]} à ${soif[1]} litres par m² et par jour quand il ne pleut pas, le haut de la fourchette étant pour les fortes chaleurs.</p>
    <h2>Avec quels légumes l'associer ?</h2>
    <p>${c.amis.length ? `Bons voisins selon les jardiniers : ${liste(c.amis.map(legL))}.` : ""} ${c.ennemis.length ? `À éloigner : ${liste(c.ennemis.map(legL))}.` : ""} Ces associations viennent de l'usage, pas d'essais mesurés. ${lien("/associations-de-legumes/", "Voir tout le tableau")}.</p>
${V.length ? `    <h2>Quelques variétés courantes</h2>\n    <ul class="varietes">${V.map((v) => `<li><b>${v.n}</b>${v.d ? ` : ${v.d}` : ""}</li>`).join("")}</ul>\n` : ""}    <h2>D'où viennent ces chiffres</h2>
    ${METHODE}
    <p>Distances et rendement : ${lien("https://www.un-jardin-bio.com/wp-content/uploads/2014/09/distances-profondeurs-semis.pdf", "Les Formations du Jardinier Bio")} et ${lien("https://www.fermedesaintemarthe.com/blogs/techniques-de-culture-au-potager/le-rendement-des-legumes", "Ferme de Sainte Marthe")}, en gardant la valeur prudente.${["aneth", "fraisier", "basilic", "mais", "persil"].includes(c.id) ? " Pour ce légume, le rendement est un ordre de grandeur, sans source précise." : ""}</p>
${fam.length ? `    <p class="voir">De la même famille (${D.FAMILLES[c.fam].nom.toLowerCase()}), à ne pas remettre au même endroit l'année suivante : ${liste(fam.map((x) => legL(x.id)))}.</p>` : ""}`,
    appel: `Voyez quand ${inf} ${des} dans votre propre jardin`,
  });
}
ecrire("/quand-planter/", {
  titre: "Quand planter et semer chaque légume : 35 légumes, dates par région", h1: "Quand planter chaque légume ?", desc: "Dates de semis, de plantation et de récolte de 35 légumes au potager, dans le Bassin parisien, le Sud-Ouest, le Midi, l'Est et en montagne.",
  corps: `    <p class="reponse">En France, les légumes qui craignent le gel (tomate, courgette, haricot, melon…) se plantent <b>à partir du 16 avril en climat méditerranéen, du 1er mai dans le Sud-Ouest, du 16 mai dans le Bassin parisien et l'Est, et du 1er juin entre 500 et 1 000 m</b>. Les autres commencent dès février ou mars. Touchez un légume pour voir ses dates dans les neuf climats.</p>
${tableau(["Légume", "Semis au chaud", "Semis en place", "Plantation", "Récolte"], LEG.map((c) => { const k = D.cal(c, "par"); return [lien(page.leg(c.id), c.nom), court(k.sa), court(k.sd), court(k.pl), court(k.re)]; }), "Dates dans le Bassin parisien et le Centre, en plein air")}
    <p>Pour les autres régions : ${liste(FROIDS.filter((z) => z !== "par").map((z) => lien(page.cli(z), CLIMATS[z][2])))}.</p>
    <h2>D'où viennent ces dates</h2>
    ${METHODE}`,
});

/* ---------- Le calendrier par climat ---------- */
const depsDe = (z) => D.DEPTS[z]?.split(" ").map((d) => `${DEPARTEMENTS[d]} (${d})`);
const gelDit = (z) => { const g = GEL.climat[z]; return `La dernière gelée tombe en moyenne le <b>${jour(g.m)}</b> ; neuf années sur dix, elle est passée le <b>${jour(g.h)}</b>. La première gelée d'automne arrive en moyenne le ${jour(g.pm)}.`; };
const dansMois = (L, m) => L.some(([a, b]) => [0, 12].some((k) => Math.min(b, m + k + 1) - Math.max(a, m + k) > 0.4));
for (const z of FROIDS) {
  const [, ou, nom] = CLIMATS[z], K = LEG.map((c) => [c, D.cal(c, z)]), g = GEL.climat[z], deps = depsDe(z);
  const mois = MOIS.map((m, i) => { const q = (k) => K.filter(([, C]) => dansMois(C[k], i)).map(([c]) => lien(page.leg(c.id), c.nom.toLowerCase())); const L = [["Semer au chaud", q("sa")], ["Semer en pleine terre", q("sd")], ["Planter", q("pl")], ["Récolter", q("re")]].filter(([, l]) => l.length); return `    <h3 id="${m.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}">${maj(m)}</h3>\n    ${L.length ? `<ul>${L.map(([t, l]) => `<li><b>${t} :</b> ${l.join(", ")}.</li>`).join("")}</ul>` : "<p>Rien à semer ni à récolter : le moment de préparer le plan.</p>"}`; }).join("\n");
  ecrire(page.cli(z), {
    titre: `Calendrier des semis ${ou}, mois par mois`, h1: `Calendrier du potager ${ou}`, fil: [["Calendrier des semis", "/calendrier-des-semis/"]],
    desc: `Quoi semer, planter et récolter chaque mois ${ou} : 35 légumes. Dernière gelée en moyenne le ${jour(g.m)}, d'après 30 ans de relevés.`,
    corps: `    <p class="reponse">${maj(ou)}, les légumes qui craignent le gel se plantent dehors <b>à partir du ${debut(D.cal(D.CULTURE.tomate, z).pl[0][0])}</b>. ${gelDit(z)}</p>
    <p>${deps ? `Départements concernés, en dessous de 500 m : ${liste(deps)}.` : z === "mont" ? "Ce calendrier vaut pour tous les jardins situés entre 500 et 1 000 m : Massif central, Jura, Vosges, piémonts des Alpes et des Pyrénées." : "Ce calendrier vaut pour tous les jardins situés au-dessus de 1 000 m, dans les Alpes, les Pyrénées et sur les hauts plateaux."}${deps ? ` Plus haut, prenez ${lien(page.cli("mont"), "le calendrier de moyenne montagne")}.` : ""}</p>
    <h2>Mois par mois</h2>
    <p class="mois">${MOIS.map((m) => lien("#" + m.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), maj(m))).join(" ")}</p>
${mois}
    <h2>Légume par légume</h2>
${tableau(["Légume", "Semis au chaud", "Semis en place", "Plantation", "Récolte"], K.map(([c, k]) => [lien(page.leg(c.id), c.nom) + (D.abri(c, Z[z]) ? "<small>sous serre ou tunnel conseillé</small>" : ""), court(k.sa), court(k.sd), court(k.pl), court(k.re)]), `Dates ${ou}, en plein air`)}
    <h2>D'où viennent ces dates</h2>
    <p>Gelées : ${nb(g.n, 0)} stations, 1996 à 2025. ${lien("/dernieres-gelees/", "Voir les gelées de votre département")}.</p>
    ${METHODE}`,
    appel: "Ce calendrier, réduit à vos propres légumes",
  });
}
ecrire("/calendrier-des-semis/", {
  titre: "Calendrier des semis 2027 par région : 9 climats de France", h1: "Calendrier des semis et plantations par région", desc: "Le calendrier du potager change selon la région. Trouvez votre département parmi 9 climats de France métropolitaine : semis, plantation et récolte de 35 légumes.",
  corps: `    <p class="reponse">Il n'y a pas un calendrier des semis pour la France, mais plusieurs. Entre le pourtour méditerranéen et la moyenne montagne, <b>la date pour planter les tomates dehors va du ${debut(D.cal(D.CULTURE.tomate, "med").pl[0][0])} au ${debut(D.cal(D.CULTURE.tomate, "mont").pl[0][0])}</b>, soit un mois et demi d'écart. Choisissez votre climat, puis suivez son calendrier. Ces dates valent chaque année, donc pour 2027 aussi : seule la météo du moment peut les décaler.</p>
${tableau(["Climat", "Dernière gelée, en moyenne", "Passée 9 années sur 10 le", "Planter les tomates à partir du"], FROIDS.map((z) => [lien(page.cli(z), maj(CLIMATS[z][2])), jour(GEL.climat[z].m), jour(GEL.climat[z].h), debut(D.cal(D.CULTURE.tomate, z).pl[0][0])]), "Les neuf climats du potager en France métropolitaine")}
    <h2 id="departements">Quel est le climat de mon département ?</h2>
    <p>Au-dessus de 500 m d'altitude, prenez toujours ${lien(page.cli("mont"), "la moyenne montagne")}, et au-dessus de 1 000 m ${lien(page.cli("haut"), "la montagne")}.</p>
${tableau(["Département", "Climat, en dessous de 500 m"], Object.entries(DEPARTEMENTS).map(([d, n]) => { const z = Object.keys(D.DEPTS).find((k) => D.DEPTS[k].split(" ").includes(d)); return [`${d} · ${n}`, lien(page.cli(z), maj(CLIMATS[z][2])) + (D.HAUTS.has(d) ? "<small>la plupart des jardins y sont en altitude</small>" : "")]; }), "Les 96 départements et leur climat au potager")}
    <h2>D'où viennent ces dates</h2>
    ${METHODE}`,
});

/* ---------- Les gelées ---------- */
const depG = Object.entries(GEL.dep).map(([d, o]) => [d === "20" ? "2A et 2B" : d, d === "20" ? "Corse" : DEPARTEMENTS[d], o]).sort((a, b) => a[0].localeCompare(b[0], "fr"));
const ligneG = (k) => depG.filter(([, , o]) => o[k]).map(([d, n, o]) => { const g = o[k], l = [`${d} · ${n}`, jour(g.m), jour(g.h), g.n >= 5 ? jour(g.froid) : "–", jour(g.pm), jour(g.pb), `${nb(g.apres)} %`, String(g.n)]; if (k === "bas") l.id = "d" + d.slice(0, 2).toLowerCase(); return l; });
const TG = ["Département", "Dernière gelée, en moyenne", "Passée 9 années sur 10 le", "Même chose, coins froids", "Première gelée d'automne, en moyenne", "1 année sur 10, dès le", "Années où il gèle après le 13 mai", "Stations"], ev = GEL.evolution.j;
const csv = [["departement", "nom", "altitude", "stations", "derniere_gelee_moyenne", "derniere_gelee_9_annees_sur_10", "premiere_gelee_moyenne", "premiere_gelee_1_annee_sur_10", "annees_avec_gel_apres_le_13_mai_pourcent"].join(";"), ...depG.flatMap(([d, n, o]) => [["bas", "0-500 m"], ["haut", "500-1000 m"]].filter(([k]) => o[k]).map(([k, a]) => [d, n, a, o[k].n, jour(o[k].m), jour(o[k].h), jour(o[k].pm), jour(o[k].pb), String(o[k].apres).replace(".", ",")].join(";")))].join("\r\n") + "\r\n";
const CALCUL = `<p>Nous avons repris les ${SOURCE_GEL}, de 1996 à 2025 : la température minimale de chaque nuit, dans ${nb(GEL.postes, 0)} stations qui ont au moins quinze années complètes, soit ${nb(GEL.annees, 0)} années de relevés. Une gelée est une nuit où le thermomètre, sous abri à environ 1,50 m du sol, descend à 0 °C ou moins. Pour chaque station, nous avons noté la dernière gelée du printemps et la première de l'automne, puis fait la moyenne par département. Une année sans gel après le Nouvel An compte pour un 1er janvier : c'est pourquoi la moyenne tombe si tôt sur la Côte d'Azur et en Corse. Les stations des villes sont plus douces que les jardins de campagne autour, et au ras du sol il peut geler alors que la station reste juste au-dessus de 0 °C.</p>`;
ecrire("/dernieres-gelees/", {
  titre: "Dernières gelées par département : dates sur 30 ans", h1: "Date des dernières gelées par département", type: "Article",
  desc: `Date moyenne de la dernière gelée dans chaque département, calculée sur 30 ans de relevés de Météo-France (${nb(GEL.postes, 0)} stations). Première gelée et risque après les saints de glace.`,
  corps: `    <p class="reponse">En plaine, la dernière gelée tombe en moyenne <b>le ${jour(GEL.climat.med.m)} en climat méditerranéen, le ${jour(GEL.climat.so.m)} dans le Sud-Ouest, le ${jour(GEL.climat.par.m)} dans le Bassin parisien et le Centre et le ${jour(GEL.climat.cont.m)} dans l'Est</b>. Pour planter sans grand risque, regardez plutôt la date à laquelle le gel est passé neuf années sur dix : le ${jour(GEL.climat.med.h)}, le ${jour(GEL.climat.so.h)}, le ${jour(GEL.climat.par.h)} et le ${jour(GEL.climat.cont.h)}. Calcul de Mister Potager sur les relevés de Météo-France, 1996 à 2025.</p>
    <h2>Votre département, en dessous de 500 m</h2>
${tableau(TG, ligneG("bas"), "Gelées par département, jardins en dessous de 500 m, 1996 à 2025", "gel")}
    <p>« Coins froids » : la date qui convient à une station froide sur dix du département, un fond de vallée par exemple. Avec moins de cinq stations, nous ne la donnons pas. <a href="/dernieres-gelees/dernieres-gelees-par-departement.csv" download>Télécharger le tableau (CSV)</a>.</p>
    <h2>Entre 500 et 1 000 m d'altitude</h2>
${tableau(TG, ligneG("haut"), "Gelées par département, jardins entre 500 et 1 000 m, 1996 à 2025", "gel")}
    <h2>Par climat</h2>
${tableau(["Climat", "Dernière gelée, en moyenne", "Passée 9 années sur 10 le", "Première gelée d'automne", "Jours sans gel", "Stations"], FROIDS.map((z) => { const g = GEL.climat[z]; return [lien(page.cli(z), maj(CLIMATS[z][2])), jour(g.m), jour(g.h), jour(g.pm), String(g.sansgel), String(g.n)]; }), "Gelées par climat, 1996 à 2025 (montagne : stations de 1 000 à 1 500 m)")}
    <h2>Les gelées de printemps reculent-elles ?</h2>
    <p>Un peu. Dans les ${GEL.evolution.n} stations de plaine suivies sur toute la période, la dernière gelée tombait en moyenne le ${jour(Math.round(ev[0]))} entre 1996 et 2010, et le ${jour(Math.round(ev[1]))} entre 2011 et 2025 : ${Math.round(ev[0] - ev[1])} jours plus tôt. C'est l'automne qui change le plus : la première gelée est passée du ${jour(Math.round(ev[2]))} au ${jour(Math.round(ev[3]))}, soit ${Math.round(ev[3] - ev[2])} jours de plus pour les dernières récoltes.</p>
    <h2>Faut-il attendre les saints de glace ?</h2>
    <p>Dans la plupart des plaines, le gel après le 13 mai est devenu rare : ${nb(GEL.plaine.mai13)} % des années en moyenne. ${lien("/saints-de-glace/", "Le détail par région")}.</p>
    <h2>Comment nous avons calculé</h2>
    ${CALCUL}
    <p>Vous pouvez reprendre ces chiffres en citant « Mister Potager, d'après Météo-France » avec un lien vers cette page.</p>`,
  plus: [{ "@type": "Dataset", "@id": URL0 + "/dernieres-gelees/#donnees", name: "Dates des dernières et premières gelées par département, France métropolitaine, 1996-2025", description: "Dates moyennes de la dernière gelée de printemps et de la première gelée d'automne, par département et par tranche d'altitude, calculées à partir des températures minimales quotidiennes de Météo-France.", url: URL0 + "/dernieres-gelees/", license: "https://www.etalab.gouv.fr/licence-ouverte-open-licence/", isBasedOn: "https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-quotidiennes", temporalCoverage: "1996/2025", spatialCoverage: "France métropolitaine", creator: { "@id": EDITEUR["@id"] }, isAccessibleForFree: true, dateModified: MAJ, distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: URL0 + "/dernieres-gelees/dernieres-gelees-par-departement.csv" }] }],
});
writeFileSync(join(site, "dernieres-gelees/dernieres-gelees-par-departement.csv"), "\ufeff" + csv);
{
  const risque = depG.filter(([, , o]) => o.bas?.n >= 5).sort((a, b) => b[2].bas.apres - a[2].bas.apres), nuls = depG.filter(([, , o]) => o.bas && o.bas.apres === 0 && o.bas.n >= 5);
  ecrire("/saints-de-glace/", {
    titre: "Saints de glace 2027 : faut-il attendre pour planter ?", h1: "Faut-il attendre les saints de glace pour planter ?", fil: [["Dernières gelées", "/dernieres-gelees/"]],
    desc: `Les saints de glace tombent les 11, 12 et 13 mai. En plaine, il gèle encore après dans ${nb(GEL.plaine.mai13)} % des années, d'après 30 ans de relevés. Le risque par région.`,
    corps: `    <p class="reponse">Les saints de glace sont les 11, 12 et 13 mai. <b>En plaine, il gèle encore après le 13 mai dans ${nb(GEL.plaine.mai13)} % des années en moyenne</b>, soit environ une année sur ${Math.round(100 / GEL.plaine.mai13)}. Attendre reste prudent dans l'Est (${nb(GEL.climat.cont.apres)} % des années) et surtout entre 500 et 1 000 m d'altitude (${nb(GEL.climat.mont.apres)} %). Sur le pourtour méditerranéen et dans le Sud-Ouest, on peut planter avant : le risque y est de ${nb(GEL.climat.med.apres)} % et ${nb(GEL.climat.so.apres)} %.</p>
    <h2>Le risque de gel après le 13 mai, par climat</h2>
${tableau(["Climat", "Années où il gèle après le 13 mai", "Dernière gelée, en moyenne", "Planter les tomates à partir du"], FROIDS.map((z) => { const g = GEL.climat[z]; return [lien(page.cli(z), maj(CLIMATS[z][2])), nb(g.apres) + " %", jour(g.m), debut(D.cal(D.CULTURE.tomate, z).pl[0][0])]; }), "Part des années avec une gelée après les saints de glace, 1996 à 2025")}
    <h2>Les départements où il faut vraiment attendre</h2>
    <p>En dessous de 500 m, c'est ici que le gel revient le plus souvent après le 13 mai (départements suivis par cinq stations au moins) :</p>
    <ol>${risque.slice(0, 10).map(([d, n, o]) => `<li>${n} (${d}) : ${nb(o.bas.apres)} % des années</li>`).join("")}</ol>
    <p>À l'inverse, aucune gelée relevée après cette date en trente ans dans les stations de plaine de ces départements : ${liste(nuls.map(([d, n]) => `${n} (${d})`))}. ${lien("/dernieres-gelees/", "Voir votre département")}.</p>
    <h2>D'où viennent les saints de glace ?</h2>
    <p>Saint Mamert, saint Pancrace et saint Servais étaient fêtés les 11, 12 et 13 mai. La tradition des jardiniers en a fait la fin des gelées. C'est un repère, pas une loi : avant, regardez surtout la météo des dix prochains jours ; après, gardez un voile sous la main dans les fonds de vallée.</p>
    <h2>Que planter après les saints de glace ?</h2>
    <p>Tout ce qui craint le gel : ${liste(LEG.filter((c) => D.ETE.has(c.id)).map((c) => legL(c.id)))}.</p>
    <h2>Comment nous avons calculé</h2>
    ${CALCUL}`,
    appel: "Voyez quand planter dans votre propre jardin",
  });
}

/* ---------- Distances, rendements, associations ---------- */
const distC = (c) => { const s = D.DOSES[c.id], cm = (x) => (x < 10 ? Math.round(x) : Math.round(x / 5) * 5); return c.place ? `${c.place[0] * 25} × ${c.place[1] * 25} cm` : s?.r ? `${cm(1e4 / (c.dens * s.r))} cm, rangs à ${s.r} cm` : `${cm(100 / Math.sqrt(c.dens))} cm en tous sens`; };
const SRC = `<p>Sources : ${lien("https://www.un-jardin-bio.com/wp-content/uploads/2014/09/distances-profondeurs-semis.pdf", "distances et profondeurs de semis")} et ${lien("https://www.un-jardin-bio.com/wp-content/uploads/filebase/doc-pdf-espace-privilege/maraichage/surfaces-cultures-30familles.pdf", "surfaces de cultures pour 30 familles")} (Les Formations du Jardinier Bio), ${lien("https://www.fermedesaintemarthe.com/blogs/techniques-de-culture-au-potager/le-rendement-des-legumes", "rendement des légumes")} (Ferme de Sainte Marthe). Quand elles ne sont pas d'accord, nous gardons la valeur prudente. Pour l'aneth, le fraisier, le basilic, le maïs et le persil, le rendement est un ordre de grandeur sans source précise.</p>`;
const T = D.CULTURE, dis = (id) => `${distC(T[id])}`;
ecrire("/espacement-des-legumes/", {
  titre: "Espacement des légumes : tableau des distances de plantation", h1: "Quelle distance entre les légumes ?", desc: "Distance entre les plants et nombre de plants au m² pour 35 légumes du potager : tomate, courgette, salade, carotte, poireau, pomme de terre…",
  corps: `    <p class="reponse">Les plus gourmands en place : la <b>courge (${dis("courge")} par plant)</b>, la <b>courgette et le melon (${dis("courgette")})</b>. Une <b>tomate</b> demande ${dis("tomate")}, soit environ ${nb(T.tomate.dens)} plants par m². Pour une <b>laitue</b>, comptez ${nb(T.laitue.dens)} plants par m² ; pour les <b>carottes</b>, environ ${nb(T.carotte.dens, 0)} une fois éclaircies.</p>
${tableau(["Légume", "Place d'un plant, ou écart sur le rang", "Plants par m²"], LEG.map((c) => [lien(page.leg(c.id), c.nom), distC(c), nb(c.dens, c.dens < 10 ? 1 : 0)]), "Distances de plantation de 35 légumes")}
    <p>Les distances sont arrondies à la grille de 25 cm de l'application. Un concombre, un melon ou une courge menés sur un treillis tiennent dans moins de place au sol.</p>
    <h2>D'où viennent ces chiffres</h2>
    ${SRC}`, appel: "Placez-les à l'échelle sur la photo de votre jardin",
});
{
  const R = [...LEG].sort((a, b) => b.rdt - a.rdt || a.nom.localeCompare(b.nom, "fr"));
  ecrire("/rendement-des-legumes/", {
    titre: "Rendement des légumes au m² : tableau pour 35 légumes", h1: "Combien de kilos par m² au potager ?", desc: "Rendement moyen au m² de 35 légumes pour un potager amateur : tomate, courgette, pomme de terre, carotte, haricot… et combien de kilos par plant.",
    corps: `    <p class="reponse">Dans un potager amateur en plein air, on récolte en moyenne <b>${nb(T.courgette.rdt)} kg de courgettes, ${nb(T.tomate.rdt)} kg de tomates, ${nb(T.carotte.rdt)} kg de carottes ou ${nb(T.pdt.rdt)} kg de pommes de terre par m²</b>. Les haricots verts donnent environ ${nb(T.haricot.rdt)} kg, les petits pois ${nb(T.pois.rdt)} kg. Ce sont des moyennes prudentes : un professionnel fait plus, une année sèche moins.</p>
${tableau(["Légume", "Kilos par m²", "Plants par m²", "Kilos par plant"], R.map((c) => [lien(page.leg(c.id), c.nom), nb(c.rdt), nb(c.dens, c.dens < 10 ? 1 : 0), c.place ? nb(c.rdt / c.dens) : "–"]), "Rendement moyen de 35 légumes, du plus généreux au moins généreux")}
    <h2>Ce qui change le résultat</h2>
    <ul><li><b>Le climat :</b> nous comptons environ ${Math.round((Z.med.f - 1) * 100)} % de plus en climat méditerranéen pour les légumes d'été, et ${Math.round((1 - Z.oce.f) * 100)} % de moins en Bretagne, en Normandie et dans le Nord. C'est une estimation.</li><li><b>L'eau et la terre :</b> un sol nourri et un arrosage régulier comptent plus que la variété.</li><li><b>La durée :</b> une courgette donne pendant trois mois, une laitue une seule fois. On peut souvent remettre une culture derrière la première.</li></ul>
    <h2>D'où viennent ces chiffres</h2>
    ${SRC}`, appel: "Estimez les kilos de votre propre potager",
  });
}
ecrire("/associations-de-legumes/", {
  titre: "Association de légumes : tableau des bons et mauvais voisins", h1: "Quels légumes associer au potager ?", desc: "Tableau des bons et mauvais voisins pour 35 légumes : avec quoi planter la tomate, la carotte, le poireau, la courgette… et ce qui est vraiment prouvé.",
  corps: `    <p class="reponse">Les associations les plus conseillées : <b>carotte et poireau en rangs alternés, basilic entre les tomates, laitue près des choux, haricot avec maïs et courge</b>. À éviter selon l'usage : tomate près de la pomme de terre (elles partagent le mildiou), et haricots ou pois près de l'ail et de l'oignon.</p>
${tableau(["Légume", "Bons voisins", "À éloigner"], LEG.map((c) => [lien(page.leg(c.id), c.nom), c.amis.map(legL).join(", ") || "–", c.ennemis.map(legL).join(", ") || "–"]), "Bons et mauvais voisins de 35 légumes")}
    <h2>Est-ce prouvé ?</h2>
    <p>Pas pour tout. Ce tableau rassemble l'usage des jardiniers ; peu de ces associations ont été mesurées par des essais, et les listes se contredisent souvent. Nous nous en servons comme d'un petit coup de pouce. Trois choses comptent davantage : ${lien("/espacement-des-legumes/", "la bonne distance")}, assez de soleil, et ne pas remettre la même famille au même endroit deux années de suite.</p>
    <p>Pour aller plus loin : ${lien("https://goodfood.brussels/sites/default/files/inline-files/Fiche_1B_Bon_voisinage_Associations.pdf", "fiche « Bon voisinage » (Good Food Brussels)")} et ${lien("https://www.parc-naturel-chevreuse.fr/sites/default/files/media/fiche_-_les_associations_de_plantes_idf.pdf", "fiche du Parc naturel de Chevreuse")}.</p>`, appel: "L'application vous prévient quand deux voisins s'entendent mal",
});

/* ---------- L'application, en faits ---------- */
ecrire("/application-planifier-potager/", {
  titre: "Application pour planifier son potager : ce que fait Mister Potager", h1: "Une application pour planifier son potager", type: "Article",
  desc: "Application française pour dessiner son potager à l'échelle, sur la photo aérienne de son jardin. Ce que fait Mister Potager, ce qu'il ne fait pas, prix et appareils.",
  corps: `    <p class="reponse"><b>Mister Potager est une application française, gratuite pour le moment, qui sert à planifier un potager avant de planter.</b> On écrit son adresse, on touche son terrain sur la photo aérienne, puis on place ses légumes à leur vraie taille. L'application donne les dates de semis et de récolte selon le département et l'altitude, estime les kilos récoltés, et montre le jardin en 3D mois par mois. Elle marche dans le navigateur, sur téléphone, tablette et ordinateur, sans installation.</p>
${tableau(["Question", "Réponse"], [["Prix", "Gratuit pour le moment, sans carte bancaire"], ["Appareils", "iPhone, Android, tablette, ordinateur : dans le navigateur, ou posée sur l'écran d'accueil"], ["Sans réseau", "Oui, après une première visite"], ["Langue et pays", "En français, pour la France métropolitaine"], ["Climats", "9 climats, choisis d'après le département et l'altitude"], ["Légumes", `${LEG.length} légumes, aromates et fraisiers, avec leurs variétés courantes, plus des arbres fruitiers et des petits fruits`], ["Plan", "À l'échelle : terrain, maison, planches, bacs, serre, allées, arbres, poulailler"], ["Point de départ", "Photo aérienne de l'IGN et contour du cadastre, photo personnelle, ou plan vide"], ["Compte", "Oui, avec un e-mail, pour garder son potager en ligne"], ["Éditeur", "Julien Duplouy, entrepreneur individuel, France"]], "Mister Potager en bref")}
    <h2>Ce qu'elle fait bien</h2>
    <ul><li>Partir de votre vrai jardin : la maison, les arbres et les haies sont reconnus sur la photo aérienne, et vous corrigez avant de garder.</li><li>Donner des dates pour chez vous, calées sur ${lien("/dernieres-gelees/", "trente ans de gelées relevées par Météo-France")}, et pas une moyenne pour toute la France.</li><li>Dire quoi faire cette semaine, et prévenir quand deux voisins s'entendent mal, quand le soleil manque ou quand il va geler.</li><li>Proposer un plan complet à qui débute, selon le nombre de personnes à table et les goûts.</li></ul>
    <h2>Ce qu'elle ne fait pas</h2>
    <ul><li>Elle ne reconnaît pas les maladies sur une photo.</li><li>Elle ne connaît pas votre sol : les kilos annoncés sont des moyennes, pas une promesse.</li><li>Elle ne couvre pas encore l'outre-mer, la Belgique ni la Suisse.</li></ul>
    <h2>Pour qui ?</h2>
    <p>Pour qui débute et veut savoir ce qui tient dans son jardin, et pour qui jardine déjà et veut préparer son année, sur un balcon avec un seul bac comme sur un grand terrain. Si vous cherchez seulement les dates, nos ${lien("/calendrier-des-semis/", "calendriers par région")} sont en accès libre, sans compte.</p>`,
  plus: [{ "@id": URL0 + "/#application", "@type": "WebApplication", name: "Mister Potager", url: URL0 + "/", applicationCategory: "LifestyleApplication", operatingSystem: "Tout système avec un navigateur récent", inLanguage: "fr", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } }],
  appel: "Essayez avec votre jardin",
});
ecrire("/guide/", {
  titre: "Conseils pour le potager : dates, distances, rendements", h1: "Les conseils de Mister Potager", type: "CollectionPage", desc: "Calendriers de semis par région, dernières gelées par département, distances, rendements et associations pour 35 légumes, avec les sources.",
  corps: `    <p class="reponse">Les mêmes chiffres que dans l'application, en accès libre : quand semer, quand planter, quelle place prévoir, combien récolter. Chaque page dit d'où viennent ses chiffres, et ce qui n'est pas prouvé.</p>
    <h2>Quand ?</h2>
    <ul class="cartes"><li>${lien("/calendrier-des-semis/", "Calendrier des semis par région")}<span>Neuf climats, mois par mois.</span></li><li>${lien("/dernieres-gelees/", "Dernières gelées par département")}<span>Trente ans de relevés de Météo-France.</span></li><li>${lien("/saints-de-glace/", "Faut-il attendre les saints de glace ?")}<span>Le vrai risque, région par région.</span></li><li>${lien("/quand-planter/", "Quand planter chaque légume")}<span>${LEG.length} légumes.</span></li></ul>
    <h2>Combien, et à quelle distance ?</h2>
    <ul class="cartes"><li>${lien("/espacement-des-legumes/", "Distances entre les légumes")}<span>Et nombre de plants au m².</span></li><li>${lien("/rendement-des-legumes/", "Rendement au m²")}<span>Les kilos à attendre, sans exagérer.</span></li><li>${lien("/associations-de-legumes/", "Bons et mauvais voisins")}<span>Et ce qui est vraiment prouvé.</span></li></ul>
    <h2>L'application</h2>
    <ul class="cartes"><li>${lien("/application-planifier-potager/", "Ce que fait Mister Potager")}<span>Et ce qu'elle ne fait pas.</span></li></ul>
    <h2>Légume par légume</h2>
    <p class="mois">${[...LEG].sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map((c) => lien(page.leg(c.id), c.nom)).join(" ")}</p>`,
});

/* ---------- Plan du site et résumé pour les IA ---------- */
writeFileSync(join(site, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...faites].map((p) => `<url><loc>${URL0}${p}</loc><lastmod>${MAJ}</lastmod></url>`).join("\n")}\n</urlset>\n`);
const md = (t, L) => `## ${t}\n\n${L.map(([n, h, d]) => `- [${n}](${URL0}${h}): ${d}`).join("\n")}\n`;
writeFileSync(join(site, "llms.txt"), `# Mister Potager\n\n> Application web française, gratuite pour le moment, pour planifier son potager : on part de la photo aérienne de son jardin, on place ses légumes à l'échelle, et on obtient les dates de semis et de récolte selon le département et l'altitude, les kilos estimés et une vue 3D mois par mois. Le site publie aussi en accès libre les dates, distances et rendements utilisés, avec leurs sources.\n\n${md("L'essentiel", [["Ce que fait l'application", "/application-planifier-potager/", "prix, appareils, limites"], ["Dernières gelées par département", "/dernieres-gelees/", `calcul original sur ${nb(GEL.postes, 0)} stations de Météo-France, 1996-2025`], ["Saints de glace", "/saints-de-glace/", "risque de gel après le 13 mai, par région"], ["Calendrier des semis", "/calendrier-des-semis/", "climat de chaque département"], ["Quand planter", "/quand-planter/", `dates de ${LEG.length} légumes`], ["Distances", "/espacement-des-legumes/", "place d'un plant et plants au m²"], ["Rendements", "/rendement-des-legumes/", "kilos au m²"], ["Associations", "/associations-de-legumes/", "bons et mauvais voisins"]])}\n${md("Calendriers par climat", FROIDS.map((z) => [maj(CLIMATS[z][2]), page.cli(z), `dernière gelée en moyenne le ${jour(GEL.climat[z].m)}`]))}\n${md("Légumes", LEG.map((c) => [c.nom, page.leg(c.id), "dates par climat, distance, rendement, voisins"]))}`);
console.log(faites.length, "pages");
