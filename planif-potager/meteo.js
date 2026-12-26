"use strict";
/* La météo du potager (version complète) : les prévisions de la commune, traduites en gestes pour ce qui est vraiment en terre.
   s.lieu = { nom, lat, lon }. Prévisions : meteo.php (MET Norway). Communes : geo.api.gouv.fr. Seuils : docs/SOURCES.md. */
// Température de l'air sous laquelle le légume risque des dégâts. Les autres tiennent jusqu'à -6 °C.
const GEL_DE = { tomate: 1, aubergine: 1, poivron: 1, courgette: 1, concombre: 1, courge: 1, melon: 1, haricot: 1, mais: 1, basilic: 1, capucine: 1, pdt: 0,
  betterave: -3, carotte: -3, "chou-fleur": -3, celeri: -3, blette: -3, chicoree: -3, laitue: -3, panais: -3, radis: -3, aneth: -3, roquette: -3,
  mache: -12, poireau: -12, ail: -12, echalote: -10, fraisier: -12 };
const RACINES = new Set(["carotte", "panais", "betterave", "pdt"]), A_OMBRER = new Set(["laitue", "epinard", "radis", "roquette", "pois", "mache"]);
const CHAUD = 33, SERRE_CHAUDE = 25, ABRI = 2; // °C : forte chaleur, serre à ouvrir, degrés gagnés sous abri fermé
const nettoyerLieu = (l) => (l && typeof l === "object" && l.nom && Number.isFinite(l.lat) && Number.isFinite(l.lon) ? { nom: String(l.nom).slice(0, 60), lat: l.lat, lon: l.lon } : null);

