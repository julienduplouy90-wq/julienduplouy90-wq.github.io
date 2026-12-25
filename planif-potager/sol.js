"use strict";
/* Le sol d'une planche ou d'un bac : de quoi il est fait (terre, lasagne en couches…) et ce qu'on y apporte
   (compost, engrais…), daté. Simple mémoire du jardinier : ne change ni les dates, ni les kilos estimés. L'exposition sert à prévenir quand un légume manquera de soleil.
   planche.sol = { type, couches: [{ m, e: cm }] du fond vers le haut, apports: [{ m, d, q }] } */
const SOLS = { terre: "Terre", lasagne: "Lasagne", melange: "Terre + compost", terreau: "Terreau" };
const EXPOS = { soleil: "Plein soleil", matin: "Soleil le matin", aprem: "Soleil l'après-midi", ombre: "Ombre" }; // planche.expo
// Besoin de soleil (sources : docs/SOURCES.md). Ceux qui ne sont dans aucune liste se contentent d'une demi-journée.
const PLEIN_SOLEIL = new Set(["tomate", "aubergine", "poivron", "courgette", "concombre", "courge", "melon", "mais"]);
const OMBRE_LEGERE = new Set(["laitue", "chicoree", "roquette", "epinard", "mache", "blette"]);
const manqueSoleil = (expo, id) => { const b = CULTURE[id]?.idb || id; return expo === "ombre" ? !OMBRE_LEGERE.has(b) : (expo === "matin" || expo === "aprem") && PLEIN_SOLEIL.has(b); };
// Une planche est à même le sol ; un bac a des bords et une profondeur (p.prof, en cm). Un bac rond (p.rond) est toujours un bac.
const estBac = (p) => !!(p.rond || p.bac), GENRES = [["sol", "Au sol"], ["bac", "Bac"], ["haut", "Bac surélevé"]], genreDe = (p) => (!estBac(p) ? "sol" : p.pieds ? "haut" : "bac"),
  // Les trois boutons, sur la planche elle-même ; un bac rond ne peut pas devenir une planche au sol.
  boutonsGenre = (p) => `<div class="genres" role="group" aria-label="Au sol ou en bac">${GENRES.filter(([k]) => k !== "sol" || !p.rond).map(([k, t]) => `<button type="button" data-genre="${k}" aria-pressed="${k === genreDe(p)}">${t}</button>`).join("")}</div>`,
  profBac = (v) => { v = Math.round(+v); return v > 0 ? Math.max(5, Math.min(200, v)) : 0; };
