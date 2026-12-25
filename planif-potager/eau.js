"use strict";
/* L'eau du jardin : combien il en faut par semaine en été, et quel stock prévoir pour tenir sans pluie.
   Repères et choix : docs/SOURCES.md. Un récupérateur du plan : { type: "eau", aspect: "ronde" | "carree", litres }. */
// Litres par m² et par jour, du plus frais au plus chaud, selon la soif du légume.
const SOIF = { peu: [1, 2], moyen: [2, 4], fort: [4, 6] };
const SOIF_DE = { ail: "peu", echalote: "peu", feve: "peu", oignon: "peu", panais: "peu", pois: "peu", mache: "peu", capucine: "peu", blette: "fort", concombre: "fort", "chou-fleur": "fort", chou: "fort", brocoli: "fort", epinard: "fort", radis: "fort", roquette: "fort" }; // les autres : moyen
const JEUNE_ARBRE = 50, JEUNE_ARBUSTE = 15, L_POULE = 0.25, L_TOIT = 8; // L par semaine, par semaine, par jour ; L par m² de toit pour 10 mm de pluie
const litresCuve = (v) => { const n = Math.round(parseFloat(String(v ?? "").replace(",", "."))); return n > 0 ? Math.min(100000, n) : 0; };
const nettoyerEau = (e) => { const n = (v, a, b, d) => (Number.isFinite(+v) && v !== null ? Math.max(a, Math.min(b, Math.round(+v))) : d); return e && typeof e === "object" ? { sem: n(e.sem, 1, 6, 3), arbres: n(e.arbres, 0, 200, 0), arbustes: n(e.arbustes, 0, 200, 0) } : null; };

