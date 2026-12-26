"use strict";
/* « Et après ? » : ce qui prend la place d'un légume une fois récolté, la même année.
   Gardé avec la planche : p.apres = { "ligne,colonne": culture }, même forme que p.cases.
   Pour les calculs, un légume qui en suit un autre devient une culture à part, « poireau@2pois » (rang 2, après les pois),
   avec ses propres dates. Celui d'avant devient « radis@1haricot » (rang 1) seulement si sa saison est raccourcie.
   Ces identifiants ne sont jamais enregistrés. Repères : docs/SOURCES.md. */
// Mois entre la première récolte et la place libre, pour un seul semis récolté sans traîner (1 par défaut).
const PLACE_LIBRE = { radis: 0.7, ail: 0.7, echalote: 0.7, courge: 0.7, haricot: 1.5, carotte: 1.5, betterave: 1.5, epinard: 1.5, brocoli: 1.5, aneth: 1.5 };
// Ceux qui donnent longtemps : on les garde jusqu'à la fin, ou on les arrache au plus un mois avant.
const AU_LONG = new Set(["tomate", "aubergine", "poivron", "courgette", "concombre", "melon", "basilic", "persil", "blette", "poireau", "panais"]);
// Ils profitent de l'azote laissé par les pois, les fèves et les haricots.
const AIMENT_AZOTE = new Set(["poireau", "chou", "brocoli", "chou-fleur", "epinard", "blette", "celeri", "courgette", "courge", "concombre", "laitue", "mais"]);

