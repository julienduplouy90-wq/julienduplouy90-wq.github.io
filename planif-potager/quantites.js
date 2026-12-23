"use strict";
/* Combien semer, combien planter. Le nombre de plants vient du plan ; ici, on en tire les graines, les poquets et les distances.
   DOSES (semis en place) : k = graines pour un plant gardé, r = cm entre les rangs, poquet = graines par trou, g = graines dans un gramme.
   La distance entre deux plants gardés se déduit de la densité (`dens`) et du rang. Sources : docs/SOURCES.md. */
const DOSES = {
  haricot: { k: 1.2, r: 70, g: 7.5 }, pois: { k: 1.2, r: 50, g: 4 }, feve: { k: 1.2, r: 45, g: 0.75 }, radis: { k: 1.2, r: 20, g: 120 }, navet: { k: 2, r: 20, g: 575 }, roquette: { k: 2, r: 20, g: 550 },
  carotte: { k: 4, r: 25, g: 950 }, panais: { k: 4, r: 30, g: 220 }, persil: { k: 15, r: 20, g: 600 }, aneth: { k: 4, r: 30 }, mache: { k: 5, r: 17, g: 1000 }, epinard: { k: 4, r: 27, g: 90 }, betterave: { k: 2, r: 30, g: 50 },
  laitue: { poquet: 3, r: 35, g: 800 }, chicoree: { poquet: 3, r: 40, g: 600 }, blette: { poquet: 3, r: 45, g: 75 }, mais: { poquet: 3, r: 50, g: 4.5 }, courgette: { poquet: 3, g: 10 }, concombre: { poquet: 3, g: 35 }, courge: { poquet: 3, g: 6 }, capucine: { poquet: 3 },
};
const EN_TERRE = { pdt: ["tubercule", "tubercules"], ail: ["gousse", "gousses"], echalote: ["bulbe", "bulbes"], oignon: ["petit bulbe", "petits bulbes"] };
const GRAINES_GODET = 2;
const arrondi = (n) => (n <= 20 ? Math.ceil(n) : n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100), nbF = (n) => n.toLocaleString("fr-FR"), nommer = (n, un, des) => `${nbF(n)} ${n > 1 ? des : un}`;
const grainesDe = (c, n) => { const s = DOSES[c.idb]; return s ? (s.poquet ? arrondi(n) * s.poquet : arrondi(n * s.k)) : 0; };
const EN_CAISSETTE = new Set(["poireau"]); // semé serré, puis repiqué : pas un godet par plant
const poidsDe = (G, s) => { const g = G / s.g; return g < 1 ? "moins de 1 g" : `environ ${nbF(g > 20 ? Math.round(g / 5) * 5 : Math.round(g))} g`; };
// En deux mots, sur une étiquette : « 6 plants », « 170 graines », « 6 godets ».
function combien(c, k, n) {
  if (!n) return ""; const p = arrondi(n);
  if (k === "pla") return nommer(p, ...(EN_TERRE[c.idb] || ["plant", "plants"]));
  if (k === "sa") return EN_CAISSETTE.has(c.idb) ? nommer(p * GRAINES_GODET, "graine", "graines") : nommer(p, "godet", "godets");
  return k === "sd" && DOSES[c.idb] ? nommer(grainesDe(c, n), "graine", "graines") : "";
}
// En toutes lettres, avec les distances.
function commentFaire(c, k, n) {
  if (!n) return ""; const p = arrondi(n), s = DOSES[c.idb], cm = (x) => (x < 10 ? Math.round(x) : Math.round(x / 5) * 5);
  const loin = c.place ? c.place[0] === c.place[1] ? `${c.place[0] * 25} cm de chaque côté` : `${c.place[0] * 25} cm d'un côté, ${c.place[1] * 25} cm de l'autre` : "", ecart = s && s.r && !c.place ? cm(1e4 / (c.dens * s.r)) : 0, rang = s?.r ? `, rangs espacés de ${s.r} cm` : "";
  if (k === "pla") return `${combien(c, k, n)}${loin ? `. Place d'un plant : ${loin}` : ecart ? `, un tous les ${ecart} cm${rang}` : `, un tous les ${cm(100 / Math.sqrt(c.dens))} cm en tous sens`}.`;
  if (k === "sa") return EN_CAISSETTE.has(c.idb) ? `${nbF(p * GRAINES_GODET)} graines dans une caissette, pour ${nbF(p)} plants à repiquer.` : p === 1 ? `1 godet avec ${GRAINES_GODET} graines. Gardez la plus belle pousse.` : `${nbF(p)} godets, ${GRAINES_GODET} graines dans chacun (${nbF(p * GRAINES_GODET)} graines). Gardez la plus belle pousse.`;
  if (k !== "sd" || !s) return ""; const G = grainesDe(c, n), poids = s.g ? ", " + poidsDe(G, s) : "";
  if (s.poquet) return `${nommer(p, "trou", "trous")} de ${s.poquet} graines${p > 1 ? ` (${nbF(G)} graines${poids})` : ""}${ecart ? `, un trou tous les ${ecart} cm${rang}` : ""}. Gardez la plus belle pousse de chaque trou.`;
  return `environ ${nbF(G)} graines${poids}${rang}. ${s.k < 1.5 ? `Une graine tous les ${ecart} cm environ` : `Semez clair, puis gardez un plant tous les ${ecart} cm`}.`;
}
// Pour les courses : « 6 plants, ou 12 graines ».
function aPrevoir(c, n) {
  const p = arrondi(n), s = DOSES[c.idb], L = []; if (c.pl) L.push(combien(c, "pla", n)); const G = c.sd && s ? grainesDe(c, n) : c.sa ? p * GRAINES_GODET : 0;
  if (G) L.push(nommer(G, "graine", "graines") + (c.sd && s?.g && !s.poquet ? ` (${poidsDe(G, s)})` : "")); return L.join(", ou ");
}
