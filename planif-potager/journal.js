"use strict";
/* L'historique du jardin, gardé sur l'appareil avec le reste (S.journal = [{ d, t, k? }], le plus ancien d'abord).
   À chaque rendu, on compare le potager à ce qu'il était : tout passe par là, au doigt comme à la voix.
   Annuler remet l'ancien potager, donc aussi l'ancien historique. */
function nettoyerJournal(l) {
  return (Array.isArray(l) ? l : []).filter((x) => x && x.t && /^\d{4}-\d{2}-\d{2}$/.test(x.d)).slice(-3000).map((x) => ({ d: x.d, t: String(x.t).slice(0, 220), ...(x.k ? { k: String(x.k).slice(0, 60) } : {}) }));
}
function creerJournal({ $, etat, esc, plants, nbPlants, isoJour, jourTxt, kgTxt, nomEl, memo, rendre, demander }) {
  let precis = null, S = null, avant = null, brut = "", tout = false;
  const nomC = (id) => { const c = CULTURE[id]; return c ? (c.court || c.nom.split(" (")[0]).toLowerCase() + (c.variete ? " " + c.variete : "") : "?"; };
  const m = (c) => String(Math.round(c) / 100).replace(".", ","), taille = (p) => (p.cols ? (p.rond ? `Ø ${m(p.cols * 25)} m` : `${m(p.cols * 25)} × ${m(p.rows * 25)} m`) + (p.prof ? `, ${p.prof} cm de profondeur` : "") : `${m(p.l)} × ${m(p.w)} m`);
  const compte = (p) => { const n = {}; for (const t of plants(p)) n[t.id] = (n[t.id] || 0) + nbPlants(CULTURE[t.id], t.w * t.h); return n; };
  const liste = (n) => Object.entries(n).map(([id, x]) => `${nomC(id)} × ${x}`).join(", ");
  const photo = (s) => JSON.stringify([s.planches, s.objets, s.terrain, s.recoltes, s.notes, s.faits]);
  const dRecolte = (r) => ({ d: r.d, t: `Récolté ${kgTxt(r.g)} de ${nomC(r.c)}${r.v ? " " + r.v : ""}${r.n ? ` (${r.n} pièce${r.n > 1 ? "s" : ""})` : ""}` });
  const dNote = (n) => ({ d: n.d, t: "Note : " + n.t.replace(/\s+/g, " ").slice(0, 120) });
  // Combien, de quelle variété et où : d'après le plan au moment où c'est coché
  const dFait = (k, d, P = etat().planches) => {
    const [id, ...r] = k.split("|"), q = r.pop(), s = r.includes("s"), ou = P.filter((p) => !!p.serre === s).map((p) => [p, Object.entries(compte(p)).filter(([x]) => CULTURE[x].idb === id)]).filter(([, l]) => l.length);
    return { d, k: "fait|" + k, t: `${q === "sem" ? "Semé" : "Planté"} : ${ou.length ? ou.map(([p, l]) => `${liste(Object.fromEntries(l))} (${p.nom})`).join(", ") : nomC(id) + (s ? " (serre)" : "")}` };
  };
  const dProtec = (p, x) => ({ d: x.d, t: `${p.nom} : ${PROTECS[x.t].nom.toLowerCase()} posé` });
  const dApport = (p, a) => ({ d: a.d, t: `${p.nom} : ${MATIERES[a.m][0].toLowerCase()}${a.q ? ", " + a.q : ""}` });
  // Ce qui est ajouté entre dans l'historique ; ce qui est retiré (une erreur corrigée) en sort.
  const listes = (av, ap, dire, plus, moins) => { const cle = (x) => JSON.stringify(dire(x)), A = (av || []).map(cle), B = (ap || []).map(cle); for (const x of ap || []) { const i = A.indexOf(cle(x)); if (i < 0) plus(dire(x)); else A.splice(i, 1); } for (const x of av || []) { const i = B.indexOf(cle(x)); if (i < 0) moins(dire(x)); else B.splice(i, 1); } };
  // La première fois : on part de ce qui est déjà daté.
  function depart(s) {
    s.journal = [...(s.recoltes || []).map(dRecolte), ...(s.notes || []).map(dNote), ...Object.entries(s.faits || {}).filter(([k]) => CULTURE[k.split("|")[0]]).map(([k, d]) => dFait(k, d)), ...s.planches.flatMap((p) => (p.protec || []).map((x) => dProtec(p, x))), ...s.planches.flatMap((p) => (p.sol?.apports || []).map((a) => dApport(p, a)))].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  }
  function suivre() {
    const s = etat(), neuf = photo(s);
    if (s.exemple) { S = null; return; }
    if (!s.journal) depart(s);
    if (s !== S) { S = s; brut = neuf; avant = JSON.parse(neuf); return; } // autre potager : ouverture, annulation, import
    const V = precis; precis = null; // dit à la voix : ses propres lignes, exactes
    if (neuf === brut && !V) return;
    const [P, O, T, R, N, F] = avant, J = s.journal, jour = isoJour();
    // k : une même retouche répétée le même jour (déplacer, agrandir…) ne fait qu'une ligne
    const dire = (t, k) => { if (k) { const i = J.findIndex((x) => x.k === k && x.d === jour); if (i >= 0) J.splice(i, 1); } J.push({ d: jour, t, ...(k ? { k } : {}) }); };
    const plus = (x) => J.push(x), moins = (x) => { const i = J.findLastIndex ? J.findLastIndex((y) => y.d === x.d && (x.k ? y.k === x.k : y.t === x.t)) : J.map((y) => y.d + (x.k ? y.k : y.t)).lastIndexOf(x.d + (x.k || x.t)); if (i >= 0) J.splice(i, 1); };
    if (JSON.stringify(T) !== JSON.stringify(s.terrain) && s.terrain) dire(`Terrain : ${m(s.terrain.l)} × ${m(s.terrain.w)} m${s.terrain.pts ? `, ${s.terrain.pts.length} coins` : ""}`, "terrain");
    for (const [av, ap] of [[P || [], s.planches], [O || [], s.objets || []]]) {
      for (const a of av) if (!ap.some((b) => b.id === a.id)) { const n = a.cols ? liste(compte(a)) : ""; dire(`Supprimé : ${nomEl(a)}${n ? ` (${n})` : ""}`); }
      for (const b of ap) {
        const a = av.find((x) => x.id === b.id), n = nomEl(b);
        if (!a) { const c = b.cols ? liste(compte(b)) : ""; dire(`Ajouté : ${n}, ${b.poules ? `${b.poules} poules${b.coq ? " et un coq" : ""}, ` : ""}${taille(b)}${c ? ` (${c})` : ""}`); listes([], b.sol?.apports, (x) => dApport(b, x), plus, moins); }
        else if (JSON.stringify(a) !== JSON.stringify(b)) {
          if (nomEl(a) !== n) dire(`${nomEl(a)} s'appelle maintenant ${n}`, "nom" + b.id);
          if (taille({ ...a, prof: 0 }) !== taille({ ...b, prof: 0 })) dire(`${n} : ${taille({ ...b, prof: 0 })}`, "taille" + b.id);
          else if (Number.isFinite(a.x) && (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1 || (a.rot || 0) !== (b.rot || 0))) dire(`Déplacé : ${n}`, "place" + b.id);
          if (b.cols && JSON.stringify(a.cases) !== JSON.stringify(b.cases)) {
            const x = compte(a), y = compte(b), pl = {}, mo = {};
            const dits = (V || []).filter((v) => v.p === b.id).map((v) => CULTURE[v.id].idb);
            for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) { const e = (y[id] || 0) - (x[id] || 0); if (e > 0) { if (!dits.includes(CULTURE[id].idb)) pl[id] = e; } else if (e < 0) mo[id] = -e; }
            const l = [Object.keys(mo).length && "enlevé " + liste(mo), Object.keys(pl).length && "ajouté au plan " + liste(pl)].filter(Boolean); if (l.length) dire(`${n} : ${l.join(" ; ")}`);
          }
          if (b.cols && genreDe(a) !== genreDe(b)) dire(`${n} : maintenant ${{ sol: "à même le sol", bac: "un bac", haut: "un bac surélevé" }[genreDe(b)]}`, "genre" + b.id);
          if (a.prof !== b.prof && b.prof) dire(`${n} : ${b.prof} cm de profondeur`, "prof" + b.id);
          if (a.expo !== b.expo && b.expo) dire(`${n} : ${EXPOS[b.expo].toLowerCase()}`, "expo" + b.id);
          const sol = (p) => JSON.stringify([p.sol?.type, p.sol?.couches]); if (sol(a) !== sol(b) && b.sol?.type) dire(`${n} : ${SOLS[b.sol.type].toLowerCase()}${b.sol.type === "lasagne" && b.sol.couches.length ? ` (${b.sol.couches.map((x) => MATIERES[x.m][0].toLowerCase()).join(", ")})` : ""}`, "sol" + b.id);
          listes(a.sol?.apports, b.sol?.apports, (x) => dApport(b, x), plus, moins);
          for (const x of b.protec || []) { const y = (a.protec || []).find((z) => z.t === x.t); if (y && y.d !== x.d) moins(dProtec(b, y)); if (!y || y.d !== x.d) plus(dProtec(b, x)); }
          for (const y of a.protec || []) if (!(b.protec || []).some((z) => z.t === y.t)) dire(`${n} : ${PROTECS[y.t].nom.toLowerCase()} retiré`);
          if (b.type === "poulailler" && (a.poules !== b.poules || !!a.coq !== !!b.coq)) dire(`${n} : ${b.poules} poules${b.coq ? " et un coq" : ""}`, "poules" + b.id);
          if (a.note !== b.note && b.note) dire(`${n}, note : ${b.note.replace(/\s+/g, " ").slice(0, 120)}`, "note" + b.id);
        }
      }
    }
    listes(R, s.recoltes, dRecolte, plus, moins); listes(N, s.notes, dNote, plus, moins);
    const G = s.faits || {}, voix = new Set((V || []).map((v) => v.k));
    for (const [k, d] of Object.entries(F || {})) if (G[k] !== d && !voix.has(k) && CULTURE[k.split("|")[0]]) moins(dFait(k, d));
    for (const [k, d] of Object.entries(G)) if ((F || {})[k] !== d && !voix.has(k) && CULTURE[k.split("|")[0]]) plus(dFait(k, d));
    for (const v of V || []) plus({ d: v.d, k: "fait|" + v.k, t: `${v.quoi === "sem" ? "Semé" : "Planté"} : ${nomC(v.id)}${v.n ? " × " + v.n : ""}${v.rangs ? ` en ${v.rangs} rang${v.rangs > 1 ? "s" : ""}` : ""} (${v.nom})` });
    if (J.length > 3000) J.splice(0, J.length - 3000);
    brut = neuf; avant = JSON.parse(neuf);
  }
  function afficher() {
    const J = (etat().journal || []).map((x, i) => [x, i]).sort((a, b) => (a[0].d === b[0].d ? b[1] - a[1] : a[0].d < b[0].d ? 1 : -1)).map(([x]) => x), vus = tout ? J : J.slice(0, 5), an = isoJour().slice(0, 4);
    let d = "";
    $("#journal").innerHTML = `<h2>Historique</h2>` + (J.length ? `<ul class="histoire">${vus.map((x) => { const t = x.d === d ? "" : `<li class="jour">${x.d === isoJour() ? "Aujourd'hui" : jourTxt(x.d) + (x.d.slice(0, 4) === an ? "" : " " + x.d.slice(0, 4))}</li>`; d = x.d; return `${t}<li>${esc(x.t)}</li>`; }).join("")}</ul>` +
      `<div class="histoire-bas">${J.length > 5 ? `<button type="button" class="lien" data-j="tout">${tout ? "Réduire" : `Tout voir (${J.length})`}</button>` : ""}${tout || J.length <= 5 ? '<button type="button" class="lien" data-j="vider">Effacer l\'historique</button>' : ""}</div>` : `<p class="note">Tout ce que vous faites ici s'écrira tout seul : plantations, récoltes, compost, changements du plan…</p>`);
  }
  $("#journal").addEventListener("click", async (e) => {
    const j = e.target.closest("button")?.dataset.j; if (!j) return;
    if (j === "tout") { tout = !tout; return afficher(); }
    if (await demander("Effacer l'historique ? Le plan, les récoltes et les notes ne changent pas.")) { memo(); etat().journal = []; tout = false; rendre(); }
  });
  return { suivre, afficher, preciser: (l) => { precis = l.length ? l : null; } };
}