function creerEau({ $, etat, culture, casesValides, enTerre, chaud, memo, rendre, ouvrirDlg, versPlan, MOIS_LONG }) {
  const f = (n) => Math.round(n).toLocaleString("fr-FR"), rond = (n) => (n <= 0 ? 0 : n < 100 ? Math.ceil(n / 5) * 5 : Math.ceil(n / 50) * 50);
  let R = { sem: 3, arbres: 0, arbustes: 0 };
  const objets = (t) => (etat().objets || []).filter((o) => o.type === t), m2 = (o) => (o.l * o.w) / 1e4;
  // Besoin des planches, en litres par jour, au mois m (0 = janvier)
  function planches(m) {
    let L = 0, s = 0;
    for (const p of etat().planches) for (const [, id] of casesValides(p)) if (enTerre(id, p.serre, m)) { const [a, b] = SOIF[SOIF_DE[culture(id).idb] || "moyen"]; L += (p.serre || chaud() ? b : (a + b) / 2) / 16; s += 1 / 16; }
    return { L, s };
  }
  function calcul() {
    const mois = [6, 7, 5, 8, 4].map((m) => ({ m, ...planches(m) })).reduce((a, b) => (b.L > a.L * 1.05 ? b : a));
    const petits = [...objets("petitfruit"), ...objets("vigne")].reduce((a, o) => a + m2(o), 0), poules = objets("poulailler").reduce((a, o) => a + (o.poules || 0), 0), A = Math.min(R.arbres, objets("arbre").length), B = Math.min(R.arbustes, objets("arbuste").length);
    const lignes = [["Légumes", mois.L * 7, `${mois.s.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} m² en ${MOIS_LONG[mois.m]}, le mois le plus gourmand`], ["Petits fruits et vigne", petits * (chaud() ? 4 : 3) * 7, `${petits.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} m²`], ["Jeunes arbres", A * JEUNE_ARBRE, `${A} × ${JEUNE_ARBRE} L`], ["Jeunes arbustes", B * JEUNE_ARBUSTE, `${B} × ${JEUNE_ARBUSTE} L`], ["Poules", poules * L_POULE * 7, `${poules} poules`]].filter((x) => x[1] > 0);
    const semaine = lignes.reduce((a, x) => a + x[1], 0), cuves = objets("eau"), stock = cuves.reduce((a, o) => a + (o.litres || 0), 0), toit = [...objets("maison"), ...objets("cabanon")].reduce((a, o) => a + m2(o), 0);
    return { lignes, semaine, besoin: rond(semaine * R.sem), cuves: cuves.length, sans: cuves.filter((o) => !o.litres).length, stock, toit };
  }
  function dessiner() {
    const C = calcul(), manque = C.besoin - C.stock, nA = objets("arbre").length, nB = objets("arbuste").length, pas = (q, v, t) => `<div class="compteur"><button type="button" class="btn" data-eau="${q}" data-d="-1" aria-label="Moins">−</button><b>${v} ${t}</b><button type="button" class="btn" data-eau="${q}" data-d="1" aria-label="Plus">＋</button></div>`;
    if (!C.semaine) { $("#eauCorps").innerHTML = "<p>Placez d'abord vos légumes sur le plan : le calcul se fait à partir de ce qui est dans votre jardin.</p>"; return; }
    const trois = Math.ceil(manque / 300);
    $("#eauCorps").innerHTML = `<div class="eau-total"><span>Stock conseillé</span><strong>${f(C.besoin)} L</strong><small>pour tenir ${R.sem} semaine${R.sem > 1 ? "s" : ""} sans pluie en été</small></div>
      <h3>Combien de temps sans pluie ?</h3>${pas("sem", R.sem, R.sem > 1 ? "semaines" : "semaine")}
      <p class="avis-suite ${manque > 0 ? "moyen" : "bien"}">${C.stock ? `<b>Vous avez ${f(C.stock)} L.</b> ` : C.cuves ? "" : "<b>Aucun récupérateur sur votre plan.</b> "}${C.sans ? `Indiquez la capacité ${C.sans > 1 ? `de ${C.sans} récupérateurs` : "de votre récupérateur"} : touchez-le sur le plan. ` : ""}${manque > 0 ? `Il ${C.stock ? "manque" : "faudrait"} ${f(manque)} L, soit ${trois > 1 ? `${trois} récupérateurs` : "un récupérateur"} de 300 L${manque > 900 ? `, ou ${Math.ceil(manque / 1000) > 1 ? `${Math.ceil(manque / 1000)} cuves` : "une cuve"} de 1 000 L` : ""}.` : "C'est assez ✓"}</p>
      <h3>Votre jardin boit ${f(C.semaine)} L par semaine</h3><ul class="pou-liste">${C.lignes.map(([t, v, d]) => `<li><b>${t}</b><strong>${f(v)} L</strong><span>${d}</span></li>`).join("")}</ul>
      ${nA ? `<h3>Arbres plantés cette année</h3>${pas("arbres", Math.min(R.arbres, nA), `sur ${nA}`)}` : ""}${nB ? `<h3>Arbustes plantés cette année</h3>${pas("arbustes", Math.min(R.arbustes, nB), `sur ${nB}`)}` : ""}${nA + nB ? '<p class="note">Les plus anciens vont chercher leur eau en profondeur : ils ne sont pas comptés.</p>' : ""}
      ${C.toit >= 1 ? `<h3>Ce que vos toits remplissent</h3><p>Les toits de votre plan font ${f(C.toit)} m². Une bonne pluie de 10 mm donne environ <b>${f(C.toit * L_TOIT)} L</b>, si toutes les gouttières y vont.</p>` : ""}
      <p class="note">Estimation pour un été sec, sans compter la pluie. Avec 7 à 10 cm de paillis au pied des légumes, la terre sèche moins vite et il en faut moins.</p>`;
  }
  $("#eauCorps").addEventListener("click", (e) => {
    const b = e.target.closest("[data-eau]"); if (!b) return; const q = b.dataset.eau, max = { sem: 6, arbres: objets("arbre").length, arbustes: objets("arbuste").length }[q], v = Math.max(q === "sem" ? 1 : 0, Math.min(max, Math.min(R[q], max) + +b.dataset.d)); if (v === R[q]) return;
    memo(); R = { ...R, [q]: v }; etat().eau = { ...R }; rendre(); dessiner(); $(`#eauCorps [data-eau="${q}"][data-d="${b.dataset.d}"]`)?.focus({ preventScroll: true });
  });
  $("#eauPlan").onclick = () => { $("#eauDlg").close(); versPlan(); };
  return { ouvrir() { R = nettoyerEau(etat().eau) || { sem: 3, arbres: 0, arbustes: 0 }; dessiner(); ouvrirDlg("#eauDlg"); $("#eauDlg .dlg").scrollTop = 0; }, calcul };
}