const MATIERES = {
  carton: ["Carton", "#b08a5a"], bois: ["Bois", "#6d4a2c"], broyat: ["Broyat", "#a67c4e"], herbe: ["Herbe", "#7fa548"], feuilles: ["Feuilles mortes", "#b9742f"], paille: ["Paille", "#dcc06a"],
  fumier: ["Fumier", "#5b4630"], compost: ["Compost", "#3d2c1e"], terre: ["Terre", "#7a5638"], terreau: ["Terreau", "#4b382a"],
  engrais: ["Engrais", "#5f8f3c"], corne: ["Corne broyée", "#cfc7b4"], sang: ["Sang séché", "#7b2d26"], cendre: ["Cendre", "#a9a9a4"], purin: ["Purin d'ortie", "#6f7f3a"], engraisvert: ["Engrais vert", "#4f9a4a"], autre: ["Autre", "#9a958a"],
};
const COUCHES_SOL = ["carton", "bois", "broyat", "herbe", "feuilles", "paille", "fumier", "compost", "terre", "terreau"];
const APPORTS_SOL = ["compost", "fumier", "engrais", "corne", "sang", "cendre", "purin", "engraisvert", "terreau", "broyat", "paille", "autre"];
function nettoyerSol(s) {
  if (!s || typeof s !== "object") return null;
  const liste = (l) => (Array.isArray(l) ? l : []).filter((x) => x && Object.hasOwn(MATIERES, x.m)).slice(0, 200);
  const net = {
    ...(Object.hasOwn(SOLS, s.type) ? { type: s.type } : {}),
    couches: liste(s.couches).slice(0, 30).map((x) => ({ m: x.m, ...(+x.e > 0 ? { e: Math.min(200, Math.round(+x.e)) } : {}) })),
    apports: liste(s.apports).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.d)).map((x) => ({ m: x.m, d: x.d, ...(x.q ? { q: String(x.q).slice(0, 60) } : {}) })),
  };
  return net.type || net.couches.length || net.apports.length ? net : null;
}
function creerSol({ $, esc, etat, isoJour, jourTxt, memo, rendre, info, ouvrirDlg, casesValides, nomLibre }) {
  let p = null, b = null; // planche ouverte, brouillon (rien n'est gardé sans « Garder »)
  const nomM = (m) => MATIERES[m][0], annee = (d) => (d.slice(0, 4) === isoJour().slice(0, 4) ? "" : " " + d.slice(0, 4));
  // Les légumes d'une planche qui manqueront de soleil : « Tomate, Melon »
  const enManque = (q, expo = q.expo) => [...new Set(casesValides(q).map(([, id]) => id).filter((id) => manqueSoleil(expo, id)).map((id) => { const c = CULTURE[CULTURE[id].idb] || CULTURE[id]; return c.nom.split(" (")[0].toLowerCase(); }))];
  const phrase = (l) => (l.length ? `Pas assez de soleil pour : ${l.slice(0, 4).join(", ")}${l.length > 4 ? ` et ${l.length - 4} autre${l.length > 5 ? "s" : ""}` : ""}.` : "");
  function dessiner() {
    const m = phrase(enManque(p, b.expo)); $("#solManque").hidden = !m; $("#solManque").textContent = m;
    $("#solTitreGenre").hidden = $("#solGenre").hidden = !!p.rond; $("#solProfBloc").hidden = !b.bac;
    $("#solGenre").innerHTML = GENRES.map(([k, t]) => `<button type="button" class="puce-sol" data-genre="${k}" aria-pressed="${k === b.genre}">${t}</button>`).join("");
    $("#solTypes").innerHTML = Object.entries(SOLS).map(([k, t]) => `<button type="button" class="puce-sol" data-type="${k}" aria-pressed="${b.type === k}">${t}</button>`).join("");
    $("#solExpo").innerHTML = Object.entries(EXPOS).map(([k, t]) => `<button type="button" class="puce-sol" data-expo="${k}" aria-pressed="${b.expo === k}">${t}</button>`).join("");
    const L = b.type === "lasagne"; $("#solCouches").hidden = !L;
    if (L) $("#solCouches").innerHTML = `<h3>Les couches</h3><p class="note">Touchez-les dans l'ordre, en partant du fond.</p><div class="puces-sol">${COUCHES_SOL.map((m) => `<button type="button" class="puce-sol" data-couche="${m}"><i style="background:${MATIERES[m][1]}"></i>${nomM(m)}</button>`).join("")}</div>` +
      (b.couches.length ? `<div class="pile-sol"><small>Dessus</small>${b.couches.map((x, i) => `<div style="border-left-color:${MATIERES[x.m][1]}"><b>${nomM(x.m)}</b><label><input type="number" inputmode="numeric" min="0" max="200" data-e="${i}" value="${x.e || ""}" placeholder="cm" aria-label="Épaisseur de ${nomM(x.m)} en centimètres"><span> cm</span></label>${i < b.couches.length - 1 ? `<button type="button" data-monte="${i}" aria-label="Monter ${nomM(x.m)}">↑</button>` : "<span></span>"}<button type="button" data-ote="${i}" aria-label="Enlever ${nomM(x.m)}">✕</button></div>`).reverse().join("")}<small>Fond</small></div>` : "");
    $("#solApports").innerHTML = [...b.apports.keys()].sort((x, y) => (b.apports[x].d < b.apports[y].d ? 1 : -1)).map((i) => { const x = b.apports[i]; return `<li><i style="background:${MATIERES[x.m][1]}"></i><span><b>${nomM(x.m)}</b>${x.q ? ` ${esc(x.q)}` : ""}<small>${jourTxt(x.d)}${annee(x.d)}</small></span><button type="button" data-retire="${i}" aria-label="Enlever cet apport">✕</button></li>`; }).join("");
  }
  const lireApport = () => { const m = $("#solQuoi").value; if (!m) return; b.apports.push({ m, d: $("#solDate").value || isoJour(), ...($("#solQte").value.trim() ? { q: $("#solQte").value.trim() } : {}) }); $("#solQuoi").value = ""; $("#solQte").value = ""; $("#solAjout").disabled = true; };
  $("#solQuoi").innerHTML = `<option value="">Compost, engrais…</option>` + APPORTS_SOL.map((m) => `<option value="${m}">${m === "paille" ? "Paillage" : nomM(m)}</option>`).join("");
  $("#solQuoi").onchange = () => { $("#solAjout").disabled = !$("#solQuoi").value; };
  $("#solAjout").onclick = () => { lireApport(); dessiner(); };
  $("#solDlg form").addEventListener("submit", (e) => e.preventDefault());
  $("#solDlg").addEventListener("input", (e) => { if (e.target.id === "solProf") b.prof = e.target.value; const i = e.target.dataset.e; if (i !== undefined) b.couches[i].e = Math.max(0, Math.min(200, Math.round(+e.target.value || 0))); });
  $("#solDlg").addEventListener("click", (e) => {
    const d = e.target.closest("button")?.dataset; if (!d) return;
    if (d.genre) { b.genre = d.genre; b.bac = d.genre !== "sol"; }
    else if (d.type) b.type = b.type === d.type ? "" : d.type;
    else if (d.expo) b.expo = b.expo === d.expo ? "" : d.expo;
    else if (d.couche) b.couches.push({ m: d.couche });
    else if (d.monte) { const i = +d.monte; [b.couches[i], b.couches[i + 1]] = [b.couches[i + 1], b.couches[i]]; }
    else if (d.ote) b.couches.splice(+d.ote, 1);
    else if (d.retire) b.apports.splice(+d.retire, 1);
    else return;
    dessiner();
  });
  $("#solFermer").onclick = () => $("#solDlg").close();
  $("#solOk").onclick = () => {
    lireApport(); // choisi mais pas encore ajouté : on ne le perd pas
    const net = nettoyerSol(b), prof = b.bac ? profBac(b.prof) : 0, genre = genreDe(p) !== b.genre; $("#solDlg").close();
    if (!genre && prof === (p.prof || 0) && JSON.stringify(net) === JSON.stringify(nettoyerSol(p.sol)) && (p.expo || "") === (b.expo || "")) return;
    memo();
    if (genre) mettreGenre(p, b.genre);
    if (prof) p.prof = prof; else delete p.prof;
    if (net) p.sol = net; else delete p.sol; if (b.expo) p.expo = b.expo; else delete p.expo;
    rendre(); info("Gardé ✔");
  };
  // « Planche 3 » devient « Bac 3 » (ou le numéro suivant s'il est pris) ; un nom choisi reste.
  function mettreGenre(q, g) {
    if (q.rond && g === "sol") return;
    const avant = estBac(q); if (g === "sol") { delete q.bac; delete q.prof; } else if (!q.rond) q.bac = true;
    if (g === "haut") q.pieds = true; else delete q.pieds;
    const n = /^(?:planche|bac) (\d+)$/i.exec(q.nom.trim()); if (!n || avant === estBac(q)) return;
    const mot = estBac(q) ? "Bac" : "Planche", nom = `${mot} ${n[1]}`; q.nom = etat().planches.some((x) => x !== q && x.nom.trim().toLowerCase() === nom.toLowerCase()) ? nomLibre(mot) : nom;
  }
  return {
    genre: mettreGenre,
    autresGenre: (q) => etat().planches.filter((x) => x.id !== q.id && genreDe(x) !== genreDe(q) && !(x.rond && genreDe(q) === "sol")),
    manque: (q) => phrase(enManque(q)),
    ouvrir(q) {
      p = q; b = { type: "", couches: [], apports: [], ...JSON.parse(JSON.stringify(q.sol || {})), expo: q.expo || "", bac: estBac(q), genre: genreDe(q), prof: q.prof || "" };
      $("#solProf").value = b.prof;
      $("#solTitre").textContent = q.nom; $("#solDate").value = $("#solDate").max = isoJour(); $("#solQuoi").value = ""; $("#solQte").value = ""; $("#solAjout").disabled = true;
      dessiner(); ouvrirDlg("#solDlg");
    },
    // « Lasagne, compost le 12 mars »
    resume(q) { const s = q.sol, d = s?.apports.reduce((a, x) => (!a || x.d >= a.d ? x : a), null); return s || q.expo || q.prof ? [q.prof && `${q.prof} cm de profondeur`, EXPOS[q.expo], s?.type && SOLS[s.type], d && `${nomM(d.m).toLowerCase()} le ${jourTxt(d.d)}${annee(d.d)}`].filter(Boolean).join(", ") : ""; },
  };
}
