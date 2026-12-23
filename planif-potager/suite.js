"use strict";
/* Options Plus : le plan de l'année suivante (rotation) et « Fais-moi mon potager ». Le rangement est fait par ranger.js. */
// Ce qu'on prévoit par personne : nombre de plants, ou m² pour ce qui se sème. Repères de l'app (docs/SOURCES.md).
const PAR_PERSONNE = { tomate: 3, aubergine: 1, poivron: 1.5, pdt: 6, courgette: 0.5, concombre: 0.75, courge: 0.4, melon: 0.8, haricot: 1.25, pois: 1.25, feve: 0.75, chou: 1.5, brocoli: 1.5, "chou-fleur": 1, radis: 0.25, navet: 0.5, roquette: 0.25, carotte: 1, panais: 0.5, celeri: 1, persil: 0.1, aneth: 0.1, laitue: 0.75, chicoree: 0.5, mache: 0.5, epinard: 0.75, blette: 0.35, betterave: 0.5, oignon: 0.5, ail: 0.3, echalote: 0.3, poireau: 0.75, mais: 1, basilic: 0.15, fraisier: 0.75, capucine: 0.25 };
const GOUTS_DEPART = ["tomate", "courgette", "haricot", "carotte", "laitue", "radis", "oignon", "poireau", "betterave", "basilic"];
function creerSuite({ gestes, MOIS_LONG, avecEtat, $, esc, ico, fmt, etat, poserEtat, planVide, rangeur, jardin, casesValides, plants, nbPlants, hors, bilan, anPlan, abri, uid, nomLibre, memo, rendre, sauver, info, demander, ouvrirDlg, isoJour, allerPlan }) {
  const nom = (id) => CULTURE[id].nom.split(" (")[0].toLowerCase(), idb = (id) => CULTURE[id].idb;
  const et = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "");
  const nb2 = (v) => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
  const passe = (p, an) => [1, 2, 3, 4].map((k) => (p.hist || []).find((h) => h.an === an - k)?.cases);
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
    for (const p of S.planches) { if (casesValides(p).length) p.hist = [{ an, cases: p.cases }, ...(p.hist || []).filter((h) => h.an !== an)].slice(0, 5); if (p.suiv) p.cases = p.suiv; delete p.suiv; }
    finir({ ...S, an: an + 1, faits: {} }, `Nouvelle année : plan ${an + 1}`); $("#suiteDlg").close(); info(`C'est parti pour ${an + 1} ✔`);
  };
  $("#suiteEnlever").onclick = async () => { if (!(await demander("Oublier ce plan de l'année suivante ?"))) return; memo(); for (const p of etat().planches) delete p.suiv; rendre(); dessinerSuite(); };
  // Un seul mot dans l'historique, pas une ligne par planche.
  function finir(S, ligne) { if (S.journal) S.journal = [...S.journal, { d: isoJour(), t: ligne }]; poserEtat(S); rendre(); }

  /* ---------- N° 2 : Fais-moi mon potager ---------- */
  const F = { n: 2, ou: "", surf: 12, genre: "sol", l: 4, w: 1, lieu: "carre", garder: true, gouts: new Set(GOUTS_DEPART) }; let compo = null;
  const cm2 = (p) => { let n = 0; for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) if (!hors(p, r, c)) n++; return n; };
  function dessinerFaire() {
    const S = etat(), tot = S.exemple ? 0 : S.planches.reduce((a, p) => a + cm2(p), 0) / 16, plantees = !S.exemple && S.planches.some((p) => casesValides(p).length); if (!tot) F.ou = "neuf"; else F.ou ||= "la";
    $("#faireQ").hidden = !!compo; $("#faireR").hidden = !compo; $("#faireRetour").hidden = $("#faireAutre").hidden = !compo; $("#faireOk").textContent = compo ? "Garder ce potager" : "Proposer mon potager";
    if (compo) return;
    const seg = (nomS, l, v) => `<div class="genres" data-seg="${nomS}">${l.map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${String(v) === String(k)}">${t}</button>`).join("")}</div>`;
    const pas = (q, v, t, d, n) => `<div class="compteur"><button type="button" class="btn" data-regle="${q}" data-d="${-d}" aria-label="Moins de ${n}">−</button><label><input type="text" inputmode="decimal" data-saisie="${q}" value="${nb2(v)}" aria-label="${n[0].toUpperCase() + n.slice(1)} en mètres${q === "surf" ? " carrés" : ""}"><b>${t}</b></label><button type="button" class="btn" data-regle="${q}" data-d="${d}" aria-label="Plus de ${n}">＋</button></div>`;
    $("#faireQ").innerHTML = `<h3>Combien êtes-vous à table ?</h3><div class="compteur"><button type="button" class="btn" data-pas="-1" aria-label="Une personne de moins">−</button><b>${F.n} personne${F.n > 1 ? "s" : ""}</b><button type="button" class="btn" data-pas="1" aria-label="Une personne de plus">＋</button></div>
      <h3>Où ?</h3>${tot ? seg("ou", [["la", `Mes planches (${fmt(tot, tot % 1 ? 1 : 0)} m²)`], ["neuf", "De nouvelles"]], F.ou) : ""}
      ${F.ou === "la" && plantees ? seg("garder", [["true", "Compléter"], ["false", "Tout refaire"]], F.garder) : ""}
      ${F.ou === "neuf" ? `${S.terrain && !S.exemple ? seg("lieu", [["carre", "Un jardin carré"], ["mien", "Mon terrain"]], F.lieu) : ""}${pas("surf", F.surf, "m² à cultiver", 1, "surface")}
      <h3>Quelle taille de planches ?</h3>${seg("genre", [["sol", "Au sol"], ["bac", "En bacs"]], F.genre)}${pas("l", F.l, "m de long", 0.5, "longueur")}${pas("w", F.w, "m de large", 0.25, "largeur")}<p class="note" id="faireSoit">${soit()}</p>` : ""}
      <h3>Qu'aimez-vous manger ?</h3><p class="note">Touchez pour choisir ou enlever.</p><div class="gouts">${CULTURES.map((c) => `<button type="button" data-gout="${c.id}" aria-pressed="${F.gouts.has(c.id)}"><i>${ico(c)}</i><span>${esc(c.nom.split(" (")[0].split(" / ")[0])}</span></button>`).join("")}</div>`;
  }
  $("#faireQ").addEventListener("click", (e) => {
    const b = e.target.closest("button"), d = b?.dataset; if (!d) return;
    if (d.gout) { F.gouts.has(d.gout) ? F.gouts.delete(d.gout) : F.gouts.add(d.gout); b.setAttribute("aria-pressed", F.gouts.has(d.gout)); return; } // sans redessiner : la liste ne bouge pas sous le doigt
    if (d.pas) F.n = Math.max(1, Math.min(10, F.n + +d.pas));
    if (d.regle) regler(d.regle, F[d.regle] + +d.d);
    if (d.v) { const s = b.parentElement.dataset.seg; F[s] = s === "garder" ? d.v === "true" : d.v; if (s === "genre") { F.l = d.v === "bac" ? 2 : 4; F.w = 1; } }
    dessinerFaire(); if (d.regle) $(`#faireQ [data-regle="${d.regle}"][data-d="${d.d}"]`)?.focus({ preventScroll: true });
  });
  $("#faireQ").addEventListener("change", (e) => { const q = e.target.dataset.saisie; if (!q) return; const v = parseFloat(e.target.value.replace(",", ".")); if (v > 0) regler(q, v); e.target.value = nb2(F[q]); $("#faireSoit").textContent = soit(); });
  $("#faireQ").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.saisie) { e.preventDefault(); e.target.blur(); } });
  const BORNES = { surf: [1, 100, 1], l: [0.5, 20, 0.25], w: [0.5, 3, 0.25] };
  function regler(q, v) { const [a, b, p] = BORNES[q]; F[q] = Math.max(a, Math.min(b, Math.round(v / p) * p)); }
  // Les longueurs des planches (en carrés de 25 cm) pour arriver à la surface demandée ; la dernière prend le reste.
  function decoupe() { const L = Math.round(F.l * 4), W = Math.round(F.w * 4), l = []; let reste = F.surf * 16; while (reste > W * 0.99 && l.length < 60) { const x = Math.min(L, Math.max(2, Math.round(reste / W))); l.push(x); reste -= x * W; } return l.length ? l : [Math.max(2, Math.round((F.surf * 16) / W))]; }
  function soit() {
    const D = decoupe(), L = Math.round(F.l * 4), n = D.filter((x) => x === L).length, r = D.filter((x) => x !== L), mot = F.genre === "bac" ? "bac" : "planche", t = (x) => `${nb2(x / 4)} × ${nb2(F.w)} m`, m2 = D.reduce((a, x) => a + x * F.w * 4, 0) / 16;
    return `Soit ${[n && `${n} ${mot}${n > 1 ? "s" : ""} de ${t(L)}`, r.length && `${r.length === 1 ? (F.genre === "bac" ? "un" : "une") : r.length} ${mot} de ${t(r[0])}`].filter(Boolean).join(" et ")}.${Math.abs(m2 - F.surf) > 0.3 ? ` Total : ${fmt(m2, 1)} m².` : ""}${F.w > 1.2 ? " Au-delà de 1,20 m de large, le milieu est difficile à atteindre sans marcher dedans." : ""}`;
  }
  // Un jardin carré tout simple : une haie au fond, le compost et le récupérateur d'eau, les planches bien rangées avec de quoi passer.
  function jardinCarre(liste) {
    const l = Math.max(...liste.map((p) => p.cols * 25)), w = Math.max(...liste.map((p) => p.rows * 25)), N = liste.length, H = 80, haut = 240, marge = 120, passe = 60; let B = null;
    for (let c = 1; c <= N; c++) { const g = c > 1 ? 100 : 0, r = Math.ceil(N / c), W = c * l + (c - 1) * g, h = r * w + (r - 1) * passe, cote = Math.max(W + 2 * marge, h + haut + marge, 500); if (!B || cote < B.cote) B = { c, r, g, W, h, cote }; }
    const C = Math.min(10000, Math.ceil(B.cote / 50) * 50), x0 = (C - B.W) / 2, y0 = haut + (C - haut - marge - B.h) / 2, o = (type, x, y, L, W, plus) => ({ id: uid(), type, x, y, rot: 0, l: L, w: W, ...plus });
    liste.forEach((p, i) => { p.x = x0 + (i % B.c) * (l + B.g) + (p.cols * 25) / 2; p.y = y0 + Math.floor(i / B.c) * (w + passe) + (p.rows * 25) / 2; p.rot = 0; });
    const objets = [o("haie", C / 2, H / 2, C, H), o("eau", 110, 150, 80, 80, { aspect: "ronde" }), o("compost", C - 120, 150, 100, 100)];
    if (B.c > 1) for (let k = 1; k < B.c; k++) objets.push(o("allee", x0 + k * (l + B.g) - B.g / 2, y0 + B.h / 2, B.h, 80, { rot: 90, aspect: "gravier" }));
    return { terrain: { l: C, w: C }, objets };
  }
  /* Le jardin proposé, mois par mois */
  let vueJ = null, moisJ = 6, minuterie = 0;
  const arreter = () => { clearInterval(minuterie); minuterie = 0; $("#faireJouer").textContent = "▶"; $("#faireJouer").setAttribute("aria-label", "Faire défiler les mois"); };
  function montrerMois(m) {
    moisJ = (m + 12) % 12; $("#faireCurseur").value = moisJ; const n = MOIS_LONG[moisJ], N = n[0].toUpperCase() + n.slice(1), G = gestes(compo.liste, moisJ), t = vueJ.terrain, i = avecEtat(vueJ, () => jardin.image(1000, Math.min(1400, Math.round((1000 * t.w) / t.l)), moisJ)), c = $("#faireVue"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0);
    $("#faireMoisNom").textContent = N; $("#faireCurseur").setAttribute("aria-valuetext", n); c.setAttribute("aria-label", `Votre jardin en ${n}`);
    $("#faireActions").innerHTML = [["À récolter", G.recolter], ["À planter", G.planter], ["À semer", G.semer]].filter((x) => x[1].length).map(([a, l]) => `<p><b>${a} :</b> ${esc(et(l))}</p>`).join("") || "<p>Rien à semer ni à récolter ce mois-ci.</p>";
  }
  $("#faireCurseur").addEventListener("input", (e) => { arreter(); montrerMois(+e.target.value); });
  $("#faireJouer").onclick = () => { if (minuterie) return arreter(); $("#faireJouer").textContent = "❚❚"; $("#faireJouer").setAttribute("aria-label", "Arrêter"); montrerMois(moisJ + 1); minuterie = setInterval(() => (compo && $("#faireDlg").open ? montrerMois(moisJ + 1) : arreter()), 1100); };
  $("#faireDlg").addEventListener("close", arreter);
  // Les quantités : par personne, resserrées ou élargies pour tenir dans la place libre.
  function quantites(libres) {
    let ids = CULTURES.filter((c) => F.gouts.has(c.id)).map((c) => c.id); const sans = [];
    const un = (id) => (CULTURE[id].place ? CULTURE[id].place[0] * CULTURE[id].place[1] : 4), nb = (id, f) => Math.max(1, Math.round(PAR_PERSONNE[id] * F.n * f * (CULTURE[id].place ? 1 : 4)));
    const total = (f) => ids.reduce((a, id) => a + un(id) * nb(id, f), 0), max = libres * 0.94;
    while (ids.length > 1 && total(0) > max) { const g = ids.reduce((a, b) => (un(b) > un(a) ? b : a)); sans.push(g); ids = ids.filter((x) => x !== g); } // le plus encombrant d'abord
    let a = 0, b = 1.6; if (total(b) > max) for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (total(m) > max) b = m; else a = m; } else a = b;
    const lots = []; for (const id of ids) { let n = nb(id, a); const paquet = Math.max(1, Math.floor(32 / un(id))); while (n > 0) { lots.push({ id, n: Math.min(n, paquet) }); n -= paquet; } }
    return { lots, sans, part: a, ideal: Math.ceil(total(1) / 0.94 / 16) };
  }
  async function composer() {
    const S = etat(); if (!F.gouts.size) return info("Choisissez au moins un légume.");
    let planches, neuves = false, note = "", carre = null; arreter();
    if (F.ou === "la") planches = S.planches.map((p) => ({ p, passe: passe(p, anPlan()), fixes: F.garder ? Object.fromEntries(casesValides(p)) : {} }));
    else {
      neuves = true; const auCarre = F.lieu === "carre" || !S.terrain || S.exemple, vides = auCarre || S.exemple || S.planches.every((p) => !casesValides(p).length), l = [];
      for (const x of decoupe()) l.push({ id: uid(), nom: nomLibre(F.genre === "bac" ? "Bac" : "Planche", [...(vides ? [] : S.planches), ...l]), cols: x, rows: Math.round(F.w * 4), cases: {}, ...(F.genre === "bac" ? { bac: true } : {}) });
      const ok = auCarre ? l : jardin.placer(l, vides); if (auCarre) carre = jardinCarre(l); if (!ok.length) return info("Plus de place sur votre terrain pour une nouvelle planche.");
      if (ok.length < l.length) note = `Votre terrain n'a la place que pour ${fmt(ok.reduce((a, p) => a + p.cols * p.rows, 0) / 16)} m² de plus, en gardant de quoi passer.`;
      planches = ok.map((p) => ({ p, passe: [], fixes: {} })); planches.vides = vides;
    }
    const libres = planches.reduce((a, x) => a + cm2(x.p) - Object.keys(x.fixes).length, 0); if (libres < 16) return info("Vos planches sont déjà pleines : choisissez « Tout refaire » ou de nouvelles planches.");
    const Q = quantites(libres), r = rangeur.composer(planches, Q.lots, graine()), poses = new Set(r.planches.flatMap((c) => Object.values(c)));
    if (!neuves && !S.terrain) carre = {};
    compo = { carre, neuves, vides: planches.vides, liste: planches.map((x, i) => ({ ...x.p, cases: r.planches[i] })) };
    if (carre && !carre.terrain) compo.carre = jardinCarre(compo.liste);
    const base = compo.vides || !neuves ? [] : S.planches; vueJ = compo.carre ? { ...S, nord: undefined, ...compo.carre, planches: compo.liste } : { ...S, planches: [...base, ...compo.liste] };
    const B = bilan(compo.liste), rien = [...new Set([...Q.sans, ...r.manque.map((m) => m.id).filter((id) => !poses.has(id))])], sousAbri = [...new Set(compo.liste.flatMap((p) => Object.values(p.cases).filter((id) => abri(CULTURE[id], p.serre)).map(nom)))], vide = B.total - B.surf;
    dessinerFaire();
    $("#faireAvis").innerHTML = `<p class="avis-suite bien"><b>Environ ${fmt(B.kg)} kg de légumes</b> dans l'année, soit ${fmt(B.kg / F.n)} kg par personne et ${fmt(B.eur)} € au marché.</p>` +
      [note, Q.part < 0.75 && `Un peu de tout, en petites quantités. Pour en avoir largement pour ${F.n}, il faudrait plutôt ${Q.ideal} m².`, rien.length && `Pas la place pour : ${et(rien.map(nom))}.`, vide > Math.max(1, B.total * 0.12) && `Il reste ${fmt(vide, 1)} m² libres : vous pourrez y ajouter ce que vous voulez.`, sousAbri.length && `Dans votre climat, mieux vaut une serre ou un tunnel pour : ${et(sousAbri)}.`].filter(Boolean).map((t) => `<p class="note">${esc(t)}</p>`).join("");
    await montrer($("#fairePlan"), compo.liste.map((p) => ({ p }))); await jardin.photosPretes(vueJ.planches.flatMap((p) => Object.values(p.cases).map(idb))); montrerMois(moisJ); $("#faireDlg").scrollTop = 0;
  }
  $("#faireOk").onclick = async (e) => {
    if (!compo) return occupe(e.target, composer);
    const S = etat(), L = compo;
    if (L.neuves && L.carre && !S.exemple && (S.terrain || S.planches.some((p) => casesValides(p).length)) && !(await demander("Ce jardin carré remplacera votre plan actuel, avec tout ce qui est dessus. Vous pourrez revenir en arrière avec « Annuler »."))) return;
    memo();
    const pl = L.neuves ? [...(L.vides ? [] : S.planches), ...L.liste] : S.planches.map((p, i) => ({ ...p, cases: L.liste[i].cases }));
    finir({ ...(S.exemple ? planVide() : S), planches: pl, ...(L.carre ? { ...L.carre, nord: undefined, sens: undefined } : {}) }, `Potager composé pour ${F.n} personne${F.n > 1 ? "s" : ""}`);
    arreter(); compo = null; $("#faireDlg").close(); allerPlan(); jardin.toutVoir(); info("Votre potager est prêt ✔ « Annuler » pour revenir en arrière.");
  };
  $("#faireAutre").onclick = (e) => occupe(e.target, composer);
  $("#faireRetour").onclick = () => { arreter(); compo = null; dessinerFaire(); $("#faireDlg").scrollTop = 0; };
  for (const d of ["#suiteDlg", "#faireDlg"]) $(d + " form").addEventListener("submit", (e) => { if (e.submitter?.value !== "ok") e.preventDefault(); });
  return {
    ouvrirSuite() { prop = null; ouvrirDlg("#suiteDlg"); dessinerSuite(); },
    ouvrirFaire() { compo = null; dessinerFaire(); ouvrirDlg("#faireDlg"); },
    pret: garde,
  };
}