function creerMeteo({ signaler, isoJour, $, esc, etat, culture, casesValides, enTerre, nomBas, memo, rendre, ouvrirDlg, ouvrirPlanche }) {
  const CLE = "planif-potager-complete", GARDE = "planif-potager-meteo", LIEU = "planif-potager-lieu", H = 3600e3;
  // Aperçu réservé : ouvrir l'app avec ?complete=1 (et ?complete=0 pour l'enlever).
  const q = new URLSearchParams(location.search).get("complete"); try { if (q === "1") localStorage.setItem(CLE, "1"); if (q === "0") localStorage.removeItem(CLE); } catch {}
  let actif = q === "1"; try { actif = localStorage.getItem(CLE) === "1"; } catch {}
  let donnees = null, etatM = "", essai = "", enCours = "", vu = "", attente = null;
  const lieuDe = () => { if (etat().lieu) return etat().lieu; try { return nettoyerLieu(JSON.parse(localStorage.getItem(LIEU))); } catch { return null; } }; // un nouveau potager reprend la dernière commune
  const deg = (t) => `${Math.round(t) < 0 ? "−" : ""}${Math.abs(Math.round(t))}\u00a0°C`, jourDe = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()), plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const cleJ = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, nomJ = (d, w = "long") => d.toLocaleDateString("fr-FR", { weekday: w });
  const ciel = (s) => (/thunder/.test(s) ? "⛈️" : /snow|sleet/.test(s) ? "❄️" : /rain/.test(s) ? "🌧️" : /fog/.test(s) ? "🌫️" : /^cloudy/.test(s) ? "☁️" : /partly/.test(s) ? "⛅" : "☀️");
  const liste = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(", ")} et ${l.length - n} autre${l.length - n > 1 ? "s" : ""}` : l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] || "");

  /* ---------- Les prévisions, jour par jour ---------- */
  // La nuit d'un jour va de 18 h à 10 h le lendemain.
  function parJour(pas, ici) {
    const J = Array.from({ length: 7 }, (_, i) => ({ d: plus(ici, i), min: Infinity, max: -Infinity, pluie: 0, nuit: Infinity, ciel: "", loin: 99, h: 0 })), par = new Map(J.map((j) => [cleJ(j.d), j])); let matin = Infinity;
    for (const [t, duree, temp, mn, mx, pluie, s] of pas) {
      const a = new Date(t * 1000), h = a.getHours(), j = par.get(cleJ(a)), milieu = h + duree / 2;
      if (j) { j.min = Math.min(j.min, mn); j.max = Math.max(j.max, mx); j.pluie += pluie || 0; j.h += duree; if (s && Math.abs(milieu - 14) < j.loin) { j.loin = Math.abs(milieu - 14); j.ciel = ciel(s); } }
      const n = h >= 18 ? j : h + duree <= 12 ? par.get(cleJ(plus(a, -1))) : null; if (n) n.nuit = Math.min(n.nuit, mn, temp); else if (h < 10 && cleJ(a) === cleJ(ici)) matin = Math.min(matin, mn, temp);
    }
    return { jours: J.filter((j) => j.h >= 1 && j.max > -99), matin };
  }
  // Deux exemples pour voir la météo d'une autre saison.
  const EXEMPLES = { gel: { nom: "Gel tardif, mi-mai", m: 4, j: 14, t: [[4, 15, 0, "☀️"], [2, 14, 0, "☀️"], [-1, 13, 0, "⛅"], [5, 16, 3, "🌧️"], [7, 18, 2, "⛅"], [8, 19, 0, "☀️"], [8, 20, 0, "☀️"]], n: [2, -1, 4, 7, 8, 8, 8] }, chaud: { nom: "Canicule, juillet", m: 6, j: 18, t: [[19, 33, 0, "☀️"], [21, 36, 0, "☀️"], [22, 38, 0, "☀️"], [22, 37, 0, "☀️"], [20, 31, 9, "⛈️"], [17, 27, 2, "⛅"], [16, 28, 0, "☀️"]], n: [21, 22, 22, 20, 17, 16, 17] } };
  function previsions() {
    if (essai) { const x = EXEMPLES[essai], a = new Date(new Date().getFullYear(), x.m, x.j); return { jours: x.t.map(([min, max, pluie, c], i) => ({ d: plus(a, i), min, max, pluie, ciel: c, nuit: x.n[i] })), matin: Infinity }; }
    return donnees && parJour(donnees.pas, jourDe(new Date()));
  }

  /* ---------- Les gestes ---------- */
  function conseils({ jours, matin }) {
    const S = etat(), L = [], objets = S.objets || [], abrite = (p) => p.serre || (p.protec || []).some((x) => ["hiver", "forcage", "tunnel"].includes(x.t));
    const surPlanche = (p, m) => [...new Set([...casesValides(p).map(([, id]) => id), ...Object.values(p.sous || {})].filter((id) => enTerre(id, p.serre, m)).map((id) => culture(id).idb))];
    // Gel
    const tot = matin < Infinity && new Date().getHours() < 10 && !essai, nuits = [...(tot ? [{ t: matin, m: new Date().getMonth(), n: "cette nuit" }] : []), ...jours.filter((j) => j.nuit < 99).map((j, i) => ({ t: j.nuit, m: j.d.getMonth(), n: i ? `la nuit de ${nomJ(j.d)} à ${nomJ(plus(j.d, 1))}` : tot ? "la nuit prochaine" : "cette nuit" }))];
    const risque = nuits.map((n) => ({ ...n, l: S.planches.map((p) => ({ p, ids: surPlanche(p, n.m).filter((b) => n.t + (abrite(p) ? ABRI : 0) <= (GEL_DE[b] ?? -6)) })).filter((x) => x.ids.length) })).filter((n) => n.l.length), froid = nuits.filter((n) => n.t <= 0);
    if (risque.length) {
      const pire = risque.reduce((a, b) => (b.t < a.t ? b : a)), prem = risque[0], par = new Map(); for (const n of risque) for (const x of n.l) par.set(x.p, new Set([...(par.get(x.p) || []), ...x.ids]));
      L.push({ r: 0, g: "froid", i: "🥶", t: `${prem.t <= 0 ? "Gel" : "Risque de gel"} ${prem.n} : ${deg(prem.t)}`, q: `${risque.length > 1 ? `${risque.length} nuits à surveiller, jusqu'à ${deg(pire.t)}. ` : ""}Couvrez le soir avec un voile ou un carton, découvrez le matin.`,
        l: [...par].map(([p, ids]) => ({ p, t: `${liste([...ids].map((b) => nomBas(culture(b))))}${p.serre ? " (fermez la serre)" : ""}` })) });
      const rac = [...new Set([...par.values()].flatMap((s) => [...s]))].filter((b) => RACINES.has(b) && b !== "pdt"); if (rac.length) L.at(-1).q += ` Pour ${liste(rac.map((b) => nomBas(culture(b))))}, un bon paillis protège les racines.`;
    } else if (froid.length) L.push({ r: 3, g: "bien", i: "✅", t: `${froid.length > 1 ? `${froid.length} nuits de gel` : `Gel ${froid[0].n}`}, jusqu'à ${deg(Math.min(...froid.map((n) => n.t)))}`, q: "Rien à couvrir : ce qui est en terre le supporte." });
    const dur = Math.min(...nuits.map((n) => n.t)); if (dur <= -2) { const a = objets.some((o) => o.type === "robinet"), b = objets.some((o) => o.type === "eau"); if (a || b) L.push({ r: 1, g: "froid", i: "🚰", t: a ? "Protégez le robinet du jardin" : "Protégez le récupérateur d'eau", q: a ? `Coupez l'eau et videz le tuyau avant ${deg(dur)}.${b ? " Laissez de la place dans le récupérateur : la glace pousse." : ""}` : "Videz-en une partie avant le gel : la glace pousse et peut le fendre." }); }
    // Chaleur
    const chauds = jours.filter((j) => j.max >= CHAUD);
    if (chauds.length) {
      const pic = chauds.reduce((a, b) => (b.max > a.max ? b : a)), l = S.planches.map((p) => ({ p, ids: surPlanche(p, chauds[0].d.getMonth()).filter((b) => A_OMBRER.has(b)) })).filter((x) => x.ids.length);
      L.push({ r: 0, g: "chaud", i: "🥵", t: `${chauds.length > 1 ? `${chauds.length} jours de forte chaleur` : "Forte chaleur"}, ${deg(pic.max)} ${pic === jours[0] ? "aujourd'hui" : nomJ(pic.d)}`, q: `Arrosez tôt le matin ou le soir, au pied, et gardez un bon paillis.${l.length ? " À mettre à l'ombre l'après-midi :" : ""}`, l: l.map((x) => ({ p: x.p, t: liste(x.ids.map((b) => nomBas(culture(b)))) })) });
    }
    const serres = S.planches.filter((p) => p.serre), ouvre = jours.filter((j) => j.max >= SERRE_CHAUDE); if (serres.length && ouvre.length) L.push({ r: 1, g: "chaud", i: "🏠", t: `Ouvrez la serre ${ouvre[0] === jours[0] ? "aujourd'hui" : `dès ${nomJ(ouvre[0].d)}`}`, q: "Aérez en journée : il y fait bien plus chaud que dehors." });
    // Eau : besoin de chaque planche selon la chaleur prévue, moins la pluie annoncée (1 mm = 1 litre par m²)
    let total = 0, pluie = 0; const eau = [];
    for (const p of S.planches) {
      let B = 0, P = 0;
      for (const j of jours) { let b = 0, s = 0; const k = Math.max(0, Math.min(1, (j.max - 18) / 14 + (p.serre ? 0.3 : 0))), petit = j.max < 12 ? 0.3 : 1; for (const [, id] of casesValides(p)) if (enTerre(id, p.serre, j.d.getMonth())) { const [x, y] = SOIF[SOIF_DE[culture(id).idb] || "moyen"]; b += ((x + (y - x) * k) * petit) / 16; s += 1 / 16; } B += b; if (!p.serre) P += j.pluie * s; }
      const reste = Math.max(0, B - P); if (B) { total += reste; pluie += Math.min(B, P); } if (reste >= 3) eau.push({ p, t: `${Math.ceil(reste / 5) * 5} L` });
    }
    const mm = jours.reduce((a, j) => a + j.pluie, 0), nb = jours.length;
    if (eau.length) { const T = eau.reduce((a, x) => a + parseInt(x.t), 0); L.push({ r: 2, g: "eau", i: "💧", t: `À arroser : ${T.toLocaleString("fr-FR")} L sur ${nb} jours`, q: `Environ ${Math.ceil(T / 10)} arrosoir${T > 10 ? "s" : ""} de 10 L, en 2 ou 3 fois.${pluie >= 5 ? ` La pluie prévue en apporte déjà ${Math.round(pluie / 5) * 5} L.` : ""}`, l: eau }); }
    else if (total + pluie > 0) L.push({ r: 4, g: "bien", i: "💧", t: "Rien à arroser", q: mm >= 1 ? `La pluie prévue suffit : ${Math.round(mm)} mm sur ${nb} jours.` : "Vos légumes ont très peu soif en ce moment." });
    if (!L.length) L.push({ r: 5, g: "bien", i: "👍", t: "Rien à faire cette semaine", q: "Ni gel dangereux, ni forte chaleur en vue." });
    return L.sort((a, b) => a.r - b.r);
  }

  /* ---------- Affichage ---------- */
  function dessiner() {
    const b = $("#meteo"); b.hidden = !actif; if (!actif) return; const lieu = lieuDe();
    if (!lieu && !essai) { b.innerHTML = `<div class="met-vide"><i aria-hidden="true">⛅</i><div><h2>La météo de votre potager</h2><p>Gel, canicule, arrosage : quoi faire, planche par planche.</p></div></div><button type="button" class="btn plein gros" data-met="lieu">Choisir ma commune</button>${choixEssai()}`; return; }
    if (lieu && !essai) charger();
    const P = previsions(); if (!P || !P.jours.length) { b.innerHTML = `<h2>Météo · ${esc(lieu.nom)}</h2><p class="note" role="status">${etatM === "ko" ? "Prévisions indisponibles pour le moment. Vérifiez votre connexion." : "Recherche des prévisions…"}</p>${etatM === "ko" ? '<button type="button" class="btn" data-met="encore">Réessayer</button> ' : ""}<button type="button" class="lien" data-met="lieu">Changer de commune</button>`; return; }
    if (!essai) signaler(conseils(P).filter((x) => x.r <= 1).map((x) => x.g + isoJour())); // gel, canicule : à revoir chaque jour
    const L = conseils(P), un = L[0], vieux = !essai && donnees && Date.now() - donnees.maj * 1000 > 6 * H, voir = (x) => (x.l?.length ? `<ul class="met-pl">${x.l.map((y) => `<li><button type="button" data-met-p="${y.p.id}"><b>${esc(y.p.nom)}</b><span>${y.t}</span></button></li>`).join("")}</ul>` : "");
    b.innerHTML = `<div class="met-tete"><h2>Météo · ${essai ? "exemple" : esc(lieu.nom)}</h2>${essai ? "" : '<button type="button" class="lien" data-met="lieu">Changer</button>'}</div>
      ${essai ? `<p class="met-ex"><b>${EXEMPLES[essai].nom}.</b> C'est un exemple avec votre potager, pas la vraie météo.</p>` : ""}
      <div class="met-un ${un.g}"><i aria-hidden="true">${un.i}</i><div><strong>${un.t}</strong><p>${un.q}</p></div>${voir(un)}</div>
      <ol class="met-jours">${P.jours.map((j, i) => `<li${j.nuit <= 0 ? ' class="froid"' : j.max >= CHAUD ? ' class="chaud"' : ""}><small>${i || essai ? nomJ(j.d, "short").replace(".", "") : "auj."}</small><i aria-hidden="true">${j.ciel}</i><b>${deg(j.max).replace(/C$/, "").replace("\u00a0", "")}</b><span>${deg(Math.min(j.min, j.nuit)).replace(/\s*C$/, "").replace("\u00a0", "")}</span><em>${j.pluie >= 0.5 ? `${Math.round(j.pluie)} mm` : ""}</em></li>`).join("")}</ol>
      ${L.slice(1).map((x) => `<div class="met-geste ${x.g}"><i aria-hidden="true">${x.i}</i><div><b>${x.t}</b><p>${x.q}</p></div>${voir(x)}</div>`).join("")}
      ${choixEssai()}<p class="note">${vieux ? `Prévisions de ${new Date(donnees.maj * 1000).toLocaleDateString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" })}. ` : ""}Dans un creux ou un fond de vallée, il peut geler plus fort que prévu. D'après les données de <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), résumées par l'app.</p>`;
  }
  const choixEssai = () => `<div class="met-essai"><span>Voir un exemple :</span>${Object.entries(EXEMPLES).map(([k, x]) => `<button type="button" class="btn" data-met-e="${k}" aria-pressed="${essai === k}">${x.nom.split(",")[0]}</button>`).join("")}${essai ? '<button type="button" class="btn" data-met-e="">Vraie météo</button>' : ""}</div>`;
  function charger(force) { const l = lieuDe(); if (l && enCours === `${l.lat.toFixed(2)},${l.lon.toFixed(2)}`) return attente; return (attente = chercherTemps(force)); }
  // Le temps qu'il fait en ce moment dans la commune (pour la vue 3D), ou null si on ne le sait pas. L'exemple choisi à l'écran passe avant.
  async function maintenant() {
    if (essai) { const [mn, mx, , c] = EXEMPLES[essai].t[0], gel = essai === "gel"; return { lieu: `Exemple : ${EXEMPLES[essai].nom}`, temp: gel ? Math.min(mn, ...EXEMPLES[essai].n) : mx, pluie: 0, vent: 3, dir: 270, signe: c === "☀️" ? "clearsky" : "cloudy" }; }
    const l = lieuDe(); if (!l) return null; await charger(); if (!donnees) return { lieu: l.nom };
    const t = Date.now() / 1000, p = donnees.pas.findLast ? donnees.pas.findLast((x) => x[0] <= t) : [...donnees.pas].reverse().find((x) => x[0] <= t);
    if (!p || t > p[0] + p[1] * 3600 + 3600) return { lieu: l.nom };
    return { lieu: l.nom, temp: p[2], pluie: (p[5] || 0) / (p[1] || 1), vent: p[7] ?? null, dir: p[8] ?? null, signe: p[6] || "" };
  }
  async function chercherTemps(force) {
    const l = lieuDe(), k = `${l.lat.toFixed(2)},${l.lon.toFixed(2)}`; if (enCours === k) return;
    if (vu !== k) { vu = k; donnees = null; etatM = ""; try { const g = JSON.parse(localStorage.getItem(GARDE)); if (g?.k === k && Array.isArray(g.pas) && Date.now() - g.maj * 1000 < 48 * H) donnees = g; } catch {} }
    if (!force && (etatM === "ko" || (donnees && Date.now() - (donnees.vu || 0) < H))) return;
    enCours = k;
    try { const r = await fetch(`meteo.php?lat=${l.lat.toFixed(2)}&lon=${l.lon.toFixed(2)}`); if (!r.ok) throw 0; const x = await r.json(); if (!Array.isArray(x.pas)) throw 0; if (enCours === k) { donnees = { k, maj: x.maj, pas: x.pas, vu: Date.now() }; etatM = "ok"; try { localStorage.setItem(GARDE, JSON.stringify(donnees)); } catch {} } }
    catch { if (enCours === k) etatM = "ko"; }
    if (enCours === k) { enCours = ""; dessiner(); }
  }
  function choisirLieu() { $("#lieuQ").value = ""; $("#lieuListe").innerHTML = ""; $("#lieuAide").textContent = "Écrivez son nom ou son code postal."; ouvrirDlg("#lieuDlg"); $("#lieuQ").focus(); }
  $("#meteo").addEventListener("click", (e) => {
    const b = e.target.closest("[data-met]"), p = e.target.closest("[data-met-p]"), x = e.target.closest("[data-met-e]");
    if (x) { essai = x.dataset.metE; dessiner(); $("#meteo").scrollIntoView({ block: "nearest" }); }
    if (p) { const q = etat().planches.find((y) => y.id === p.dataset.metP); if (q) ouvrirPlanche(q); }
    if (b?.dataset.met === "encore") { etatM = ""; dessiner(); }
    if (b?.dataset.met === "lieu") choisirLieu();
  });
  addEventListener("online", () => { etatM = ""; if (actif) dessiner(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && actif) dessiner(); });

  /* ---------- Choix de la commune ---------- */
  let trouve = [], tempo = 0, tour = 0;
  $("#lieuQ").addEventListener("input", () => { clearTimeout(tempo); tempo = setTimeout(chercher, 250); });
  async function chercher() {
    const v = $("#lieuQ").value.trim(), moi = ++tour; if (v.length < 2 || (/^\d+$/.test(v) && v.length < 5)) { trouve = []; $("#lieuListe").innerHTML = ""; $("#lieuAide").textContent = "Écrivez son nom ou son code postal."; return; }
    try {
      const r = await fetch(`https://geo.api.gouv.fr/communes?${/^\d{5}$/.test(v) ? "codePostal" : "nom"}=${encodeURIComponent(v)}&fields=nom,centre,departement&boost=population&limit=12`); if (!r.ok) throw 0; const l = await r.json(); if (moi !== tour) return;
      trouve = l.filter((c) => { const [x, y] = c.centre?.coordinates || []; return y > 41 && y < 51.5 && x > -5.5 && x < 10; }); $("#lieuAide").textContent = trouve.length ? "Touchez votre commune." : l.length ? "Prévisions disponibles en France métropolitaine seulement." : "Aucune commune trouvée. Vérifiez l'orthographe.";
      $("#lieuListe").innerHTML = trouve.map((c, i) => `<li><button type="button" data-lieu="${i}"><b>${esc(c.nom)}</b><small>${esc(c.departement?.nom || "")}</small></button></li>`).join("");
    } catch { if (moi === tour) $("#lieuAide").textContent = "Recherche impossible. Vérifiez votre connexion."; }
  }
  $("#lieuDlg form").addEventListener("submit", (e) => { if (e.submitter?.value !== "ok") e.preventDefault(); });
  $("#lieuQ").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#lieuListe button")?.focus(); } });
  $("#lieuListe").addEventListener("click", (e) => { const b = e.target.closest("[data-lieu]"); if (!b) return; const c = trouve[+b.dataset.lieu], [x, y] = c.centre.coordinates; memo(); etat().lieu = { nom: c.nom, lat: +y.toFixed(2), lon: +x.toFixed(2) }; try { localStorage.setItem(LIEU, JSON.stringify(etat().lieu)); } catch {} essai = ""; etatM = ""; $("#lieuDlg").close(); rendre(); });
  return { dessiner, parJour, conseils, maintenant, choisirLieu };
}