function creerApres({ $, esc, ico, etat, plein, recolle, periode, debutTxt, posAn, anPlan, avantDebut, casesValides, tousPlants, plants, casesDe, nbPlants, ennemis, auFil, rendement, part, kgEst, nomBas, nomC, CASE_M2, memo, rendre, info, ouvrirDlg, auj }) {
  const maj = (t) => t[0].toUpperCase() + t.slice(1), base = (id) => CULTURE[id]?.idb, long = (l) => l.reduce((a, [x, y]) => a + y - x, 0);
  const annuel = (l) => l.flatMap(([a, b]) => (a >= 12 ? [[a - 12, b - 12]] : b > 12 ? [[a, 12], [0, b - 12]] : [[a, b]])).filter(([a, b]) => b - a > 0.05).sort((x, y) => x[0] - y[0]);

  /* ---------- Les dates ---------- */
  // Quand la place d'un légume se libère, au plus tôt : { libre, a, b (sa récolte), C } ; null s'il reste en place.
  function fin(idb, serre) {
    const c = CULTURE[idb], C = plein(c, serre), mises = [...C.pla, ...C.sd]; if (idb === "fraisier") return null;
    const r = recolle(C.rec, true).find(([a]) => mises.some(([p]) => a >= p + 0.7)); if (!r) return null; // la première récolte de l'année, pas celle d'un semis de l'automne d'avant
    const [a, b] = r; return { a, b, C, libre: AU_LONG.has(idb) ? Math.max(a + 1, b - 1) : Math.min(b, a + (PLACE_LIBRE[idb] || 1)) };
  }
  const garde = new Map();
  // B après A : { libre, debut, lim, A et B : leurs dates, coupe : la saison de A est raccourcie } ; null si ça ne tient pas dans l'année.
  function suivre(A, B, serre) {
    const cle = [A, B, !!serre, etat().climat].join("|"); if (!garde.has(cle)) { if (garde.size > 6000) garde.clear(); garde.set(cle, calculer(A, B, serre)); } return garde.get(cle);
  }
  function calculer(A, B, serre) {
    const f = fin(A, serre), b = CULTURE[B]; if (!f || A === B || B === "fraisier" || !b.rdt) return null;
    const C = plein(b, serre), R = recolle(C.rec, true).flatMap(([x, y]) => [[x, y], [x + 12, y + 12]]), rec = []; let debut = 99, lim = 0;
    const poser = (segs) => recolle(segs, true).flatMap(([p, q]) => {
      const prets = R.map(([x]) => x).filter((x) => x >= p + 0.7); if (!prets.length) return [];
      const delai = Math.min(...prets) - p, d = Math.max(p, f.libre), r = d + delai, s = R.find(([x, y]) => r >= x - 0.01 && r < y - 0.4); if (!s || r > 12.5) return [];
      const z = Math.min(q, s[1] - 0.4 - delai); if (z - d < 0.4 || d >= 11.5) return [];
      debut = Math.min(debut, d); lim = Math.max(lim, z); rec.push([r, s[1]]); return [[d, z]];
    });
    const sd = poser(C.sd), pla = poser(C.pla); if (!sd.length && !pla.length) return null;
    const sa = pla.length ? C.sa.map(([x, y]) => [Math.max(x, pla[0][0] - 5), Math.min(y, pla.at(-1)[1] - 0.7)]).filter(([x, y]) => y - x > 0.2 && pla[0][0] - y <= 3.1) : [];
    // A : sa récolte s'arrête quand il faut laisser la place, et on ne le sème plus trop tard.
    const court = (segs) => segs.flatMap(([p, q]) => {
      if (p >= f.a - 0.7) { const suite = recolle(f.C.rec, true).flatMap(([x]) => [x, x + 12]).filter((x) => x >= p + 0.7); return Math.min(...suite) === f.a + 12 ? [[p, q]] : []; } // semé à l'automne pour l'an prochain (ail, fèves) : on n'y touche pas
      const z = Math.min(q, Math.max(p + 0.4, lim - (f.a - p) - Math.min(1, PLACE_LIBRE[A] || 1))); return z - p > 0.2 ? [[p, z]] : [];
    });
    const a = { sd: court(f.C.sd), pla: court(f.C.pla), rec: annuel([[f.a, Math.min(f.b, Math.max(lim, f.libre))]]) }, der = Math.max(0, ...a.pla.map(([, q]) => q));
    a.sa = f.C.sa.map(([x, y]) => [x, Math.min(y, der)]).filter(([x, y]) => y - x > 0.2);
    const net = (o) => JSON.stringify(["sa", "sd", "pla", "rec"].map((k) => o[k].map((s) => s.map((x) => Math.round(x * 100)))));
    return { libre: f.libre, debut, lim, B: { sa, sd: annuel(sd), pla: annuel(pla), rec: annuel(recolle(rec)) }, A: a, coupe: net(a) !== net(f.C) };
  }
  // Les dates d'une culture à part, comme calPlein.
  function calendrier(c, serre) {
    const e = c.rang === 2 ? suivre(c.lien, c.idb, serre) : suivre(c.idb, c.lien, serre), x = e ? (c.rang === 2 ? e.B : e.A) : c.rang === 2 ? { sa: [], sd: [], pla: [], rec: [] } : plein(CULTURE[c.idb], serre);
    return { ...x, sem: recolle([...x.sa, ...x.sd]) };
  }
  // Un seul semis donne sa récolte entière ; ceux qui donnent longtemps, au prorata des semaines de cueillette.
  function reste(c, serre) { if (!AU_LONG.has(c.idb) || !auFil.has(c.idb)) return 1; const t = long(plein(CULTURE[c.idb], serre).rec); return t ? Math.min(1, long(calendrier(c, serre).rec) / t) : 1; }

  /* ---------- Les cases ---------- */
  function part2(id, rang, lien) { const k = `${id}@${rang}${lien}`; return (CULTURE[k] ||= { ...CULTURE[id], id: k, rang, lien }).id; }
  // { un : les cases du plan, deux : ce qui vient après } avec les cultures à part
  function annee(p) {
    const un = {}, deux = {};
    for (const [k, id] of casesValides(p)) { const s = p.apres?.[k], e = s && CULTURE[s] && suivre(base(id), base(s), p.serre); un[k] = e?.coupe ? part2(id, 1, base(s)) : id; if (e) deux[k] = part2(s, 2, base(id)); }
    return { un, deux };
  }
  const casesAn = (p) => { if (!p.apres) return casesValides(p); const { un, deux } = annee(p); return [...Object.entries(un), ...Object.entries(deux)]; };
  function plantsAn(p) {
    if (!p.apres) return tousPlants(p); const { un, deux } = annee(p);
    return [...tousPlants(p).map((t) => (t.sous ? t : { ...t, id: un[t.r + "," + t.c] || t.id })), ...plants({ ...p, cases: deux }).map((t) => ({ ...t, suite: true }))];
  }
  // À chaque rendu : plus de légume à cet endroit, plus de suite.
  function ranger(p) { if (!p.apres) return; for (const k of Object.keys(p.apres)) if (!CULTURE[p.cases[k]] || !CULTURE[p.apres[k]] || base(p.cases[k]) === base(p.apres[k])) delete p.apres[k]; if (!Object.keys(p.apres).length) delete p.apres; }
  // Des cases changent de légume : leur suite n'a plus de sens.
  function changer(p, cases) { if (p.apres) for (const k of Object.keys(p.apres)) if (base(p.cases[k]) !== base(cases[k])) delete p.apres[k]; }

  /* ---------- Les propositions ---------- */
  const casesDuLegume = (p, A) => casesValides(p).filter(([, id]) => base(id) === A).map(([k]) => k);
  const cetteAnnee = () => anPlan() === auj().getFullYear();
  const passe = (e) => cetteAnnee() && e.lim <= posAn() + 0.15;
  // Là où des plants entiers tiennent
  function placer(p, ks, B) { const L = plants({ ...p, cases: Object.fromEntries(ks.map((k) => [k, B])) }).filter((t) => !t.etroit); return { cases: L.flatMap(casesDe), n: L.reduce((a, t) => a + nbPlants(CULTURE[B], t.w * t.h), 0) }; }
  function voisins(p, ks) { const la = new Set(ks), v = new Set(); for (const k of ks) { const [r, c] = k.split(",").map(Number); for (const q of [r + "," + (c + 1), r + "," + (c - 1), r + 1 + "," + c, r - 1 + "," + c]) if (!la.has(q) && CULTURE[p.cases[q]]) v.add(base(p.cases[q])); } return [...v]; }
  function idees(p, A) {
    const ks = casesDuLegume(p, A), V = voisins(p, ks), a = CULTURE[A], L = []; let petites = 0;
    for (const c of CULTURES) {
      const e = suivre(A, c.id, p.serre); if (!e || passe(e)) continue; const pl = placer(p, ks, c.id); if (!pl.n) { petites++; continue; }
      const m2 = pl.cases.length * CASE_M2, d2 = CULTURE[part2(c.id, 2, A)], d1 = CULTURE[part2(A, 1, c.id)], perte = e.coupe ? m2 * rendement(a, p.serre) * (1 - reste(d1, p.serre)) : 0;
      const kg = m2 * rendement(c, p.serre) * part(d2, p.serre) - perte, gene = V.filter((v) => ennemis(v, c.id)), famille = c.fam === a.fam && c.fam !== "aut", vide = e.debut - e.libre, soleil = manqueSoleil(p.expo, c.id); if (kg <= 0) continue;
      const azote = a.fam === "fab" && AIMENT_AZOTE.has(c.id);
      L.push({ c, e, n: pl.n, cases: pl.cases, kg, azote, non: famille ? `même famille que ${nomBas(a)}` : gene.length ? `n'aime pas son voisin : ${gene.map((v) => nomBas(CULTURE[v])).join(", ")}` : soleil ? "pas assez de soleil ici" : "", note: Math.min(4, kg / m2) * 0.5 - vide + (azote ? 1.5 : 0) - (e.lim - e.debut < 0.7 ? 0.4 : 0) - (1 - pl.cases.length / ks.length) });
    }
    return { L: L.sort((x, y) => y.note - x.note), petites };
  }
  // Un légume par ligne : [{ A, f, suite : { B: … } }]
  const legumes = (p) => [...new Set(casesValides(p).map(([, id]) => base(id)))].map((A) => ({ A, f: fin(A, p.serre), suite: [...new Set(casesDuLegume(p, A).map((k) => p.apres?.[k]).filter(Boolean))] }));
  const gestes = ({ B: { sd, pla } }) => (sd.length && JSON.stringify(sd) === JSON.stringify(pla) ? `à semer ou planter : ${periode(sd)}` : [sd.length && `à semer : ${periode(sd)}`, pla.length && `à planter : ${periode(pla)}`].filter(Boolean).join(", ou "));
  const recolte = (e) => `récolte : ${periode(e.B.rec)}`;

  /* ---------- L'écran ---------- */
  let ici = null, choixA = "";
  const planche = () => etat().planches.find((p) => p.id === ici);
  function dessiner() {
    const p = planche(); if (!p) return $("#apresDlg").close(); $("#apresRetour").hidden = !choixA; $("#apresDlg .dlg").scrollTop = 0;
    if (!choixA) {
      $("#apresTitre").textContent = `Et après ? ${p.nom}`;
      $("#apresCorps").innerHTML = `<p class="note">Quand un légume est récolté, un autre peut prendre sa place la même année.</p><ul class="apres-l">${legumes(p).map(({ A, f, suite }) => {
        const c = CULTURE[A], l = suite.map((B) => [B, suivre(A, base(B), p.serre)]), possible = f && (suite.length || idees(p, A).L.length);
        return `<li><i>${ico(c)}</i><div><b>${nomC(c)}</b><small>${!f || f.libre > 11.4 ? "Reste en place jusqu'à l'hiver" : `Place libre dès ${debutTxt(f.libre)}`}</small>${possible ? "" : `<small>${f && f.libre <= 11.4 ? "Trop tard ou trop petit pour un autre légume cette année. Couvrez la terre de paille ou de feuilles." : ""}</small>`}</div>${possible ? `<button type="button" class="btn${suite.length ? "" : " plein"}" data-apres="${A}" aria-label="${suite.length ? "Changer la suite" : "Choisir la suite"} : ${nomC(c)}">${suite.length ? "Changer" : "Choisir"}</button>` : ""}${l.map(([B, e]) => `<span class="puis"><i>${ico(CULTURE[B])}</i><span><b>puis ${nomBas(CULTURE[B])}</b><small>${e ? `${maj(gestes(e))}<br>${maj(recolte(e))}` : "Plus possible avec votre climat : changez-le"}</small></span></span>`).join("")}</li>`; }).join("")}</ul>`;
      return;
    }
    const c = CULTURE[choixA], { L, petites } = idees(p, choixA), f = fin(choixA, p.serre), a = legumes(p).find((x) => x.A === choixA)?.suite[0] || "", bons = L.filter((x) => !x.non), un = (x) => `<button type="button" data-suite="${x.c.id}" aria-pressed="${x.c.id === a}"><i>${ico(x.c)}</i><b>${nomC(x.c)}</b><em>+ ${kgEst(x.kg)}</em><span>${maj(gestes(x.e))}<br>${maj(recolte(x.e))}${x.azote ? "<br>Bon choix : les pois, fèves et haricots laissent une terre riche" : ""}${x.non ? `<br><strong>${maj(x.non)}</strong>` : ""}</span></button>`;
    $("#apresTitre").textContent = `Après ${nomBas(c)}`.replace(/&#?\w+;/g, "'");
    $("#apresCorps").innerHTML = `<p class="note">La place se libère dès ${debutTxt(f.libre)}${AU_LONG.has(choixA) ? ", en arrachant les pieds un peu avant la fin" : ", si vous semez ou plantez tôt"}.</p><div class="apres-c">${a ? '<button type="button" class="sans" data-suite=""><b>Ne rien mettre après</b></button>' : ""}${bons.length ? `<h3>Les mieux adaptés</h3>${bons.slice(0, 5).map(un).join("")}` : ""}${bons.length > 5 ? `<h3>Possibles aussi</h3>${bons.slice(5).map(un).join("")}` : ""}${L.length > bons.length ? `<h3>Plutôt à éviter</h3>${L.filter((x) => x.non).map(un).join("")}` : ""}</div>${petites ? `<p class="note">D'autres légumes demandent plus de place que celle de ${nomBas(c)}.</p>` : ""}`;
  }
  $("#apresCorps").addEventListener("click", (e) => {
    const l = e.target.closest("[data-apres]"), s = e.target.closest("[data-suite]"), p = planche(); if (!p) return;
    if (l) { choixA = l.dataset.apres; return dessiner(); }
    if (!s) return; const A = choixA, B = s.dataset.suite, x = B && idees(p, A).L.find((y) => y.c.id === B); if (B && !x) return;
    memo(); p.apres = { ...p.apres }; for (const k of casesDuLegume(p, A)) delete p.apres[k]; if (B) for (const k of x.cases) p.apres[k] = B;
    choixA = ""; rendre(); dessiner(); info(B ? `Après ${nomBas(CULTURE[A])} : ${nomBas(CULTURE[B])} ✔` : "Rien de prévu après");
  });
  $("#apresDlg form").addEventListener("submit", (e) => e.preventDefault());
  $("#apresRetour").onclick = () => { choixA = ""; dessiner(); }; $("#apresFermer").onclick = () => $("#apresDlg").close();
  function ouvrir(p, A = "") { if (!p) return; if (!casesValides(p).length) return info("Placez d'abord un légume dans cette planche."); ici = p.id; choixA = A; dessiner(); ouvrirDlg("#apresDlg"); $("#apresDlg .dlg").scrollTop = 0; }

  // Sous la planche : « Puis : poireau après petit pois »
  const resume = (p) => { const L = p.apres ? legumes(p).flatMap(({ A, suite }) => suite.filter((B) => suivre(A, base(B), p.serre)).map((B) => `${nomBas(CULTURE[B])} après ${nomBas(CULTURE[A])}`)) : []; return L.length ? `Puis ${L.join(", ")}` : ""; };
  // « Au jardin » : les places qui se libèrent en ce moment et où rien n'est prévu
  function bientot() {
    if (!cetteAnnee() || avantDebut()) return []; const x = posAn();
    return etat().planches.flatMap((p) => legumes(p).filter(({ A, f, suite }) => f && !suite.length && x >= f.libre - 0.75 && x <= f.libre + 1.5 && idees(p, A).L.some((y) => !y.non)).map(({ A, f }) => ({ p, A, quand: x >= f.libre ? "dès que tout est récolté" : `vers ${debutTxt(f.libre)}` })));
  }
  const etiquette = (c) => (c.lien ? `${c.rang === 2 ? "après" : "puis"} ${nomBas(CULTURE[c.lien])}` : "");
  return { legumes, calendrier, reste, casesAn, plantsAn, ranger, changer, ouvrir, resume, bientot, etiquette, suivre, fin, idees, de: (id) => { const c = CULTURE[id]; return c.lien ? CULTURE[part2(racine(id), c.rang, c.lien)] : CULTURE[racine(id)]; } };
}
