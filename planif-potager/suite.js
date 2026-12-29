"use strict";
/* Options Plus : le plan de l'année suivante (rotation) et « Fais-moi mon potager ». Le rangement est fait par ranger.js. */
// Ce qu'on prévoit par personne : nombre de plants, ou m² pour ce qui se sème. Repères de l'app (docs/SOURCES.md).
const PAR_PERSONNE = { tomate: 3, aubergine: 1, poivron: 1.5, pdt: 6, courgette: 0.5, concombre: 0.75, courge: 0.4, melon: 0.8, haricot: 1.25, pois: 1.25, feve: 0.75, chou: 1.5, brocoli: 1.5, "chou-fleur": 1, radis: 0.25, navet: 0.5, roquette: 0.25, carotte: 1, panais: 0.5, celeri: 1, persil: 0.1, aneth: 0.1, laitue: 0.75, chicoree: 0.5, mache: 0.5, epinard: 0.75, blette: 0.35, betterave: 0.5, oignon: 0.5, ail: 0.3, echalote: 0.3, poireau: 0.75, mais: 1, basilic: 0.15, fraisier: 0.75, capucine: 0.25 };
const GOUTS_DEPART = ["tomate", "courgette", "haricot", "carotte", "laitue", "radis", "oignon", "poireau", "betterave", "basilic"];
// Ce qu'on peut demander en plus des planches : [nom, élément du plan pour l'image, ce qui est posé]
const AMENAGEMENTS = {
  serre: ["Serre", "serre"], eau: ["Récup. d'eau", "eau", [["eau", 80, 80, "ronde"]]], compost: ["Compost", "compost", [["compost", 100, 100]]],
  arbres: ["Arbres fruitiers", "arbre", [["arbre", 0, 0, "pommier"], ["arbre", 0, 0, "prunier"]]], fruits: ["Petits fruits", "petitfruit", [["petitfruit", 0, 0, "framboisier"], ["petitfruit", 0, 0, "groseillier"], ["petitfruit", 0, 0, "cassissier"]]],
  poules: ["Poulailler", "poulailler", [["poulailler", 0, 0]]], cabanon: ["Cabanon", "cabanon", [["cabanon", 300, 200, "brun"]]], haie: ["Haie", "haie", [["haie", 500, 80]]], banc: ["Banc", "banc", [["banc", 150, 50, "bois"]]],
};
// Les formes de planches : [nom, un, plusieurs, image, taille de départ en m]
const FORMES = {
  sol: ["Au sol", "planche", "planches", '<path d="M3 11h42v14H3z" fill="#7a5638"/>', 4, 1], bac: ["Bac", "bac", "bacs", '<path d="M9 9h30v18H9z" fill="#7a5638" stroke="#b98558" stroke-width="3"/>', 2, 1],
  carre: ["Bac carré", "bac carré", "bacs carrés", '<path d="M13 7h22v22H13z" fill="#7a5638" stroke="#b98558" stroke-width="3"/>', 1.25, 1.25], rond: ["Bac rond", "bac rond", "bacs ronds", '<circle cx="24" cy="18" r="13" fill="#7a5638" stroke="#b98558" stroke-width="3"/>', 1.25, 1.25],
  haut: ["Bac surélevé", "bac surélevé", "bacs surélevés", '<path d="M10 19v14M38 19v14" stroke="#8a5d3b" stroke-width="3"/><path d="M8 8h32v12H8z" fill="#b98558"/><path d="M8 6h32v4H8z" fill="#7a5638"/>', 1.5, 0.75],
};
// Les façons de cultiver : [nom, en un mot, comment démarrer]. Sources : docs/SOURCES.md.
const TECHNIQUES = {
  classique: ["Classique", "On ameublit la terre et on ajoute du compost chaque année. Convient à tous les légumes.", ""],
  paille: ["Sans bêcher", "La terre n'est pas retournée, elle reste couverte. Moins d'arrosage et moins d'herbes.", "Sans bêcher : coupez l'herbe au ras du sol, posez du carton brun sans scotch, puis du compost, puis de la paille ou des feuilles. Écartez la paille à l'endroit des semis."],
  lasagne: ["En lasagnes", "Des couches de déchets verts et de compost, sans creuser. Bien si votre terre est pauvre.", "En lasagnes, du fond vers le haut : carton, broyat 10 cm, herbe 5 cm, feuilles mortes 10 cm, compost 5 cm, terreau 10 cm. Arrosez bien chaque couche."],
};
const COUCHES_LASAGNE = [["carton"], ["broyat", 10], ["herbe", 5], ["feuilles", 10], ["compost", 5], ["terreau", 10]];
function creerSuite({ optionsDebut, ceMois, debutLong, tropTard, posDebut, part, potagers, gestes, MOIS_LONG, avecEtat, $, esc, ico, fmt, etat, poserEtat, planVide, rangeur, jardin, casesValides, plants, nbPlants, hors, bilan, anPlan, abri, uid, nomLibre, memo, rendre, sauver, info, demander, ouvrirDlg, isoJour, allerPlan }) {
  const nom = (id) => CULTURE[id].nom.split(" (")[0].toLowerCase(), idb = (id) => CULTURE[id].idb;
  const et = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "");
  const nb2 = (v) => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
  const passe = (p, an) => [1, 2, 3, 4].map((k) => { const h = (p.hist || []).find((x) => x.an === an - k); return h && { ...h.cases, ...h.apres }; });
  const graine = () => Math.floor(Math.random() * 1e9);
  // « 6 tomates… » : les légumes d'une planche, avec le nombre de plants
  function contenu(p) {
    const n = {}; for (const t of plants(p)) n[t.id] = (n[t.id] || 0) + nbPlants(CULTURE[t.id], t.w * t.h);
    return Object.entries(n).map(([id, k]) => `<span><i class="mini">${ico(CULTURE[id])}</i>${esc(CULTURE[id].nom.split(" (")[0])}${CULTURE[id].variete ? " " + esc(CULTURE[id].variete) : ""} <b>× ${k}</b></span>`).join("");
  }
  // Le dessin d'une planche, recopié dans la page
  function dessin(p, l = 640) {
    const i = jardin.dessinPlanche(p), c = document.createElement("canvas"), e = Math.min(1, l / i.width); c.width = Math.round(i.width * e); c.height = Math.round(i.height * e); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); c.setAttribute("aria-hidden", "true"); return c;
  }
  async function montrer(boite, liste) { // liste : [{ p, avant? }]
    await jardin.photosPretes(liste.flatMap((x) => [x.p, x.avant].filter(Boolean).flatMap((p) => Object.values(p.cases).map(idb))));
    boite.innerHTML = "";
    for (const { p, avant, titres } of liste) {
      const d = document.createElement("div"); d.className = "plan-prevu"; d.innerHTML = `<h3>${esc(p.nom)}${p.serre ? ' <em class="tag-serre">serre</em>' : ""}</h3>`;
      for (const [q, t] of avant ? [[avant, titres[0]], [p, titres[1]]] : [[p, ""]]) { const f = document.createElement("figure"); if (avant && q === avant) f.className = "avant"; if (t) f.innerHTML = `<figcaption>${t}</figcaption>`; f.append(dessin(q)); d.append(f); }
      d.insertAdjacentHTML("beforeend", `<p class="contenu">${contenu(p) || "Rien de prévu : la planche se repose."}</p>`); boite.append(d);
    }
  }
  const occupe = async (b, f) => { b.disabled = true; b.classList.add("travaille"); await new Promise((r) => setTimeout(r, 40)); try { await f(); } finally { b.disabled = false; b.classList.remove("travaille"); } };

  /* ---------- N° 1 : l'année suivante ---------- */
  let prop = null; // proposition pas encore gardée : { an, cases: [une par planche], manque }
  const garde = () => etat().planches.some((p) => p.suiv);
  // Les légumes dont la famille revient au même endroit moins de quatre ans après
  function retours(planches, cases, an) {
    const out = [];
    planches.forEach((p, i) => {
      const P = [p.cases, ...passe(p, an).slice(0, 2)], n = {}, r = {};
      for (const [k, id] of Object.entries(cases[i])) { const g = groupeRot(id); if (!g || idb(id) === "fraisier") continue; n[id] = (n[id] || 0) + 1; if (P.some((c) => c && c[k] && groupeRot(c[k]) === g)) r[id] = (r[id] || 0) + 1; }
      for (const id in r) if (r[id] / n[id] > 0.2) out.push(`${nom(id)} (${p.nom})`);
    });
    return out;
  }
  async function dessinerSuite() {
    const S = etat(), an = anPlan(), cette = +isoJour().slice(0, 4), pleines = S.planches.filter((p) => casesValides(p).length), G = !prop && garde();
    $("#suiteAn").innerHTML = [cette, cette + 1].map((a) => `<button type="button" data-an="${a}" aria-pressed="${a === an}">${a}</button>`).join("");
    $("#suiteAnBloc").hidden = G; $("#suiteTitre").textContent = `Mon plan ${an + 1}`;
    const vide = !pleines.length, C = prop ? prop.cases : S.planches.map((p) => p.suiv || p.cases);
    $("#suiteIntro").textContent = vide ? "Placez d'abord des légumes sur le plan de cette année : l'année suivante se calcule à partir de lui." : prop || G ? "" : `Les mêmes légumes, en mêmes quantités, mais changés de place pour ne pas fatiguer la terre et limiter les maladies.`;
    $("#suiteIntro").hidden = !$("#suiteIntro").textContent;
    const b = $("#suiteFaire"), k = $("#suiteGarder"); b.hidden = vide; b.textContent = prop || G ? "Autre proposition" : `Proposer mon plan ${an + 1}`; b.classList.toggle("plein", !prop && !G);
    k.hidden = !prop && !G; k.textContent = prop ? `Garder pour ${an + 1}` : `Commencer ${an + 1}`; $("#suiteEnlever").hidden = !G;
    const A = $("#suiteAvis"); A.innerHTML = ""; $("#suitePlan").innerHTML = "";
    if (vide || (!prop && !G)) return;
    const R = retours(S.planches, C, an), frais = S.planches.some((p) => Object.values(p.cases).some((id) => idb(id) === "fraisier")), hiver = [...new Set(S.planches.flatMap((p) => Object.values(p.cases)).map(idb).filter((id) => CULTURE[id].re.some((m) => m <= 3) && CULTURE[id].re.some((m) => m >= 10)))];
    A.innerHTML = [
      R.length ? `<p class="avis-suite moyen"><b>Presque tout change de place.</b> Faute de place, ${esc(et(R.slice(0, 4)))} ${R.length > 1 ? "reviennent" : "revient"} trop vite au même endroit. Ajoutez du compost, ou essayez une autre proposition.</p>` : `<p class="avis-suite bien"><b>Bonne rotation.</b> Aucune famille de légumes ne revient au même endroit.</p>`,
      prop?.manque.length ? `<p class="avis-suite moyen">Pas trouvé de place pour ${esc(et(prop.manque.map((m) => (CULTURE[m.id].place ? `${m.n} plant${m.n > 1 ? "s" : ""} de ${nom(m.id)}` : `une partie de ce légume : ${nom(m.id)}`))))}.</p>` : "",
      hiver.length ? `<p class="note">${esc(et(hiver.map(nom)).replace(/^./, (x) => x.toUpperCase()))} : ${hiver.length > 1 ? "ils restent" : "à laisser"} en place jusqu'à la fin de la récolte, en début d'année.</p>` : "", frais ? `<p class="note">Les fraisiers restent où ils sont.</p>` : "",
    ].join("");
    await montrer($("#suitePlan"), S.planches.map((p, i) => ({ p: { ...p, cases: C[i] }, avant: p, titres: [an, an + 1] })));
  }
  $("#suiteAn").addEventListener("click", (e) => { const a = +e.target.dataset.an; if (!a) return; etat().an = a; prop = null; rendre(); dessinerSuite(); });
  $("#suiteFaire").onclick = (e) => occupe(e.target, async () => {
    const S = etat(), an = anPlan(), r = rangeur.rotation(S.planches.map((p) => ({ p, passe: passe(p, an) })), graine());
    prop = { an, cases: r.planches, manque: r.manque }; await dessinerSuite(); $("#suiteDlg").scrollTop = 0;
  });
  $("#suiteGarder").onclick = async () => {
    const S = etat(), an = anPlan();
    if (prop) { memo(); S.an = an; S.planches.forEach((p, i) => { p.suiv = prop.cases[i]; }); prop = null; rendre(); $("#suiteDlg").close(); return info(`Plan ${an + 1} gardé ✔ Votre plan ${an} n'a pas bougé.`); }
    if (!(await demander(`Passer au plan ${an + 1} ? Le plan ${an} sera rangé dans la mémoire de vos planches, pour les prochaines rotations.`))) return;
    memo();
    for (const p of S.planches) { if (casesValides(p).length) p.hist = [{ an, cases: p.cases, ...(p.apres ? { apres: p.apres } : {}) }, ...(p.hist || []).filter((h) => h.an !== an)].slice(0, 5); if (p.suiv) { p.cases = p.suiv; delete p.sous; } delete p.apres; delete p.suiv; }
    finir({ ...S, an: an + 1, ...jeuGarde(S), faits: {} }, `Nouvelle année : plan ${an + 1}`); $("#suiteDlg").close(); info(`C'est parti pour ${an + 1} ✔`);
  };
  $("#suiteEnlever").onclick = async () => { if (!(await demander("Oublier ce plan de l'année suivante ?"))) return; memo(); for (const p of etat().planches) delete p.suiv; rendre(); dessinerSuite(); };
  // Un seul mot dans l'historique, pas une ligne par planche.
  function finir(S, ligne) { if (S.journal) S.journal = [...S.journal, { d: isoJour(), t: ligne }]; poserEtat(S); rendre(); }

  /* ---------- N° 2 : Fais-moi mon potager ---------- */
  const F = { n: 2, ou: "", surf: 12, plein: false, rang: 0, large: 3, place: "max", libres: [], formes: new Set(["sol"]), t: Object.fromEntries(Object.entries(FORMES).map(([k, f]) => [k, { l: f[4], w: f[5] }])), tech: "classique", grimpe: false, lieu: "carre", dans: "", amen: { carre: new Set(["eau", "compost", "haie"]), mien: new Set() }, garder: true, gouts: new Set(GOUTS_DEPART) }; let compo = null, segs;
  const cm2 = (p) => { let n = 0; for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) if (!hors(p, r, c)) n++; return n; };
  function dessinerFaire() {
    const S = etat(), tot = S.exemple ? 0 : S.planches.reduce((a, p) => a + cm2(p), 0) / 16, plantees = !S.exemple && S.planches.some((p) => casesValides(p).length); if (!tot) F.ou = "neuf"; else F.ou ||= "la";
    $("#faireQ").hidden = !!compo; $("#faireR").hidden = !compo; $("#faireRetour").hidden = $("#faireAutre").hidden = !compo; $("#faireOk").textContent = compo ? "Garder ce potager" : "Proposer mon potager";
    if (compo) return; F.debut = F.debutVoulu ?? debutPropose();
    const seg = (nomS, l, v) => `<div class="genres" data-seg="${nomS}">${l.map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${String(v) === String(k)}">${t}</button>`).join("")}</div>`; segs = seg;
    const pas = (q, v, t, d, n) => `<div class="compteur"><button type="button" class="btn" data-regle="${q}" data-d="${-d}" aria-label="Moins de ${n}">−</button><label><input type="text" inputmode="decimal" data-saisie="${q}" value="${nb2(v)}" aria-label="${n[0].toUpperCase() + n.slice(1)} en mètres${q === "surf" ? " carrés" : ""}"><b>${t}</b></label><button type="button" class="btn" data-regle="${q}" data-d="${d}" aria-label="Plus de ${n}">＋</button></div>`;
    const choixFormes = `<h3>Quelles planches ou quels bacs ?</h3><p class="note">Vous pouvez en choisir plusieurs.</p><div class="gouts formes">${Object.entries(FORMES).map(([k, f]) => `<button type="button" data-forme="${k}" aria-pressed="${F.formes.has(k)}"><i><svg viewBox="0 0 48 36" width="48" height="36" fill="none" aria-hidden="true">${f[3]}</svg></i><span>${f[0]}</span></button>`).join("")}</div>`, taillesDe = (l) => l.filter((k) => F.formes.has(k)).map((k) => { const T = F.t[k], u = k === "carre" || k === "rond"; return `${F.formes.size > 1 ? `<p class="titre-forme">${FORMES[k][0]}</p>` : ""}${pas(k + ".l", T.l, k === "rond" ? "m de diamètre" : u ? "m de côté" : "m de long", u ? 0.25 : 0.5, u ? "taille" : "longueur")}${u ? "" : pas(k + ".w", T.w, "m de large", 0.25, "largeur")}`; }).join("");
    $("#faireQ").innerHTML = `<h3${enGrand() ? " hidden" : ""}>Combien êtes-vous à table ?</h3><div class="compteur"${enGrand() ? " hidden" : ""}><button type="button" class="btn" data-pas="-1" aria-label="Une personne de moins">−</button><b>${F.n} personne${F.n > 1 ? "s" : ""}</b><button type="button" class="btn" data-pas="1" aria-label="Une personne de plus">＋</button></div>
      <h3>Quand démarre ce potager ?</h3><select class="debut-sel" id="faireDebut" aria-label="Quand démarre ce potager ?">${optionsDebut(F.debut)}</select><p class="note">Déjà commencé ? Indiquez le mois où vous l'avez démarré.</p>
      <h3>Où ?</h3>${tot ? seg("ou", [["la", `Mes planches (${fmt(tot, tot % 1 ? 1 : 0)} m²)`], ["neuf", "De nouvelles"]], F.ou) : ""}
      ${F.ou === "la" && plantees ? seg("garder", [["true", "Compléter"], ["false", "Tout refaire"]], F.garder) : ""}
      ${F.ou === "neuf" ? `${S.terrain && !S.exemple ? seg("lieu", [["carre", "Un jardin carré"], ["mien", "Mon terrain"], ["tout", "Tout le terrain"]], F.lieu) : ""}${auCarre() ? "" : `<canvas id="faireCarte" role="img" aria-label="Votre terrain : touchez l'endroit du potager"></canvas><p class="note" id="faireCarteTxt" role="status"></p>`}${enGrand() ? `
      <h3>Quelle place pour passer ?</h3>${seg("place", [["max", "Cultiver le plus possible"], ["aise", "Larges allées"]], F.place)}<p class="note">${F.place === "max" ? "50 cm entre les planches et 1,20 m entre les blocs : une brouette passe. Les petits coins sont remplis aussi." : "50 cm entre les planches et 3 m entre les blocs, pour un petit tracteur."}</p>
      ${choixFormes}${F.formes.has("sol") ? `<h3>Longueur des planches</h3>${seg("rang", [[10, "10 m"], [20, "20 m"], [30, "30 m"]], rangDe())}
      <h3>Largeur des planches</h3>${seg("large", [[3, "75 cm"], [4, "1 m"]], F.large)}` : ""}${taillesDe(Object.keys(FORMES).filter((k) => k !== "sol"))}
      <h3>Quelle façon de cultiver ?</h3>${seg("tech", Object.entries(TECHNIQUES).map(([k, x]) => [k, x[0]]), F.tech)}<p class="note">${TECHNIQUES[F.tech][1]}</p>` : `${pas("surf", F.surf, "m² à cultiver", 1, "surface")}<div id="fairePlein"></div>
      ${choixFormes}${taillesDe(Object.keys(FORMES))}<p class="note" id="faireSoit">${soit()}</p>
      <h3>Quelle façon de cultiver ?</h3>${seg("tech", Object.entries(TECHNIQUES).map(([k, x]) => [k, x[0]]), F.tech)}<p class="note">${TECHNIQUES[F.tech][1]}</p>
      <h3>Faire grimper les légumes ?</h3>${seg("grimpe", [["false", "Non"], ["true", "Oui, sur un treillis"]], F.grimpe)}<p class="note">Concombre, courge, melon et haricot prennent alors moins de place au sol.</p>
      <h3>Que voulez-vous d'autre au jardin ?</h3><div class="gouts">${Object.entries(AMENAGEMENTS).map(([k, [n, t]]) => `<button type="button" data-amen="${k}" aria-pressed="${amen().has(k)}"><i><img src="${jardin.vignette(t)}" alt=""></i><span>${n}</span></button>`).join("")}</div>`}` : ""}
      <h3>${enGrand() ? "Que voulez-vous cultiver ?" : "Qu'aimez-vous manger ?"}</h3><p class="note">Touchez pour choisir ou enlever.</p><div class="gouts">${CULTURES.map((c) => `<button type="button" data-gout="${c.id}" aria-pressed="${F.gouts.has(c.id)}"><i>${ico(c)}</i><span>${esc(c.nom.split(" (")[0].split(" / ")[0])}</span></button>`).join("")}</div>`; dessinerCarte(); majPlein();
  }
  // Plus de terre que de besoins : planter seulement l'utile, ou tout.
  const enTrop = () => F.ou === "neuf" && !enGrand() && F.gouts.size > 0 && F.surf > quantites(F.surf * 16, []).ideal * 1.7;
  function majPlein() { const z = $("#fairePlein"); if (!z) return; const oui = enTrop(), i = oui && quantites(F.surf * 16, []).ideal; z.innerHTML = oui ? `${segs("plein", [["false", "Juste ce qu'il faut"], ["true", "Tout planter"]], F.plein)}<p class="note">${F.plein ? `Les ${fmt(F.surf)} m² seront plantés : bien plus que pour ${F.n} personne${F.n > 1 ? "s" : ""}, de quoi conserver, donner ou vendre.` : `Pour ${F.n} personne${F.n > 1 ? "s" : ""} et ces légumes, environ ${i} m² suffisent. Le reste sera laissé libre.`}</p>` : ""; }
  $("#faireQ").addEventListener("click", (e) => {
    const b = e.target.closest("button"), d = b?.dataset; if (!d) return;
    if (d.amen) { const A = amen(); A.has(d.amen) ? A.delete(d.amen) : A.add(d.amen); b.setAttribute("aria-pressed", A.has(d.amen)); ($("#faireSoit") || {}).textContent = soit(); dessinerCarte(); return; }
    if (d.gout) { F.gouts.has(d.gout) ? F.gouts.delete(d.gout) : F.gouts.add(d.gout); b.setAttribute("aria-pressed", F.gouts.has(d.gout)); majPlein(); return; } // sans redessiner : la liste ne bouge pas sous le doigt
    if (d.pas) F.n = Math.max(1, Math.min(10, F.n + +d.pas));
    if (d.forme) { if (!F.formes.has(d.forme)) F.formes.add(d.forme); else if (F.formes.size > 1) F.formes.delete(d.forme); }
    if (d.regle) { const v = valeur(d.regle), s = +d.d, u = v + s / 2, q = d.regle !== "surf" ? 0 : u > 300 ? 50 : u > 100 ? 10 : u > 20 ? 5 : 1; regler(d.regle, q > 1 ? (s > 0 ? Math.floor(v / q) + 1 : Math.ceil(v / q) - 1) * q : v + s); }
    if (d.v) { const s = b.parentElement.dataset.seg; F[s] = s === "garder" || s === "grimpe" || s === "plein" ? d.v === "true" : s === "rang" || s === "large" ? +d.v : d.v; }
    dessinerFaire(); if (d.regle) $(`#faireQ [data-regle="${d.regle}"][data-d="${d.d}"]`)?.focus({ preventScroll: true });
  });
  // Un nouveau potager démarre ce mois-ci, sauf avis contraire ; sur le mien, sa propre date.
  function debutPropose() { const S = etat(), plein = !S.exemple && S.planches.some((p) => casesValides(p).length); return F.ou === "la" || (plein && F.lieu === "mien") ? S.debut || (plein ? "" : ceMois()) : (!plein && !S.exemple && S.debut) || ceMois(); }
  $("#faireQ").addEventListener("change", (e) => { if (e.target.id === "faireDebut") { F.debutVoulu = e.target.value; F.debut = F.debutVoulu; return; } const q = e.target.dataset.saisie; if (!q) return; const v = parseFloat(e.target.value.replace(/\s/g, "").replace(",", ".")); if (v > 0) regler(q, v); if (q === "surf" && v > BORNES.surf[1]) info(`${BORNES.surf[1]} m² au maximum.`); e.target.value = nb2(valeur(q)); if (q === "surf") { const z = $('#faireQ [data-saisie="sol.l"]'); if (z) z.value = nb2(F.t.sol.l); } majPlein(); ($("#faireSoit") || {}).textContent = soit(); dessinerCarte(); });
  $("#faireQ").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.saisie) { e.preventDefault(); e.target.blur(); } });
  const BORNES = { surf: [1, 1000, 1], l: [0.5, 20, 0.25], w: [0.5, 3, 0.25] }, valeur = (q) => { const [k, c] = q.split("."); return c ? F.t[k][c] : F[q]; };
  function regler(q, v) { const [k, c] = q.split("."), [a, b, p] = BORNES[c || q]; v = Math.max(a, Math.min(k === "rond" || k === "carre" ? 3 : b, Math.round(v / p) * p)); if (!c) { F[q] = v; if (!F.longueur) F.t.sol.l = v > 400 ? 20 : v > 100 ? 10 : FORMES.sol[4]; } /* grande surface : des planches plus longues, tant qu'on n'a pas choisi */ else { if (k === "sol" && c === "l") F.longueur = true; F.t[k][c] = v; if (k === "rond" || k === "carre") F.t[k].w = v; } }
  const enGrand = () => F.ou === "neuf" && F.lieu === "tout" && !auCarre(); // jardin maraîcher : tout le terrain
  const auCarre = () => F.lieu === "carre" || !etat().terrain || etat().exemple, amen = () => F.amen[auCarre() ? "carre" : "mien"];
  // La serre et ses planches : deux de 3 × 1 m, ou une de 2 × 1 m pour un petit potager. Elles comptent dans la surface demandée.
  const serreDe = () => (F.ou !== "neuf" || enGrand() || !amen().has("serre") || F.surf < 3 ? null : F.surf >= 12 ? { l: 350, w: 300, cols: 12, dy: [-90, 90], m2: 6 } : { l: 250, w: 200, cols: 8, dy: [-30], m2: 2 });
  // Les planches (en carrés de 25 cm) pour arriver à la surface demandée : chaque forme choisie en a sa part, la dernière planche prend le reste.
  function decoupe() {
    const M = Object.keys(FORMES).filter((k) => F.formes.has(k)).map((k) => { const cols = Math.round(F.t[k].l * 4), rows = k === "rond" ? cols : Math.round(F.t[k].w * 4); return { k, cols, rows, aire: cm2({ cols, rows, rond: k === "rond" }), eu: 0 }; }), l = [];
    let reste = (F.surf - (serreDe()?.m2 || 0)) * 16; const mettre = (m, cols = m.cols) => { const a = cols === m.cols ? m.aire : cols * m.rows; l.push({ k: m.k, cols, rows: m.rows, aire: a }); m.eu += a; reste -= a; };
    while (l.length < 400) {
      M.sort((a, b) => a.eu - b.eu); const m = M.find((x) => x.aire <= reste + 0.01); if (m) { mettre(m); continue; }
      const c = M.find((x) => x.k !== "rond" && x.k !== "carre" && Math.round(reste / x.rows) >= 2); if (c) { mettre(c, Math.min(c.cols, Math.round(reste / c.rows))); break; }
      const p = M.reduce((a, b) => (b.aire < a.aire ? b : a)); if (!l.length || reste >= p.aire * 0.5) mettre(p); break;
    }
    const O = Object.keys(FORMES); return l.sort((a, b) => O.indexOf(a.k) - O.indexOf(b.k) || b.cols - a.cols);
  }
  function soit() {
    const V = serreDe(), D = decoupe(), G = {}, un = (k, n) => FORMES[k][n > 1 ? 2 : 1]; for (const x of D) { const c = `${x.k}|${x.cols}|${x.rows}`; G[c] = (G[c] || 0) + 1; }
    const T = Object.entries(G).map(([c, n]) => { const [k, a, b] = c.split("|"); return `${n > 1 ? n : k === "sol" ? "une" : "un"} ${un(k, n)} de ${k === "rond" ? nb2(a / 4) + " m" : `${nb2(a / 4)} × ${nb2(b / 4)} m`}`; }), m2 = D.reduce((a, x) => a + x.aire, 0) / 16 + (V?.m2 || 0), large = D.some((x) => x.rows > 5 || (x.k !== "carre" && x.k !== "rond" && x.rows > 4.8));
    return `Soit ${et(T)}${V ? `, plus ${V.dy.length > 1 ? "2 planches" : "une planche"} de ${nb2(V.cols / 4)} × 1 m sous la serre` : ""}.${Math.abs(m2 - F.surf) > 0.3 ? ` Total : ${fmt(m2, 1)} m².` : ""}${large ? " Au-delà de 1,20 m de large, le milieu est difficile à atteindre sans marcher dedans." : ""}`;
  }
  // Les éléments demandés, à leur taille, pas encore placés.
  function elements(t) {
    return [...amen()].filter((k) => AMENAGEMENTS[k][2]).flatMap((k) => AMENAGEMENTS[k][2].map(([type, l, w, aspect]) => {
      const E = ESPECES[aspect]; let o = { id: uid(), type, x: 0, y: 0, rot: 0, l: l || E?.d || E?.l, w: w || E?.d || E?.w, ...(aspect ? { aspect } : {}), k };
      if (type === "poulailler") o = { ...o, poules: 3, ...parcConseille(3, t || { l: 10000, w: 10000 }) }; return o;
    }));
  }
  const nue = ({ k, ...o }) => o;
  // Les planches de la serre se rangent dedans, dans son sens.
  function meubler(serre, dedans, V) { dedans.forEach((p, i) => { const q = serre.rot % 180 === 90; p.x = serre.x - (q ? V.dy[i] : 0); p.y = serre.y + (q ? 0 : V.dy[i]); p.rot = q ? 90 : 0; }); }
  /* Un jardin carré tout simple. En haut, ce qui est grand et fait de l'ombre : haie, arbres, serre, cabanon… ; en dessous, les planches bien rangées avec de quoi passer. */
  function jardinCarre(liste, dedans = [], V = null) {
    const l = Math.max(0, ...liste.map((p) => p.cols * 25)), w = Math.max(0, ...liste.map((p) => p.rows * 25)), N = liste.length, marge = 110, passe = 60, pareilles = liste.every((p, i) => p.rows === liste[0].rows && !p.rond === !liste[0].rond && (p.cols === liste[0].cols || i === N - 1));
    // Formes mélangées : on les range en lignes, l'une derrière l'autre.
    const lignes = (C) => { const L = []; for (const p of [...liste].sort((a, b) => b.rows - a.rows)) { const a = p.cols * 25; let e = L[L.length - 1]; if (!e || e.l + passe + a > C - 2 * marge) { e = { l: -passe, w: 0, p: [] }; L.push(e); } e.p.push(p); e.l += passe + a; e.w = Math.max(e.w, p.rows * 25); } return { L, h: L.reduce((a, x) => a + x.w + passe, -passe) }; };
    const E = elements(), haie = E.find((o) => o.type === "haie"), serre = V && { id: uid(), type: "serre", x: 0, y: 0, rot: 0, l: V.l, w: V.w }, H = haie ? 80 : 0, blocs = [...(serre ? [serre] : []), ...E.filter((o) => o !== haie)].sort((a, b) => b.w - a.w || b.l - a.l);
    // Range les éléments en lignes dans la largeur C ; renvoie les lignes et la hauteur prise.
    const etages = (C) => { const L = []; for (const o of blocs) { let e = L.find((x) => x.l + 80 + o.l <= C - 2 * marge); if (!e) { e = { l: -80, w: o.w, o: [] }; L.push(e); } e.o.push(o); e.l += 80 + o.l; } return { L, h: L.reduce((a, x) => a + x.w + 80, 0) }; };
    let B = null;
    for (let c = 1; c <= (pareilles ? Math.max(1, N) : 1); c++) {
      const g = c > 1 ? 100 : 0, r = Math.ceil(N / c), W = c * l + (c - 1) * g; let h = r * w + (r - 1) * passe, C = Math.max(500, Math.ceil((W + 2 * marge) / 50) * 50, ...blocs.map((o) => o.l + 2 * marge)), R;
      for (; C < 10000; C += 50) { R = etages(C); if (!pareilles) h = lignes(C).h; if (H + 60 + R.h + 40 + h + marge <= C) break; }
      if (!B || C < B.C) B = { c, r, g, W, h, C, R };
    }
    const C = B.C, haut = H + 60 + B.R.h + 40, x0 = (C - B.W) / 2, libre = Math.max(0, C - haut - marge - B.h), y0 = haut + libre / 2; let y = H + 60 + Math.min(60, libre / 4);
    for (const e of B.R.L) { const j = e.o.length > 1 ? Math.min(400, (C - 2 * marge - e.o.reduce((a, o) => a + o.l, 0)) / (e.o.length - 1)) : 0, tot = e.o.reduce((a, o) => a + o.l, 0) + j * (e.o.length - 1); let x = (C - tot) / 2; for (const o of e.o) { o.x = x + o.l / 2; o.y = y + e.w / 2; x += o.l + j; } y += e.w + 80; }
    if (haie) Object.assign(haie, { x: C / 2, y: H / 2, l: C, w: H });
    if (serre) meubler(serre, dedans, V);
    if (!pareilles) { let v = y0; for (const e of lignes(C).L) { let x = (C - e.l) / 2; for (const p of e.p) { p.x = x + (p.cols * 25) / 2; p.y = v + e.w / 2; p.rot = 0; x += p.cols * 25 + passe; } v += e.w + passe; } }
    else liste.forEach((p, i) => { p.x = x0 + (i % B.c) * (l + B.g) + (p.cols * 25) / 2; p.y = y0 + Math.floor(i / B.c) * (w + passe) + (p.rows * 25) / 2; p.rot = 0; });
    const allees = []; for (let k = 1; k < B.c; k++) allees.push({ id: uid(), type: "allee", x: x0 + k * (l + B.g) - B.g / 2, y: y0 + B.h / 2, rot: 90, l: B.h, w: 80, aspect: "gravier" });
    return { terrain: { l: C, w: C }, objets: [...allees, ...(serre ? [serre] : []), ...E.map(nue)] };
  }
  /* Un coin potager d'un seul tenant : au nord, ce qui est grand (haie, arbres, serre, cabanon…) ; en dessous, les planches en lignes, celles de même forme ensemble.
     Renvoie plusieurs façons de le ranger, de la mieux proportionnée à la moins bonne : { l, w, L: [[élément, x, y]] }. */
  function rangements(liste, E, serre) {
    const m = 50, haie = E.find((o) => o.type === "haie"), blocs = [...(serre ? [serre] : []), ...E.filter((o) => o !== haie)].sort((a, b) => b.w - a.w || b.l - a.l), genre = (p) => [p.rows, !!p.rond, !!p.bac, !!p.pieds].join();
    const P = [...liste].sort((a, b) => b.rows - a.rows || genre(a).localeCompare(genre(b)) || b.cols - a.cols), min = Math.max(200, ...blocs.map((o) => o.l), ...P.map((p) => p.cols * 25)), out = new Map();
    for (let C = min; C <= Math.max(min, 4000); C += 50) {
      const L = []; let y = m + (haie ? 140 : 0), large = 0, x = 0, h = 0, g = null, n = 0, avant = 0, seuls = 0; // seuls : planches seules sur leur ligne, sous une ligne pleine
      const ligne = (ecart) => { if (h) y += h + ecart; if (n === 1 && avant > 1) seuls++; avant = n; n = x = h = 0; }, mettre = (o, a, b, ecart, saut) => { if (x && x + a > C) ligne(saut); n++; L.push([o, m + x + a / 2, y + b / 2]); large = Math.max(large, x + a); x += a + ecart; h = Math.max(h, b); };
      for (const o of blocs) mettre(o, o.l, o.w, 100, 100); ligne(100);
      for (const p of P) { if (g !== null && g !== genre(p)) { ligne(70); avant = 0; } g = genre(p); mettre(p, p.cols * 25, p.rows * 25, 60, 60); } ligne(0);
      const l = large + 2 * m, w = y + m; if (haie) L.push([Object.assign(haie, { l: 500 }), l / 2, m + haie.w / 2]); if (!out.has(l + "x" + w)) out.set(l + "x" + w, { l, w, L, haie: haie && Math.max(200, large), note: l * w * (1 + Math.abs(Math.log(l / w / 1.4))) * (1 + seuls * 0.12) });
    }
    return [...out.values()].sort((a, b) => a.note - b.note).slice(0, 14);
  }
  // Où mettre ce coin potager : au plus près de l'endroit touché, sinon des planches déjà cultivées, sinon de la maison, sinon au milieu ; et toujours là où le soleil donne, loin de l'ombre de la maison et des arbres (demande de l'utilisateur, 2026-12-29).
  const centreDe = (c) => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
  /* Le soleil sur le plan : ce qui est posé fait de l'ombre (soleil.js). Gardé en mémoire tant que rien ne bouge. */
  let cleS = "", dejaS = null;
  function soleilIci() {
    const S = etat(), O = (S.objets || []).filter((o) => Number.isFinite(o.x) && SOLEIL.hauteur(o)), lat = S.lieu?.lat || 46.5, cle = JSON.stringify([S.terrain, S.nord, lat, O.map((o) => [o.type, o.x, o.y, o.l, o.w, o.rot, o.haut, o.mur, o.aspect, o.pts])]); if (cle === cleS) return dejaS;
    const tour = (o) => { const a = ((o.rot || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (o.pts || [[-o.l / 2, -o.w / 2], [o.l / 2, -o.w / 2], [o.l / 2, o.w / 2], [-o.l / 2, o.w / 2]]).map(([u, v]) => [o.x + u * c - v * s, o.y + u * s + v * c]); };
    dejaS = SOLEIL.carte({ terrain: S.terrain, nord: S.nord || 0, lat, obstacles: O.map((o) => (o.type === "arbre" || o.type === "arbuste" ? { rond: true, x: o.x, y: o.y, r: o.l / 2, h: SOLEIL.hauteur(o) } : { P: tour(o), h: SOLEIL.hauteur(o) })) }); cleS = cle; return dejaS;
  }
  // Où l'on ne peut pas cultiver : ce qui est posé, avec de quoi passer, à sa vraie forme (une allée en L ne prend pas tout son carré). Répond « ce rectangle est-il libre ? ».
  function placePrise(vides, sols) {
    const S = etat(), t = S.terrain, K = Math.max(25, Math.max(t.l, t.w) / 240), C = Math.ceil(t.l / K), R = Math.ceil(t.w / K), T = new Int32Array((C + 1) * (R + 1)), B = new Uint8Array(C * R);
    for (const o of [...(S.objets || []), ...(vides ? [] : S.planches)]) {
      if (!Number.isFinite(o.x) || o.type === "treillis") continue; const sol = ["allee", "terrasse", "revetement"].includes(o.type); if (o.type === "revetement" && ["herbe", "terre", "paillage", "paille"].includes(o.aspect)) continue; if (sol && !sols) continue;
      const m = (o.type === "maison" ? 200 : sol ? 30 : 70) + K / 2, c = jardin.cadreDe(o); for (let r = Math.max(0, Math.floor((c[1] - m) / K)); r < Math.min(R, (c[3] + m) / K); r++) for (let q = Math.max(0, Math.floor((c[0] - m) / K)); q < Math.min(C, (c[2] + m) / K); q++) if (!B[r * C + q] && jardin.contient(o, (q + 0.5) * K, (r + 0.5) * K, m)) B[r * C + q] = 1;
    }
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) T[(r + 1) * (C + 1) + q + 1] = B[r * C + q] + T[r * (C + 1) + q + 1] + T[(r + 1) * (C + 1) + q] - T[r * (C + 1) + q];
    return (x1, y1, x2, y2) => { const a = Math.max(0, Math.floor(x1 / K)), b = Math.max(0, Math.floor(y1 / K)), c = Math.min(C, Math.ceil(x2 / K)), d = Math.min(R, Math.ceil(y2 / K)); return T[d * (C + 1) + c] - T[b * (C + 1) + c] - T[d * (C + 1) + a] + T[b * (C + 1) + a] === 0; };
  }
  function placerCoin(R, vides) {
    const S = etat(), t = S.terrain, P = t.pts, nord = Number.isFinite(S.nord) ? S.nord : 0, q = (((Math.round(nord / 90) % 4) + 4) % 4), clair = F.point ? null : soleilIci();
    const maison = (S.objets || []).filter((o) => o.type === "maison").map(jardin.cadreDe)[0], miennes = vides ? [] : S.planches.filter((p) => Number.isFinite(p.x)), but = F.point || (miennes.length ? [0, 1].map((i) => miennes.reduce((s, p) => s + (i ? p.y : p.x), 0) / miennes.length) : maison ? centreDe(maison) : P ? milieuForme(P, t.l, t.w) : [t.l / 2, t.w / 2]);
    const pas = Math.max(25, Math.max(t.l, t.w) / 120);
    const chercher = (sols) => { let m = null; const libre = placePrise(vides, sols); R.forEach((r, i) => {
      const [L, W] = q % 2 ? [r.w, r.l] : [r.l, r.w]; if (L > t.l || W > t.w) return;
      const essai = (x, y) => {
        x = Math.max(L / 2, Math.min(t.l - L / 2, x)); y = Math.max(W / 2, Math.min(t.w - W / 2, y)); let c = Math.hypot(x - but[0], y - but[1]) + i * 40; if (m && c >= m.c) return;
        const x1 = x - L / 2, y1 = y - W / 2, x2 = x + L / 2, y2 = y + W / 2; if (!libre(x1, y1, x2, y2) || (P && !rectDansForme(P, x1, y1, x2, y2))) return;
        let h; if (clair) { h = clair.zone(x1, y1, x2, y2); c += Math.max(0, clair.max - 0.5 - h) * 700 + Math.max(0, 7 - h) * 900; if (m && c >= m.c) return; } // une heure de soleil vaut 7 m de marche, bien plus sous 7 h par jour
        m = { c, r, q, h, x: Math.round(x), y: Math.round(y), L, W };
      };
      essai(...but); for (let x = L / 2; x <= t.l - L / 2 + pas; x += pas) for (let y = W / 2; y <= t.w - W / 2 + pas; y += pas) essai(x, y);
    }); return m; };
    return chercher(true) || chercher(false); // un jardin tout en dur : des bacs posés dessus
  }
  /* Jardin maraîcher : tout le terrain en planches de même largeur, séparées de passe-pieds, par blocs séparés d'allées.
     Repères (75 cm de large, 10 à 30 m de long) : docs/SOURCES.md. Évite les bords, ce qui est posé et les endroits que l'on touche. */
  const GRAND = { passe: 52 /* 50 cm, même après arrondi */, allee: 300, serre: 120, bord: 200, touche: 1000, m2: 5000, nb: 250 };
  const rangDe = () => { const t = etat().terrain, m = Math.min(t.l, t.w); return F.rang || (m > 7000 ? 30 : m > 3500 ? 20 : 10); };
  function placeLibre(vides) { // le terrain en petits carrés : 1 = on peut y cultiver
    const S = etat(), t = S.terrain, P = t.pts || [[0, 0], [t.l, 0], [t.l, t.w], [0, t.w]], K = t.l * t.w > 5e7 ? 50 : 25, serre = F.place === "max", C = Math.ceil(t.l / K), R = Math.ceil(t.w / K), G = new Uint8Array(C * R);
    const O = [...(S.objets || []).filter((o) => !(o.type === "revetement" && o.aspect === "herbe")), ...(vides ? [] : S.planches)].filter((o) => Number.isFinite(o.x)).map((o) => { const a = (-(o.rot || 0) * Math.PI) / 180, l = o.cols ? o.cols * 25 : o.l, w = o.cols ? o.rows * 25 : o.w, m = serre ? (K === 25 ? 75 : 100) : o.type === "maison" ? 300 : 100; return { x: o.x, y: o.y, c: Math.cos(a), s: Math.sin(a), l: l / 2 + m, w: w / 2 + m, d: (Math.hypot(l, w) / 2 + m) ** 2 }; });
    const B = P.map((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1]; return [p[0], p[1], dx, dy, dx * dx + dy * dy || 1]; }), b2 = Math.min(serre ? 60 : GRAND.bord, Math.min(t.l, t.w) / 20) ** 2;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = (c + 0.5) * K, y = (r + 0.5) * K; if (!dansForme(P, x, y, 0)) continue;
      if (B.some(([a, b, dx, dy, n]) => { const k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / n)); return (x - a - k * dx) ** 2 + (y - b - k * dy) ** 2 < b2; })) continue;
      if (O.some((o) => { const u = x - o.x, v = y - o.y; return u * u + v * v < o.d && Math.abs(u * o.c - v * o.s) < o.l && Math.abs(u * o.s + v * o.c) < o.w; }) || F.libres.some(([a, b, c, d]) => x + K / 2 > a && x - K / 2 < c && y + K / 2 > b && y - K / 2 < d)) continue;
      G[r * C + c] = 1;
    }
    return { P, libre: (x, y) => x >= 0 && y >= 0 && x < C * K && y < R * K && G[Math.floor(y / K) * C + Math.floor(x / K)] === 1 };
  }
  /* Chaque bande du terrain reçoit une des formes choisies, à tour de rôle : une grande planche, ou des bacs à la suite.
     `serre` (« le plus possible ») : allées de 1,20 m, bords plus près, et un second passage remplit les vides qui restent. */
  let vuM = "", dejaM = null; // la carte et la proposition demandent le même calcul
  function maraicher(vides) {
    const S = etat(), cle = JSON.stringify([S.terrain, S.objets, vides ? 0 : S.planches.map((p) => [p.x, p.y, p.rot, p.cols, p.rows, p.rond]), F.libres, F.place, F.rang, F.large, [...F.formes], F.t]);
    if (cle !== vuM) { dejaM = calculerM(vides); vuM = cle; } return dejaM;
  }
  function calculerM(vides) {
    const t = etat().terrain, serre = F.place === "max", { P, libre } = placeLibre(vides), L = rangDe() * 100, tour = L + (serre ? GRAND.serre : GRAND.allee), ox = t.l / 2, oy = t.w / 2, demi = Math.hypot(t.l, t.w) / 2, grand = t.l * t.w > 5e7;
    const M = Object.keys(FORMES).filter((k) => F.formes.has(k)).map((k) => { const fixe = k === "carre" || k === "rond", cols = k === "sol" ? L / 25 : Math.round(F.t[k].l * 4), rows = k === "sol" ? F.large : fixe ? cols : Math.round(F.t[k].w * 4); return { k, cols, rows, rond: k === "rond" && cm2({ cols, rows, rond: true }) / 16, min: k === "sol" ? (serre ? 8 : 16) : fixe ? cols : Math.min(cols, 4) }; });
    // Les planches suivent un des grands côtés du terrain.
    const cotes = P.map((p, i) => { const q = P[(i + 1) % P.length]; return [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.round((((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI) % 90 + 90) % 90 * 10) / 10 % 90]; }).sort((a, b) => b[0] - a[0]), A = [...new Set(cotes.map((c) => c[1]))].slice(0, 3).flatMap((a) => [a, a + 90]);
    const essai = (rot, du, dv, dk, deja) => {
      const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), l = []; let aire = 0;
      // Second passage : les planches déjà là, dans ce repère, avec de quoi passer autour (les deux passages sont parallèles ou d'équerre).
      const Z = deja.map((p) => { const x = p.x - ox, y = p.y - oy, u = x * c + y * s, v = -x * s + y * c, d = Math.abs(Math.cos(a - (p.rot * Math.PI) / 180)) > 0.7, l = (d ? p.cols : p.rows) * 12.5 + GRAND.passe, w = (d ? p.rows : p.cols) * 12.5 + GRAND.passe; return [u - l, u + l, v - w, v + w]; });
      for (let u0 = -demi - du * tour; u0 < demi; u0 += tour) for (let v0 = -demi + dv * 175, n = dk; v0 < demi; n++) {
        const f = M[n % M.length], W = f.rows * 25, v = v0 + W / 2, R = Z.filter((z) => z[2] < v + W / 2 && z[3] > v - W / 2 && z[0] < u0 + L && z[1] > u0), E = []; for (let e = -W / 2 + 1; e < W / 2 - 1; e += 25) E.push(e); E.push(W / 2 - 1); v0 += W + GRAND.passe;
        let g = null; for (let u = u0; u <= u0 + L; u += 25) {
          let ok = u < u0 + L && !R.some((z) => z[0] < u + 25 && z[1] > u); for (const e of E) { if (!ok) break; ok = libre(ox + (u + 12) * c - (v + e) * s, oy + (u + 12) * s + (v + e) * c); }
          if (ok) { g ??= u; continue; } if (g === null) continue;
          for (let q = g; u - q >= f.min * 25; ) { const cols = Math.min(f.cols, Math.round((u - q) / 25)), m = q + cols * 12.5; l.push({ k: f.k, cols, rows: f.rows, x: Math.round(ox + m * c - v * s), y: Math.round(oy + m * s + v * c), rot: f.k === "rond" ? 0 : rot, aire: f.rond || (cols * f.rows) / 16 }); aire += l[l.length - 1].aire; q += Math.ceil((cols * 25 + GRAND.passe) / 25) * 25; }
          g = null; u += 50; // le bout de planche suivant laisse aussi de quoi passer
        }
      }
      return { l, aire, note: aire - l.length * (serre ? 0.15 : 0.5) };
    };
    const mieux = (A, nu, nv, deja) => { let m = null; for (const rot of A) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const e = essai(rot, i / nu, j / nv, j % M.length, deja); if (e.l.length && (!m || e.note > m.note)) m = e; } return m; };
    const m = mieux(A, 4, grand ? 2 : 4, []); if (!m) return null;
    if (serre && m.l.length < GRAND.nb && m.aire < GRAND.m2) { const a = m.l.find((p) => p.k !== "rond")?.rot || 0; for (const b of [a, a + 90]) { const e = mieux([b], 4, grand ? 2 : 4, m.l); if (e) { m.l.push(...e.l); m.aire += e.aire; } } }
    const total = m.aire; let a = 0; m.l = m.l.filter((p) => a + p.aire <= GRAND.m2 && (a += p.aire)).slice(0, GRAND.nb); m.aire = m.l.reduce((s, p) => s + p.aire, 0); m.reste = total - m.aire; return m;
  }
  const enClair = (l) => et(Object.keys(FORMES).map((k) => { const n = l.filter((p) => p.k === k).length; return n && `${n} ${FORMES[k][n > 1 ? 2 : 1]}`; }).filter(Boolean));
  // Un légume par demi-planche (ou par petit bac), en parts égales à ce qu'on en mange ; les morceaux d'un même légume se suivent.
  function culturesEnGrand(liste, ids) {
    const U = liste.flatMap((p, i) => (p.cols >= 12 ? [[i, 0], [i, 1]] : [[i, -1]])), poids = (id) => { const c = CULTURE[id], n = PAR_PERSONNE[idb(id)] || 0.5; return c.place ? (n * c.place[0] * c.place[1]) / 16 : n; }, N = U.length, tri = [...ids].sort((a, b) => poids(b) - poids(a)).slice(0, N), tot = tri.reduce((s, id) => s + poids(id), 0);
    const parts = tri.map((id) => ({ id, v: (poids(id) / tot) * N })).map((x) => ({ ...x, n: Math.max(1, Math.floor(x.v)) })); let d = N - parts.reduce((s, x) => s + x.n, 0);
    while (d) { const x = d > 0 ? parts.reduce((a, b) => (b.v - b.n > a.v - a.n ? b : a)) : parts.filter((y) => y.n > 1).reduce((a, b) => (b.v - b.n < a.v - a.n ? b : a)); x.n += Math.sign(d); d -= Math.sign(d); }
    const ordre = [], reste = [...parts], mal = (a, b) => (CULTURE[a].ennemis || []).includes(idb(b)) || (CULTURE[b].ennemis || []).includes(idb(a)); while (reste.length) { const der = ordre[ordre.length - 1]; let i = der ? reste.findIndex((x) => !mal(der.id, x.id)) : 0; if (i < 0) i = 0; ordre.push(...reste.splice(i, 1)); } // pas de mauvais voisins côte à côte
    const file = ordre.flatMap((x) => Array(x.n).fill(x.id)), connu = {};
    // Une courgette ne tient pas dans un petit bac : elle échange sa place, sinon le bac reçoit un légume à sa taille.
    const tient = (id, [i, m]) => { const p = liste[i], C = m < 0 ? p.cols : Math.floor(p.cols / 2); return (connu[`${id},${C},${p.rows},${!!p.rond}`] ??= Object.keys(rangeur.remplir({ ...p, cols: C }, [{ id, n: 1 }], 0).cases).length > 0); };
    for (let i = 0; i < N; i++) if (!tient(file[i], U[i])) { const j = file.findIndex((id, j) => tient(id, U[i]) && tient(file[i], U[j])); if (j >= 0) [file[i], file[j]] = [file[j], file[i]]; else file[i] = tri.find((id) => tient(id, U[i])) || file[i]; }
    const n = (id, p, C) => { const [w, h] = rangeur.forme(CULTURE[id], p); return { id, w, n: Math.floor(C / w) * Math.floor(p.rows / h) }; }; let u = 0;
    const cases = liste.map((p) => { const a = file[u++]; if (p.cols < 12) return rangeur.remplir(p, [n(a, p, p.cols)], 0).cases; const b = file[u++]; if (a === b) return rangeur.remplir(p, [n(a, p, p.cols)], 0).cases; return rangeur.remplir(p, [n(a, p, Math.floor(p.cols / 2)), n(b, p, p.cols - Math.ceil(p.cols / 2))], 0).cases; }), mis = new Set(cases.flatMap((x) => Object.values(x)));
    return { cases, sans: ids.filter((id) => !mis.has(id)) };
  }
  // Le coin potager entier, ou sans ses plus grands aménagements s'il ne tient pas. Rien si même les planches ne tiennent pas ensemble.
  function coinPotager(liste, V, vides) {
    let E = elements(etat().terrain); const serre = V && { id: uid(), type: "serre", x: 0, y: 0, rot: 0, l: V.l, w: V.w }, rate = [];
    for (;;) {
      const m = placerCoin(rangements(liste, E, serre), vides); if (m) return { ...m, serre, rate };
      if (!E.length) return null; const g = E.reduce((a, b) => (b.l * b.w > a.l * a.w ? b : a)); rate.push(g.k); E = E.filter((o) => o !== g);
    }
  }
  // Sur le terrain de l'utilisateur : tout ensemble si possible ; sinon chaque élément à sa place logique, sans rien recouvrir. Renvoie ce qui est posé et ce qui ne tient pas.
  function surMonTerrain(liste, dedans, V, vides) {
    const G = coinPotager(liste, V, vides);
    if (G) {
      const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][G.q], plus = [];
      for (const [o, x, y] of G.r.L) { const u = x - G.r.l / 2, v = y - G.r.w / 2; o.x = Math.round(G.x + u * c - v * s); o.y = Math.round(G.y + u * s + v * c); o.rot = o.cols ? (o.rond ? 0 : (G.q % 2) * 90) : G.q * 90; if (o.type === "haie") o.l = G.r.haie; if (!o.cols) plus.push(nue(o)); }
      if (G.serre) meubler(plus.find((o) => o.id === G.serre.id), dedans, V);
      const mis = new Set(G.r.L.map(([o]) => o.k)); return { ok: [...dedans, ...liste], plus, rate: [...new Set(G.rate)].filter((k) => !mis.has(k)), zone: zoneDe(G), soleil: G.h };
    }
    const S = etat(), E = { ...S, planches: vides ? [] : [...S.planches], objets: [...(S.objets || [])] }, plus = [], rate = new Set(), mis = new Set(); let ok = [];
    avecEtat(E, () => {
      const poser = (o) => { if (!jardin.poserObjet(o)) return false; const n = nue(o); E.objets.push(n); plus.push(n); return true; };
      if (V) { const s = { id: uid(), type: "serre", x: 0, y: 0, rot: 0, l: V.l, w: V.w }; if (poser(s)) { meubler(plus[plus.length - 1], dedans, V); E.planches.push(...dedans); ok.push(...dedans); } else rate.add("serre"); }
      const p = jardin.placer(liste); E.planches.push(...p); ok = [...ok, ...p];
      for (const o of elements(S.terrain)) if (poser(o)) mis.add(o.k); else rate.add(o.k);
    });
    return { ok, plus, rate: [...rate].filter((k) => !mis.has(k)) };
  }
  // Ce qu'on montre de près : le coin potager, et un peu de ce qu'il y a autour. Rien si c'est presque tout le terrain.
  function zoneDe(G) { const t = etat().terrain, e = 300, x = Math.max(0, G.x - G.L / 2 - e), y = Math.max(0, G.y - G.W / 2 - e), l = Math.min(t.l, G.x + G.L / 2 + e) - x, w = Math.min(t.w, G.y + G.W / 2 + e) - y; return l * w < t.l * t.w * 0.6 ? { x, y, l, w } : null; }
  /* Le petit plan où l'on touche l'endroit voulu : le terrain, sa photo s'il y en a une, et le coin potager à sa vraie taille. */
  let carte = null, attente = 0;
  function dessinerCarte() {
    const c = $("#faireCarte"); if (!c) return; const S = etat(), t = S.terrain, vides = S.planches.every((p) => !casesValides(p).length), vu = { ...S, planches: vides ? [] : S.planches };
    clearTimeout(attente); if (avecEtat(vu, jardin.attendPhoto) && dessinerCarte.essais++ < 12) attente = setTimeout(dessinerCarte, 250);
    carte = avecEtat(vu, () => jardin.image(900, Math.min(1000, Math.round((900 * t.w) / t.l)), null, { photo: true })); c.width = carte.width; c.height = carte.height; const g = c.getContext("2d"); g.drawImage(carte, 0, 0);
    if (enGrand()) {
      const M = maraicher(vides), e = c.width / 640; g.fillStyle = "rgba(255,216,77,.6)"; g.strokeStyle = "#5b4a00"; g.lineWidth = 0.7 * e;
      for (const p of M?.l || []) { const a = (p.rot * Math.PI) / 180, u = p.cols * 12.5, v = p.rows * 12.5; g.beginPath(); if (p.k === "rond") { const [x, y] = carte.de(p.x, p.y); g.arc(x, y, carte.de(p.x + u, p.y)[0] - x, 0, 7); } else for (const [i, j] of [[-u, -v], [u, -v], [u, v], [-u, v]]) g.lineTo(...carte.de(p.x + i * Math.cos(a) - j * Math.sin(a), p.y + i * Math.sin(a) + j * Math.cos(a))); g.closePath(); g.fill(); g.stroke(); }
      for (const z of F.libres) peindreZone(g, z, e);
      $("#faireCarteTxt").textContent = !M ? "Pas la place ici. Essayez des bacs plus petits, ou « Mon terrain »." : `En jaune : ${enClair(M.l)}, ${fmt(M.aire)} m² cultivés.${M.reste > 20 ? ` L'application s'arrête là : ${fmt(GRAND.m2)} m² et ${GRAND.nb} planches ou bacs au maximum par potager.` : ""} ${F.libres.length ? "Touchez une zone blanche pour la remettre en culture, ou tracez-en une autre." : "Pour laisser un endroit libre, une maison par exemple\u00a0: restez appuyé sur le plan et glissez."}`; return;
    }
    const G = coinPotager(decoupe().map((x) => ({ cols: x.cols, rows: x.rows, ...(x.k === "rond" ? { rond: true } : {}), ...(x.k === "sol" ? {} : { bac: true }), ...(x.k === "haut" ? { pieds: true } : {}) })), serreDe(), vides), e = c.width / 640;
    if (G) { const [x1, y1] = carte.de(G.x - G.L / 2, G.y - G.W / 2), [x2, y2] = carte.de(G.x + G.L / 2, G.y + G.W / 2); g.fillStyle = "rgba(255,216,77,.45)"; g.fillRect(x1, y1, x2 - x1, y2 - y1); g.lineWidth = 4 * e; g.strokeStyle = "#1f4d2b"; g.strokeRect(x1, y1, x2 - x1, y2 - y1); g.lineWidth = 2 * e; g.strokeStyle = "#ffd84d"; g.strokeRect(x1, y1, x2 - x1, y2 - y1); }
    const maison = (S.objets || []).some((o) => o.type === "maison"); $("#faireCarteTxt").textContent = !G ? "Pas la place pour tout garder ensemble : chaque chose ira où elle tient. Essayez une surface plus petite." : F.point ? `En jaune, votre potager : ${nb2(Math.round(G.L / 10) / 10)} × ${nb2(Math.round(G.W / 10) / 10)} m. Touchez ailleurs pour le déplacer.` : maison ? "En jaune, votre potager, près de la maison. Touchez le plan pour le mettre ailleurs." : "En jaune, votre potager. Touchez l'endroit voulu, par exemple près de votre maison.";
  }
  dessinerCarte.essais = 0;
  /* « Tout le terrain » : une zone à laisser libre, [x1, y1, x2, y2] en cm. On reste appuyé et on glisse ; toucher une zone l'enlève. */
  function peindreZone(g, z, e, mesure) {
    const [x1, y1] = carte.de(z[0], z[1]), [x2, y2] = carte.de(z[2], z[3]), l = x2 - x1, w = y2 - y1, x = x1 + l / 2, y = y1 + w / 2; g.save(); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x1, y1, l, w);
    for (const [c, n, d] of [["#1f4d2b", 5, []], ["#fff", 2.5, [9 * e, 5 * e]]]) { g.strokeStyle = c; g.lineWidth = n * e; g.setLineDash(d); g.strokeRect(x1, y1, l, w); } g.setLineDash([]);
    if (mesure) { const m = `${nb2(Math.round((z[2] - z[0]) / 10) / 10)} × ${nb2(Math.round((z[3] - z[1]) / 10) / 10)} m`, k = Math.max(15 * e, (14 * g.canvas.width) / ($("#faireCarte").clientWidth || 640)); g.font = `600 ${k}px Outfit, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const L = g.measureText(m).width + k, X = Math.max(L / 2 + 4, Math.min(g.canvas.width - L / 2 - 4, x)), Y = y1 > k * 2.4 ? y1 - k * 1.3 : Math.min(g.canvas.height - k, y2 + k * 1.3); g.fillStyle = "#1f4d2b"; g.fillRect(X - L / 2, Y - k * 0.85, L, k * 1.7); g.fillStyle = "#fff"; g.fillText(m, X, Y); }
    else { const k = Math.min(9 * e, Math.abs(l) / 4, Math.abs(w) / 4); for (const [c, n] of [["#1f4d2b", 5], ["#fff", 2.5]]) { g.strokeStyle = c; g.lineWidth = n * e; g.lineCap = "round"; g.beginPath(); g.moveTo(x - k, y - k); g.lineTo(x + k, y + k); g.moveTo(x + k, y - k); g.lineTo(x - k, y + k); g.stroke(); } } g.restore();
  }
  const surCarte = (e) => { const r = $("#faireCarte").getBoundingClientRect(), t = etat().terrain, [x, y] = carte.vers(((e.clientX - r.left) / r.width) * carte.width, ((e.clientY - r.top) / r.height) * carte.height); return [Math.max(0, Math.min(t.l, x)), Math.max(0, Math.min(t.w, y))]; };
  function toucherCarte(q) {
    if (!enGrand()) F.point = q; else { const i = F.libres.findLastIndex((z) => q[0] >= z[0] && q[0] <= z[2] && q[1] >= z[1] && q[1] <= z[3]), t = etat().terrain, m = Math.min(GRAND.touche, Math.min(t.l, t.w) / 4) / 2; if (i < 0) F.libres.push([Math.max(0, q[0] - m), Math.max(0, q[1] - m), Math.min(t.l, q[0] + m), Math.min(t.w, q[1] + m)]); else F.libres.splice(i, 1); }
    dessinerCarte();
  }
  let trace = null, finTrace = -1e9;
  const zoneTracee = () => { const [a, b] = trace.q, [c, d] = trace.fin; return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; };
  function montrerTrace() { const c = $("#faireCarte"), g = c?.getContext("2d"); if (!g || !trace) return; g.drawImage(trace.fond, 0, 0); peindreZone(g, zoneTracee(), c.width / 640, true); }
  function commencerTrace() { if (!trace) return; const c = $("#faireCarte"), f = document.createElement("canvas"); clearTimeout(attente); f.width = c.width; f.height = c.height; f.getContext("2d").drawImage(c, 0, 0); trace.fond = f; trace.actif = true; c.classList.add("trace"); if (trace.doigt) navigator.vibrate?.(12); montrerTrace(); }
  function finirTrace(garde) {
    if (!trace) return; clearTimeout(trace.minuteur); const { actif, bouge, q } = trace, z = zoneTracee(); trace = null; $("#faireCarte")?.classList.remove("trace"); if (!actif) return; finTrace = performance.now();
    if (garde && !bouge) { toucherCarte(q); finTrace = performance.now(); return; } if (garde && z[2] - z[0] >= 50 && z[3] - z[1] >= 50) F.libres.push(z); dessinerCarte(); finTrace = performance.now(); // compté après le calcul, qui peut être long sur un grand terrain
  }
  $("#faireQ").addEventListener("pointerdown", (e) => {
    if (trace) return finirTrace(false); if (e.target.id !== "faireCarte" || !carte || !enGrand() || e.button > 0) return; const q = surCarte(e), doigt = e.pointerType !== "mouse"; trace = { id: e.pointerId, q, fin: q, x: e.clientX, y: e.clientY, doigt };
    if (doigt) trace.minuteur = setTimeout(commencerTrace, 260); try { e.target.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ }
  });
  window.addEventListener("pointermove", (e) => {
    if (!trace || e.pointerId !== trace.id) return; const loin = Math.hypot(e.clientX - trace.x, e.clientY - trace.y) > (trace.doigt ? 8 : 4);
    if (!trace.actif) { if (!loin) return; if (trace.doigt) return finirTrace(false); commencerTrace(); } // au doigt, un glissé rapide fait défiler la page
    trace.bouge ||= loin; trace.fin = surCarte(e); montrerTrace();
  });
  window.addEventListener("pointerup", (e) => { if (trace && e.pointerId === trace.id) finirTrace(true); }); window.addEventListener("pointercancel", () => finirTrace(false));
  $("#faireQ").addEventListener("touchmove", (e) => { if (trace?.actif && e.cancelable) e.preventDefault(); }, { passive: false });
  $("#faireQ").addEventListener("contextmenu", (e) => { if (e.target.id === "faireCarte") e.preventDefault(); });
  window.addEventListener("click", (e) => { if (performance.now() - finTrace < 350) { finTrace = -1e9; e.stopPropagation(); e.preventDefault(); } }, true); // le clic qui suit un tracé ne compte pas
  $("#faireQ").addEventListener("click", (e) => { if (e.target.id === "faireCarte" && carte) toucherCarte(surCarte(e)); });
  /* Le jardin proposé, mois par mois */
  let vueJ = null, moisJ = 6, minuterie = 0;
  const arreter = () => { clearInterval(minuterie); minuterie = 0; $("#faireJouer").textContent = "▶"; $("#faireJouer").setAttribute("aria-label", "Faire défiler les mois"); };
  function montrerMois(m) {
    moisJ = (m + 12) % 12; $("#faireCurseur").value = moisJ; const n = MOIS_LONG[moisJ], N = n[0].toUpperCase() + n.slice(1), G = avecEtat(vueJ, () => gestes(compo.liste, moisJ)), c = $("#faireVue"); peindreVue();
    $("#faireMoisNom").textContent = compo.debut ? `${N} ${avecEtat(vueJ, anPlan)}` : N; $("#faireCurseur").setAttribute("aria-valuetext", n); c.setAttribute("aria-label", `Votre jardin en ${n}`);
    $("#faireActions").innerHTML = [["À récolter", G.recolter], ["À planter", G.planter], ["À semer en place", G.semer], ["À semer au chaud", G.chaud]].filter((x) => x[1].length).map(([a, l]) => `<p><b>${a} :</b> ${esc(et(l))}</p>`).join("") || "<p>Rien à semer ni à récolter ce mois-ci.</p>";
  }
  /* L'image de la proposition se regarde de près : boutons, molette, deux doigts, et on la glisse. Z : le morceau de terrain montré, toujours dans les mêmes proportions. */
  let Z = null, tirage = 0;
  function cadrer(z) {
    const t = vueJ.terrain, A = compo.zone ? Math.max(0.9, Math.min(1.7, compo.zone.l / compo.zone.w)) : t.l / t.w, max = Math.max(t.l, t.w * A), l = Math.max(Math.min(300, max), Math.min(max, z ? Math.max(z.l, z.w * A) : max)), w = l / A;
    const b = (c, d, T) => (d >= T ? T / 2 : Math.max(d / 2, Math.min(T - d / 2, c))); Z = { l, w, x: b(z ? z.x + z.l / 2 : 0, l, t.l) - l / 2, y: b(z ? z.y + z.w / 2 : 0, w, t.w) - w / 2, max };
  }
  const deLoin = () => Z.l > Z.max * 0.98;
  function peindreVue() {
    tirage = 0; if (!compo || !Z) return; const i = avecEtat(vueJ, () => jardin.image(1000, Math.min(1400, Math.round((1000 * Z.w) / Z.l)), moisJ, { zone: Z, photo: !compo.carre })), c = $("#faireVue"); if (c.width !== i.width || c.height !== i.height) { c.width = i.width; c.height = i.height; } c.getContext("2d").drawImage(i, 0, 0);
    $("#faireLoin").hidden = !compo.zone && deLoin(); $("#faireLoin").textContent = compo.zone && deLoin() ? "Voir le potager de près" : compo.zone ? "Voir tout le terrain" : "Voir tout le jardin"; $("#faireMoins").disabled = deLoin();
  }
  const repeindre = () => { if (!tirage) tirage = requestAnimationFrame(peindreVue); };
  function zoomerVue(f, u = 0.5, v = 0.5) { if (!Z) return; const x = Z.x + Z.l * u, y = Z.y + Z.w * v, l = Math.max(Math.min(300, Z.max), Math.min(Z.max, Z.l / f)), w = (l * Z.w) / Z.l; cadrer({ x: x - l * u, y: y - w * v, l, w }); repeindre(); }
  $("#fairePlus").onclick = () => zoomerVue(1.6); $("#faireMoins").onclick = () => zoomerVue(1 / 1.6);
  $("#faireLoin").onclick = () => { cadrer(deLoin() ? compo.zone : null); peindreVue(); };
  {
    const c = $("#faireVue"), D = new Map(), ou = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, m = (L, i) => L.reduce((s, q) => s + q[i], 0) / L.length, d = (L) => Math.hypot((L[0][0] - L[1][0]) * Z.l, (L[0][1] - L[1][1]) * Z.w) || 1;
    c.addEventListener("wheel", (e) => { if (!Z || (e.deltaY > 0 && deLoin())) return; e.preventDefault(); zoomerVue(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), ...ou(e)); }, { passive: false });
    c.addEventListener("pointerdown", (e) => { if (e.button > 0) return; try { c.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } D.set(e.pointerId, ou(e)); });
    c.addEventListener("pointermove", (e) => {
      if (!D.has(e.pointerId) || !Z) return; const A = [...D.values()], f = [...D.keys()].length === 2; D.set(e.pointerId, ou(e)); const B = [...D.values()];
      cadrer({ ...Z, x: Z.x - (m(B, 0) - m(A, 0)) * Z.l, y: Z.y - (m(B, 1) - m(A, 1)) * Z.w }); if (f) zoomerVue(d(B) / d(A), m(B, 0), m(B, 1)); else repeindre();
    });
    for (const x of ["pointerup", "pointercancel"]) c.addEventListener(x, (e) => D.delete(e.pointerId));
  }
  $("#faireCurseur").addEventListener("input", (e) => { arreter(); montrerMois(+e.target.value); });
  $("#faireJouer").onclick = () => { if (minuterie) return arreter(); $("#faireJouer").textContent = "❚❚"; $("#faireJouer").setAttribute("aria-label", "Arrêter"); montrerMois(moisJ + 1); minuterie = setInterval(() => (compo && $("#faireDlg").open ? montrerMois(moisJ + 1) : arreter()), 1100); };
  $("#faireDlg").addEventListener("close", arreter);
  // Les quantités : par personne, resserrées ou élargies pour tenir dans la place libre.
  const enTropPour = (libres, total) => F.ou === "neuf" && libres > total(1) * 1.7;
  function quantites(libres, tard) {
    let ids = CULTURES.filter((c) => F.gouts.has(c.id) && !tard.includes(c.id)).map((c) => (F.grimpe && CULTURE[c.id + "-v"] ? c.id + "-v" : c.id)); const sans = [];
    const un = (id) => (CULTURE[id].place ? CULTURE[id].place[0] * CULTURE[id].place[1] : 4), nb = (id, f) => Math.max(1, Math.round(PAR_PERSONNE[idb(id)] * F.n * f * (!CULTURE[id].place ? 4 : un(id) === 2 ? 8 : 1))); // PAR_PERSONNE est en m² pour les petits légumes
    const total = (f) => ids.reduce((a, id) => a + un(id) * nb(id, f), 0), max = libres * 0.94;
    while (ids.length > 1 && total(0) > max) { const g = ids.reduce((a, b) => (un(b) > un(a) ? b : a)); sans.push(g); ids = ids.filter((x) => x !== g); } // le plus encombrant d'abord
    let a = 0, b = F.plein && enTropPour(libres, total) ? max / total(1) * 1.2 : 1.6; if (total(b) > max) for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (total(m) > max) b = m; else a = m; } else a = b;
    const lots = []; for (const id of ids) { let n = nb(id, a); const paquet = Math.max(1, Math.floor(32 / un(id))); while (n > 0) { lots.push({ id, n: Math.min(n, paquet) }); n -= paquet; } }
    return { lots, sans, part: a, ideal: Math.ceil(total(1) / 0.94 / 16) };
  }
  // Un potager existe déjà : on propose d'en faire un autre à côté.
  function ouGarder() {
    $("#faireDans").innerHTML = compo?.choix ? `<h3>Où le garder ?</h3>${segs("dans", [["neuf", "Nouveau potager"], ["actuel", compo.carre || (compo.neuves && compo.vides) ? "Remplacer l'actuel" : "Potager actuel"]], F.dans)}${F.dans === "neuf" ? `<p class="note">« ${esc(potagers.nomDe(etat()))} » reste comme il est. Vous passerez de l'un à l'autre en touchant son nom, en haut.</p>` : ""}` : "";
    $("#faireOk").textContent = compo?.choix && F.dans === "neuf" ? "Créer ce potager" : "Garder ce potager";
  }
  $("#faireDans").addEventListener("click", (e) => { const v = e.target.closest("[data-v]")?.dataset.v; if (v) { F.voulu = v === "neuf"; F.dans = v; ouGarder(); } });
  // Rien à récolter la première année : pas proposé, sauf l'ail et le fraisier, qui se plantent pour l'année d'après.
  const sansRecolte = (c, serre) => tropTard(c, serre) || (!part(c, serre) && !["ail", "fraisier"].includes(c.idb));
  async function composer() {
    const S = etat(); if (!F.gouts.size) return info("Choisissez au moins un légume.");
    let planches, neuves = false, note = "", carre = null, plus = [], rates = "", zone = null, soleil = 0, grand = null; arreter();
    if (F.ou === "la") planches = S.planches.map((p) => ({ p, passe: passe(p, anPlan()), fixes: F.garder ? Object.fromEntries(casesValides(p)) : {} }));
    else if (enGrand()) {
      neuves = true; const vides = S.exemple || S.planches.every((p) => !casesValides(p).length); grand = maraicher(vides); if (!grand) return info("Pas la place ici. Essayez des bacs plus petits."); const prises = new Set(vides ? [] : S.planches.map((p) => p.nom)), rang = { Planche: 0, Bac: 0 }, nomme = (m) => { let x; do x = `${m} ${++rang[m]}`; while (prises.has(x)); return x; };
      const sol = F.tech === "lasagne" ? () => ({ sol: { type: "lasagne", couches: COUCHES_LASAGNE.map(([m, e]) => ({ m, ...(e ? { e } : {}) })), apports: [] } }) : () => ({});
      planches = grand.l.map(({ k, aire, ...p }) => ({ p: { id: uid(), nom: nomme(k === "sol" ? "Planche" : "Bac"), ...p, cases: {}, ...(k === "rond" ? { rond: true } : k === "sol" ? {} : { bac: true }), ...(k === "haut" ? { pieds: true } : sol()) }, passe: [], fixes: {} })); planches.vides = vides;
      const X = grand.l.map((p) => p.x), Y = grand.l.map((p) => p.y), x1 = Math.min(...X) - 1500, x2 = Math.max(...X) + 1500, y1 = Math.min(...Y) - 1500, y2 = Math.max(...Y) + 1500; zone = zoneDe({ x: (x1 + x2) / 2, y: (y1 + y2) / 2, L: x2 - x1, W: y2 - y1 });
    } else {
      neuves = true; const C = auCarre(), V = serreDe(), vides = C || S.exemple || S.planches.every((p) => !casesValides(p).length), l = [];
      const sol = F.tech === "lasagne" ? () => ({ sol: { type: "lasagne", couches: COUCHES_LASAGNE.map(([m, e]) => ({ m, ...(e ? { e } : {}) })), apports: [] } }) : () => ({});
      for (const x of decoupe()) l.push({ id: uid(), nom: nomLibre(x.k === "sol" ? "Planche" : "Bac", [...(vides ? [] : S.planches), ...l]), cols: x.cols, rows: x.rows, cases: {}, ...(x.k === "rond" ? { rond: true } : x.k === "sol" ? {} : { bac: true }), ...(x.k === "haut" ? { pieds: true } : sol()) });
      const dedans = []; if (V) for (const _ of V.dy) dedans.push({ id: uid(), nom: nomLibre("Planche", [...(vides ? [] : S.planches), ...l, ...dedans]), cols: V.cols, rows: 4, cases: {}, serre: true, abri: true, ...sol() });
      let ok = [...l, ...dedans]; if (C) carre = jardinCarre(l, dedans, V); else { const m = surMonTerrain(l, dedans, V, vides); ok = m.ok; plus = m.plus; zone = m.zone || null; soleil = m.soleil; l.push(...dedans); if (m.rate.length) rates = `Pas la place sur votre terrain pour : ${et(m.rate.map((k) => AMENAGEMENTS[k][0].toLowerCase()))}.`; } if (!ok.length) return info("Plus de place sur votre terrain pour une nouvelle planche.");
      if (ok.length < l.length) note = `Votre terrain n'a la place que pour ${fmt(ok.reduce((a, p) => a + p.cols * p.rows, 0) / 16)} m² de plus, en gardant de quoi passer.`;
      planches = ok.map((p) => ({ p, passe: [], fixes: {} })); planches.vides = vides;
    }
    const libres = planches.reduce((a, x) => a + cm2(x.p) - Object.keys(x.fixes).length, 0); if (libres < 16) return info("Vos planches sont déjà pleines : choisissez « Tout refaire » ou de nouvelles planches.");
    const D = { ...S, debut: F.debut || undefined }, tard = avecEtat(D, () => CULTURES.filter((c) => F.gouts.has(c.id) && sansRecolte(c) && (!serreDe() || sansRecolte(c, true))).map((c) => c.id)), anD = avecEtat(D, anPlan); if (tard.length === F.gouts.size) return info(`Trop tard en ${anD} pour ces légumes : choisissez-en d'autres, ou changez le démarrage.`);
    const K = grand && culturesEnGrand(planches.map((x) => x.p), CULTURES.filter((c) => F.gouts.has(c.id) && !tard.includes(c.id)).map((c) => c.id)), Q = K ? { sans: K.sans, part: 1 } : quantites(libres, tard), r = K ? { planches: K.cases, manque: [] } : rangeur.composer(planches, Q.lots, graine()), poses = new Set(r.planches.flatMap((c) => Object.values(c)));
    if (!neuves && !S.terrain) carre = {};
    const enPlace = [...new Set(r.planches.flatMap((c) => Object.values(c)))].filter((id) => CULTURE[id].sd && !CULTURE[id].pl); compo = { carre, plus, zone, soleil, conseil: neuves ? TECHNIQUES[F.tech][2] : "", neuves, vides: planches.vides, liste: planches.map((x, i) => ({ ...x.p, cases: r.planches[i] })) };
    if (carre && !carre.terrain) compo.carre = jardinCarre(compo.liste);
    const pleinS = !S.exemple && S.planches.some((p) => casesValides(p).length); compo.choix = pleinS; F.dans = !pleinS ? "actuel" : compo.auto = neuves && carre ? "neuf" : "actuel"; if (F.voulu && pleinS) F.dans = "neuf";
    const base = compo.vides || !neuves ? [] : S.planches; compo.debut = F.debut; vueJ = compo.carre ? { ...D, nord: undefined, ...compo.carre, planches: compo.liste } : { ...D, objets: [...(S.objets || []), ...plus], planches: [...base, ...compo.liste] };
    const B = avecEtat(D, () => bilan(compo.liste)), x0 = F.debut ? avecEtat(D, () => posDebut(anD)) : -1; if (x0 > 0 && moisJ < x0) moisJ = Math.min(11, x0); const rien = [...new Set([...Q.sans, ...r.manque.map((m) => m.id).filter((id) => !poses.has(id))])], sousAbri = [...new Set(compo.liste.flatMap((p) => Object.values(p.cases).filter((id) => abri(CULTURE[id], p.serre)).map(nom)))], vide = B.total - B.surf;
    dessinerFaire();
    $("#faireAvis").innerHTML = `<p class="avis-suite bien"><b>Environ ${fmt(B.kg)} kg de légumes</b> ${x0 > 0 ? `en ${anD}, première année` : "dans l'année"}${grand ? "" : `, soit ${fmt(B.kg / F.n)} kg par personne`} et ${fmt(B.eur)} € au ${grand ? "prix du " : ""}marché.</p>` +
      [tard.length && `Avec un démarrage en ${debutLong(F.debut)}, c'est trop tard en ${anD} pour : ${et(tard.map(nom))}. Vous pourrez les ajouter pour ${anD + 1}.`, note, rates, grand && `${enClair(grand.l)}, ${fmt(grand.aire)} m² cultivés. Chaque légume a sa place, les mêmes à côté les uns des autres. Estimation à partir de rendements de potager : le vrai chiffre dépend beaucoup du sol et du travail.`, compo.conseil, neuves && F.tech === "lasagne" && enPlace.length && `La première année, une lasagne va mal aux graines semées directement (${et(enPlace.slice(0, 4).map(nom))}) : semez-les dans une bande de terreau fin.`, carre && neuves && (amen().has("arbres") || amen().has("haie") || amen().has("serre")) && "Ce qui est grand est en haut du plan : mettez ce côté au nord, il fera moins d'ombre aux légumes.", Q.part < 0.75 && `Un peu de tout, en petites quantités. Pour en avoir largement pour ${F.n}, il faudrait plutôt ${Q.ideal} m².`, rien.length && `Pas la place pour : ${et(rien.map(nom))}.`, !grand && vide > Math.max(1, B.total * 0.12) && `Il reste ${fmt(vide, 1)} m² libres${vide > 8 ? ` : pour ${F.n} personne${F.n > 1 ? "s" : ""} et ces légumes, ${Q.ideal} m² suffisent. Ajoutez d'autres légumes, ou gardez de la place` : " : vous pourrez y ajouter ce que vous voulez"}.`, sousAbri.length && `Dans votre climat, mieux vaut une serre ou un tunnel pour : ${et(sousAbri)}.`].filter(Boolean).map((t) => `<p class="note">${esc(t)}</p>`).join("");
    ouGarder();
    await montrer($("#fairePlan"), compo.liste.map((p) => ({ p }))); await jardin.photosPretes(vueJ.planches.flatMap((p) => Object.values(p.cases).map(idb))); cadrer(zone); montrerMois(moisJ); $("#faireDlg").scrollTop = 0;
  }
  $("#faireOk").onclick = async (e) => {
    if (!compo) return occupe(e.target, composer);
    const S = etat(), L = compo;
    const faites = L.neuves ? [...(L.vides ? [] : S.planches), ...L.liste] : S.planches.map((p, i) => ({ ...p, cases: L.liste[i].cases, sous: undefined, apres: undefined, ...(L.carre ? { x: L.liste[i].x, y: L.liste[i].y, rot: 0 } : {}) })), jard = L.carre ? { ...L.carre, nord: undefined, sens: undefined } : { objets: [...(S.objets || []), ...L.plus] };
    const note = L.conseil ? [{ id: uid(), t: `Pour démarrer. ${L.conseil}`, d: isoJour() }] : [];
    if (L.choix && F.dans === "neuf") { // un potager de plus : le premier n'est pas touché
      const n = JSON.parse(JSON.stringify({ ...S, ...jard, debut: L.debut || undefined, planches: faites.map(({ suiv, ...p }) => p), recoltes: [], depenses: [], notes: note, faits: {}, jeu: undefined, journal: [{ d: isoJour(), t: `Potager composé pour ${F.n} personne${F.n > 1 ? "s" : ""}` }] }));
      const avant = potagers.nomDe(S); if (!potagers.ajouter(n)) return;
      arreter(); compo = null; F.voulu = false; $("#faireDlg").close(); allerPlan(); return info((L.zone && jardin.versZone(L.zone), `« ${potagers.nomDe(etat())} » est créé ✔ « ${avant} » n'a pas bougé.`));
    }
    if (L.neuves && L.carre && !S.exemple && (S.terrain || S.planches.some((p) => casesValides(p).length)) && !(await demander("Ce jardin carré remplacera votre plan actuel, avec tout ce qui est dessus. Vous pourrez revenir en arrière avec « Annuler »."))) return;
    memo();
    finir({ ...(S.exemple ? planVide() : S), ...jard, debut: L.debut || undefined, planches: faites, notes: [...(S.exemple ? [] : S.notes || []), ...note] }, `Potager composé pour ${F.n} personne${F.n > 1 ? "s" : ""}`);
    arreter(); compo = null; $("#faireDlg").close(); allerPlan(); if (L.zone) jardin.versZone(L.zone); else jardin.toutVoir(); info("Votre potager est prêt ✔ « Annuler » pour revenir en arrière.");
  };
  $("#faireAutre").onclick = (e) => occupe(e.target, composer);
  $("#faireRetour").onclick = () => { arreter(); compo = null; dessinerFaire(); $("#faireDlg").scrollTop = 0; };
  for (const d of ["#suiteDlg", "#faireDlg"]) $(d + " form").addEventListener("submit", (e) => { if (e.submitter?.value !== "ok") e.preventDefault(); });
  return {
    ouvrirSuite() { prop = null; ouvrirDlg("#suiteDlg"); dessinerSuite(); },
    ouvrirFaire(neuf) { compo = null; F.debutVoulu = undefined; F.voulu = !!neuf; F.point = null; { const k = JSON.stringify(etat().terrain); if (F.pour !== k) { F.pour = k; F.libres = []; } } dessinerCarte.essais = 0; if (neuf) F.ou = "neuf"; { const S = etat(); if (S.terrain && !S.exemple && (S.terrain.pts || S.calque)) F.lieu = "mien"; } // un terrain dessiné ou photographié : c'est là qu'on jardine
       dessinerFaire(); ouvrirDlg("#faireDlg"); },
    pret: garde,
    // Composer et poser un potager sans passer par l'écran (page de simulation, et potager d'exemple quand on arrive avec une adresse).
    async proposer({ gouts, terrain, ...o }) { Object.assign(F, { ou: "neuf", lieu: "mien", debutVoulu: "", dans: "actuel", voulu: false, point: null, plein: true, grimpe: false, tech: "classique", longueur: false }, o, { gouts: new Set(gouts), formes: new Set(o.formes || ["sol"]) }); F.amen.mien = new Set(o.amen || []); regler("surf", F.surf); compo = null; F.debut = o.debut || ""; await composer(); const L = compo; arreter(); compo = null; if (!L) return null; const S = etat(); poserEtat({ ...S, objets: [...(S.objets || []), ...L.plus], planches: L.liste }); return { zone: L.zone, soleil: L.soleil }; },
  };
}
