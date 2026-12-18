"use strict";

/* ---------- Boîtes de dialogue intégrées (alert/confirm sont bloqués dans certains cadres) ---------- */
function demander(txt) {
  return new Promise((res) => {
    const d = document.getElementById("confirm");
    document.getElementById("confirmTxt").textContent = txt;
    d.returnValue = "";
    d.onclose = () => res(d.returnValue === "oui");
    d.showModal();
  });
}
let toastT;
function info(txt) {
  const t = document.getElementById("toast");
  t.textContent = txt; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3500);
}

/* ---------- Constantes ---------- */
const CASE_M = 0.5; // une case = 50 cm × 50 cm
const CASE_M2 = CASE_M * CASE_M;
const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
const MOIS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const ACTIONS = {
  sa: { nom: "Semer sous abri", ico: "🏠" },
  sd: { nom: "Semer en place", ico: "🌱" },
  pl: { nom: "Planter", ico: "🪴" },
  re: { nom: "Récolter", ico: "🧺" },
};
const CLE = "planif-potager-v1";
const fmt = (n, d = 0) => n.toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const $ = (s) => document.querySelector(s);

/* ---------- État ---------- */
let S = charger() || demo();
let outil = { type: "crop", id: "tomate" };
let couche = "p";
let peint = false;

function uid() { return Math.random().toString(36).slice(2, 9); }

function demo() {
  const s = { v: 1, annee: new Date().getMonth() >= 8 ? new Date().getFullYear() + 1 : new Date().getFullYear(), climat: 0, niveau: 1, planches: [] };
  const P = (nom, l, w, anFam, remplir) => {
    const p = { id: uid(), nom, cols: Math.round(l / CASE_M), rows: Math.round(w / CASE_M), anFam, cases: {} };
    remplir((r, c, cp, cs) => { p.cases[r + "," + c] = { p: cp, s: cs || "" }; });
    s.planches.push(p);
  };
  P("Planche 1", 4, 1, "fab", (set) => {
    for (let c = 0; c < 5; c++) set(0, c, "tomate", c < 3 ? "mache" : "");
    for (let c = 0; c < 3; c++) set(1, c, "basilic", "mache");
    set(1, 3, "carotte"); set(1, 4, "carotte");
    for (let c = 5; c < 8; c++) { set(0, c, "poivron"); set(1, c, "aubergine"); }
  });
  P("Planche 2", 4, 1, "sol", (set) => {
    for (let c = 0; c < 4; c++) { set(0, c, "carotte", "epinard"); set(1, c, "oignon", "epinard"); }
    for (let c = 4; c < 6; c++) { set(0, c, "laitue", "chicoree"); set(1, c, "radis", "chicoree"); }
    for (let c = 6; c < 8; c++) { set(0, c, "betterave"); set(1, c, "betterave"); }
  });
  P("Planche 3", 4, 1, "all", (set) => {
    for (let c = 0; c < 4; c++) { set(0, c, "haricot", "mache"); set(1, c, "haricot", "mache"); }
    for (let c = 4; c < 8; c++) { set(0, c, "courgette"); set(1, c, "courge"); }
  });
  P("Carré d'hiver", 2, 1, "", (set) => {
    for (let c = 0; c < 4; c++) { set(0, c, "poireau"); set(1, c, "chou"); }
  });
  return s;
}

function charger() {
  try { const s = JSON.parse(localStorage.getItem(CLE)); return s && s.planches ? s : null; } catch { return null; }
}
function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* stockage indisponible */ } }

/* ---------- Calendrier (fenêtres décalées selon le climat) ---------- */
// Transforme une liste de mois (1-12) en segments [début, fin[ sur l'axe 0-12, décalés de `d` mois.
function segments(mois, d) {
  if (!mois || !mois.length) return [];
  const m = [...new Set(mois)].sort((a, b) => a - b);
  const runs = [];
  for (const x of m) {
    const last = runs[runs.length - 1];
    if (last && last[1] === x - 1) last[1] = x; else runs.push([x - 1, x]);
  }
  const out = [];
  for (let [a, b] of runs) {
    a += d; b += d;
    if (b <= 0) out.push([a + 12, b + 12]);
    else if (a < 0) { out.push([a + 12, 12]); out.push([0, b]); }
    else if (a >= 12) out.push([a - 12, b - 12]);
    else if (b > 12) { out.push([a, 12]); out.push([0, b - 12]); }
    else out.push([a, b]);
  }
  return out;
}
// Part de la fenêtre qui tombe dans chaque mois (0-11).
function poidsMois(mois, d) {
  const w = new Array(12).fill(0);
  for (const [a, b] of segments(mois, d)) {
    for (let i = 0; i < 12; i++) w[i] += Math.max(0, Math.min(b, i + 1) - Math.max(a, i));
  }
  return w;
}
const decal = (c) => (c.id === "fraisier" ? 0 : Number(S.climat) || 0);

/* ---------- Calculs ---------- */
function bilan() {
  const parCulture = {}; // clé cropId|couche
  let casesOccupees = 0, casesTotal = 0;
  for (const p of S.planches) {
    casesTotal += p.rows * p.cols;
    for (const [k, v] of Object.entries(p.cases)) {
      const [r, c] = k.split(",").map(Number);
      if (r >= p.rows || c >= p.cols) continue;
      if (v.p) casesOccupees++;
      for (const L of ["p", "s"]) {
        if (!v[L] || !CULTURE[v[L]]) continue;
        const key = v[L] + "|" + L;
        (parCulture[key] ||= { id: v[L], couche: L, cases: 0 }).cases++;
      }
    }
  }
  const lignes = Object.values(parCulture).map((x) => {
    const c = CULTURE[x.id];
    const surface = x.cases * CASE_M2;
    const kg = surface * c.rdt * Number(S.niveau);
    return { ...x, c, surface, plants: Math.max(1, Math.round(surface * c.dens)), kg, euros: kg * c.prix };
  }).sort((a, b) => b.kg - a.kg);
  const parMois = new Array(12).fill(0).map(() => []);
  for (const l of lignes) {
    const w = poidsMois(l.c.re, decal(l.c));
    const tot = w.reduce((a, b) => a + b, 0);
    if (!tot) continue;
    w.forEach((x, i) => { if (x) parMois[i].push({ l, kg: (l.kg * x) / tot }); });
  }
  return {
    lignes, parMois,
    surfaceTotale: casesTotal * CASE_M2,
    surfaceCultivee: casesOccupees * CASE_M2,
    kg: lignes.reduce((a, l) => a + l.kg, 0),
    euros: lignes.reduce((a, l) => a + l.euros, 0),
  };
}

function estAntagoniste(a, b) {
  const A = CULTURE[a], B = CULTURE[b];
  return !!(A && B && a !== b && (A.ennemis.includes(b) || B.ennemis.includes(a)));
}
// Une culture d'après-récolte peut-elle s'installer après la culture principale ?
function enchainementOk(pid, sid) {
  const P = CULTURE[pid], Sc = CULTURE[sid];
  if (!P || !Sc) return true;
  const debutRecolte = Math.min(...(P.re.length ? P.re : [12]));
  const instal = [...(Sc.sd || []), ...(Sc.pl || [])];
  return instal.some((m) => m > debutRecolte);
}

function alertes() {
  const out = [];
  const mauvaises = new Set();
  const vu = new Set();
  for (const p of S.planches) {
    const get = (r, c, L) => (p.cases[r + "," + c] || {})[L] || "";
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      for (const L of ["p", "s"]) {
        const a = get(r, c, L);
        if (!a) continue;
        for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const b = get(r + dr, c + dc, L);
          if (b && estAntagoniste(a, b)) {
            mauvaises.add(p.id + ":" + r + "," + c + ":" + L);
            const k = p.id + [a, b].sort().join("-") + L;
            if (!vu.has(k)) { vu.add(k); out.push({ t: "assoc", txt: `${p.nom} : ${CULTURE[a].e} ${CULTURE[a].nom} et ${CULTURE[b].e} ${CULTURE[b].nom} se gênent côte à côte`, planche: p.id }); }
          }
        }
      }
      const pc = get(r, c, "p"), sc = get(r, c, "s");
      if (pc && sc && !enchainementOk(pc, sc)) {
        const k = p.id + "ench" + pc + sc;
        if (!vu.has(k)) { vu.add(k); out.push({ t: "ench", txt: `${p.nom} : ${CULTURE[sc].nom} se sème trop tôt pour suivre ${CULTURE[pc].nom}`, planche: p.id }); }
      }
    }
    if (p.anFam && p.anFam !== "aut") {
      const memes = new Set();
      for (const v of Object.values(p.cases)) if (v.p && CULTURE[v.p] && CULTURE[v.p].fam === p.anFam) memes.add(CULTURE[v.p].nom);
      if (memes.size) out.push({ t: "rota", txt: `${p.nom} : ${[...memes].join(", ")} — même famille (${FAMILLES[p.anFam].nom}) que l'an dernier, risque de maladies`, planche: p.id });
    }
  }
  return { liste: out, mauvaises };
}

function taches(mois) {
  const out = [];
  const vu = new Set();
  for (const p of S.planches) for (const [k, v] of Object.entries(p.cases)) {
    const [r, c] = k.split(",").map(Number);
    if (r >= p.rows || c >= p.cols) continue;
    for (const L of ["p", "s"]) if (v[L] && CULTURE[v[L]]) vu.add(v[L]);
  }
  for (const id of vu) {
    const c = CULTURE[id];
    for (const a of ["sa", "sd", "pl", "re"]) {
      if (poidsMois(c[a], decal(c))[mois] > 0.01) out.push({ a, c });
    }
  }
  const ordre = { sa: 0, sd: 1, pl: 2, re: 3 };
  return out.sort((x, y) => ordre[x.a] - ordre[y.a] || x.c.nom.localeCompare(y.c.nom));
}

/* ---------- Rendu ---------- */
function rendre() {
  sauver();
  const B = bilan();
  const A = alertes();
  $("#annee").textContent = S.annee;
  $("#climatLabel").textContent = { "-0.5": "climat doux", "0": "climat tempéré", "0.5": "climat frais", "1": "montagne" }[String(S.climat)] || "";
  rendreKpis(B, A);
  rendreJardin(A);
  rendreFiche();
  rendreAlertes(A);
  const m = new Date().getMonth();
  rendreTaches("#tachesMois", taches(m));
  rendreTaches("#tachesMois2", taches(m));
  rendreTaches("#tachesSuiv", taches((m + 1) % 12));
  $("#titreMois").textContent = "✅ À faire en " + MOIS_LONG[m];
  $("#titreMoisSuiv").textContent = "🔜 En " + MOIS_LONG[(m + 1) % 12];
  rendreGantt();
  rendreRecoltes(B);
}

function rendreKpis(B, A) {
  const occ = B.surfaceTotale ? Math.round((100 * B.surfaceCultivee) / B.surfaceTotale) : 0;
  const nb = new Set(B.lignes.map((l) => l.id)).size;
  $("#kpis").innerHTML = `
    <div class="kpi"><b>${fmt(B.surfaceCultivee, 1)} m²</b><span>cultivés sur ${fmt(B.surfaceTotale, 1)} m² (${occ} %)</span></div>
    <div class="kpi"><b>${nb}</b><span>légumes différents</span></div>
    <div class="kpi vert"><b>${fmt(B.kg)} kg</b><span>de récolte estimée</span></div>
    <div class="kpi or"><b>${fmt(B.euros)} €</b><span>de légumes bio économisés</span></div>
    <button class="kpi ${A.liste.length ? "rouge" : "ok"}" id="kpiAlertes"><b>${A.liste.length ? A.liste.length + " ⚠️" : "✔"}</b><span>${A.liste.length ? "point(s) à corriger" : "plan cohérent"}</span></button>`;
  $("#kpiAlertes").onclick = () => { ouvrirOnglet("plan"); $("#alertes").scrollIntoView({ behavior: "smooth", block: "center" }); };
}

function listeCultures() {
  const q = $("#recherche").value.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const html = [];
  for (const [fk, f] of Object.entries(FAMILLES)) {
    const cs = CULTURES.filter((c) => c.fam === fk && c.nom.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(q));
    if (!cs.length) continue;
    html.push(`<div class="fam" style="--fam:${f.couleur}">${f.nom}</div>`);
    for (const c of cs) {
      html.push(`<button class="cult ${outil.type === "crop" && outil.id === c.id ? "sel" : ""}" data-id="${c.id}" style="--c:${c.c}"><span class="pastille">${c.e}</span>${esc(c.nom)}</button>`);
    }
  }
  $("#listeCultures").innerHTML = html.join("") || '<p class="note">Aucune culture trouvée.</p>';
  document.querySelectorAll(".tool").forEach((b) => b.classList.toggle("sel", outil.type === b.dataset.tool));
}

function rendreJardin(A) {
  const sel = outil.type === "crop" ? CULTURE[outil.id] : null;
  const aides = {
    crop: sel ? `Cliquez ou glissez sur les cases pour placer <b>${sel.e} ${esc(sel.nom)}</b> (${couche === "p" ? "culture principale" : "après récolte"}). Contour vert = bon voisin, rouge = mauvais voisin.` : "",
    erase: "Gomme : cliquez ou glissez sur les cases à vider.",
    pick: "Cliquez une case pour afficher sa fiche.",
  };
  $("#aide").innerHTML = (aides[outil.type] || "") + ` <span class="echelle">1 case = 50 × 50 cm</span>`;
  const html = S.planches.map((p) => {
    let cells = "";
    let surf = 0, kg = 0;
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      const v = p.cases[r + "," + c] || {};
      const id = v[couche];
      const cu = CULTURE[id];
      if (v.p && CULTURE[v.p]) { surf += CASE_M2; kg += CASE_M2 * CULTURE[v.p].rdt * S.niveau; }
      if (v.s && CULTURE[v.s]) kg += CASE_M2 * CULTURE[v.s].rdt * S.niveau;
      const cls = ["case"];
      if (A.mauvaises.has(p.id + ":" + r + "," + c + ":" + couche)) cls.push("mauvais");
      if (sel && cu) { if (sel.amis.includes(id) || cu.amis.includes(sel.id)) cls.push("ami"); else if (estAntagoniste(sel.id, id)) cls.push("ennemi"); }
      let inner = "";
      if (cu) inner = `<span class="em">${cu.e}</span>`;
      else if (couche === "s" && CULTURE[v.p]) inner = `<span class="fantome">${CULTURE[v.p].e}</span>`;
      if (couche === "p" && CULTURE[v.s]) inner += `<span class="apres" title="Ensuite : ${esc(CULTURE[v.s].nom)}">${CULTURE[v.s].e}</span>`;
      cells += `<div class="${cls.join(" ")}" data-p="${p.id}" data-r="${r}" data-c="${c}" style="${cu ? `--c:${cu.c}` : ""}" title="${cu ? esc(cu.nom) : ""}">${inner}</div>`;
    }
    const opts = ['<option value="">— inconnue —</option>', ...Object.entries(FAMILLES).map(([k, f]) => `<option value="${k}" ${p.anFam === k ? "selected" : ""}>${f.nom}</option>`)].join("");
    return `<article class="planche" data-id="${p.id}">
      <header>
        <input class="nom" value="${esc(p.nom)}" data-act="nom" aria-label="Nom de la planche">
        <span class="dims"><input type="number" min="0.5" max="30" step="0.5" value="${p.cols * CASE_M}" data-act="l" aria-label="Longueur (m)"> × <input type="number" min="0.5" max="10" step="0.5" value="${p.rows * CASE_M}" data-act="w" aria-label="Largeur (m)"> m</span>
        <button class="mini" data-act="suppr" title="Supprimer la planche">🗑</button>
      </header>
      <div class="grille" style="grid-template-columns:repeat(${p.cols}, var(--case))">${cells}</div>
      <footer>
        <label>L'an dernier : <select data-act="anFam">${opts}</select></label>
        <span>${fmt(surf, 2)} m² · <b>${fmt(kg, 1)} kg</b></span>
      </footer>
    </article>`;
  }).join("");
  $("#jardin").innerHTML = html || '<p class="vide">Aucune planche. Ajoutez votre première planche avec « ＋ Planche ».</p>';
}

function miniCal(c) {
  const d = decal(c);
  const ligne = (a) => {
    const w = poidsMois(c[a], d);
    return `<div class="mc-l"><span>${ACTIONS[a].ico}</span>${w.map((x) => `<i class="${x > 0.01 ? "on-" + a : ""}"></i>`).join("")}</div>`;
  };
  return `<div class="minical"><div class="mc-l mc-h"><span></span>${MOIS.map((m) => `<i>${m[0]}</i>`).join("")}</div>${["sa", "sd", "pl", "re"].filter((a) => c[a] && c[a].length).map(ligne).join("")}</div>`;
}

function rendreFiche() {
  const c = outil.type === "crop" ? CULTURE[outil.id] : null;
  if (!c) { $("#fiche").innerHTML = `<h3>Fiche culture</h3><p class="note">Choisissez une culture dans la liste pour voir son calendrier et ses voisins.</p>`; return; }
  const noms = (ids) => ids.filter((i) => CULTURE[i]).map((i) => `${CULTURE[i].e} ${CULTURE[i].nom}`).join(", ") || "—";
  const ecart = Math.sqrt(1 / c.dens) * 100;
  $("#fiche").innerHTML = `
    <h3><span class="pastille" style="--c:${c.c}">${c.e}</span> ${esc(c.nom)} <small style="color:${FAMILLES[c.fam].couleur}">${FAMILLES[c.fam].nom}</small></h3>
    ${miniCal(c)}
    <dl class="fiche-info">
      <dt>Densité</dt><dd>${fmt(c.dens, c.dens < 10 ? 1 : 0)} plants/m² (≈ ${fmt(ecart)} cm entre plants) · ${fmt(c.dens * CASE_M2, 1)} par case</dd>
      <dt>Rendement</dt><dd>${fmt(c.rdt * S.niveau, 1)} kg/m²</dd>
      <dt>👍 Bons voisins</dt><dd>${noms(c.amis)}</dd>
      <dt>👎 À éloigner</dt><dd>${noms(c.ennemis)}</dd>
    </dl>`;
}

function rendreAlertes(A) {
  $("#alertes").innerHTML = A.liste.length
    ? A.liste.map((a) => `<li class="al-${a.t}">${a.t === "rota" ? "🔁" : a.t === "ench" ? "⏱️" : "💥"} ${esc(a.txt)}</li>`).join("")
    : '<li class="ok">Aucun conflit : associations, rotation et enchaînements sont bons.</li>';
}

function rendreTaches(sel, liste) {
  $(sel).innerHTML = liste.length
    ? liste.map((t) => `<li><span class="act act-${t.a}">${ACTIONS[t.a].ico} ${ACTIONS[t.a].nom}</span> ${t.c.e} ${esc(t.c.nom)}</li>`).join("")
    : '<li class="note">Rien de prévu pour vos cultures : profitez-en pour préparer le sol et pailler.</li>';
}

function rendreGantt() {
  const B = bilan();
  const now = new Date();
  const pos = now.getMonth() + (now.getDate() - 1) / 31;
  let html = `<div class="g-row g-head"><div class="g-nom"></div><div class="g-axe">${MOIS.map((m) => `<span>${m}</span>`).join("")}</div></div>`;
  const lignes = [...B.lignes].sort((a, b) => a.couche.localeCompare(b.couche) || a.c.nom.localeCompare(b.c.nom));
  if (!lignes.length) html += '<p class="note">Placez des cultures sur le plan pour voir leur calendrier.</p>';
  for (const l of lignes) {
    const d = decal(l.c);
    let bars = "";
    for (const a of ["sa", "sd", "pl", "re"]) {
      for (const [x, y] of segments(l.c[a], d)) bars += `<i class="bar b-${a}" style="left:${(x / 12) * 100}%;width:${((y - x) / 12) * 100}%" title="${ACTIONS[a].nom}"></i>`;
    }
    html += `<div class="g-row"><div class="g-nom"><span class="pastille" style="--c:${l.c.c}">${l.c.e}</span>${esc(l.c.nom)}${l.couche === "s" ? ' <small>🍂</small>' : ""}<small class="g-q">${fmt(l.plants)} pl.</small></div><div class="g-axe">${bars}<b class="today" style="left:${(pos / 12) * 100}%"></b></div></div>`;
  }
  $("#gantt").innerHTML = html;
}

function rendreRecoltes(B) {
  const totMois = B.parMois.map((m) => m.reduce((a, x) => a + x.kg, 0));
  const max = Math.max(1, ...totMois);
  const pic = totMois.indexOf(Math.max(...totMois));
  const moisActifs = totMois.filter((x) => x >= max * 0.15).length;
  $("#resumeRecolte").innerHTML = B.kg
    ? `≈ <b>${fmt(B.kg)} kg</b> dans la saison, soit environ <b>${fmt(B.kg / Math.max(1, moisActifs * 4.3), 1)} kg par semaine</b> sur les ${moisActifs} mois forts. Pic en ${MOIS_LONG[pic]} (${fmt(totMois[pic])} kg).`
    : "Placez des cultures sur le plan pour estimer vos récoltes.";
  $("#graph").innerHTML = totMois.map((t, i) => {
    const pile = B.parMois[i].sort((a, b) => b.kg - a.kg).map((x) => `<i style="height:${(x.kg / max) * 100}%;--c:${x.l.c.c}" data-info="${esc(x.l.c.nom)} : ${fmt(x.kg, 1)} kg"></i>`).join("");
    return `<div class="col"><span class="val">${t >= 0.5 ? fmt(t) : ""}</span><div class="pile">${pile}</div><span class="mois ${i === new Date().getMonth() ? "cur" : ""}">${MOIS[i]}</span></div>`;
  }).join("");
  const rows = B.lignes.map((l) => {
    const periode = periodeTexte(l.c.re, decal(l.c));
    return `<tr><td><span class="pastille" style="--c:${l.c.c}">${l.c.e}</span>${esc(l.c.nom)}${l.couche === "s" ? " <small>🍂</small>" : ""}</td><td>${fmt(l.surface, 2)} m²</td><td>${fmt(l.plants)}</td><td><b>${fmt(l.kg, 1)} kg</b></td><td>${fmt(l.euros)} €</td><td>${periode}</td></tr>`;
  }).join("");
  $("#tableRecolte").innerHTML = `<thead><tr><th>Culture</th><th>Surface</th><th>Plants</th><th>Récolte</th><th>Valeur</th><th>Récolte en</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="note">Aucune culture placée.</td></tr>'}</tbody>${rows ? `<tfoot><tr><td>Total</td><td>${fmt(B.lignes.filter((l) => l.couche === "p").reduce((a, l) => a + l.surface, 0), 2)} m²</td><td>${fmt(B.lignes.reduce((a, l) => a + l.plants, 0))}</td><td><b>${fmt(B.kg)} kg</b></td><td><b>${fmt(B.euros)} €</b></td><td></td></tr></tfoot>` : ""}`;
}

// « Juil → Oct », ou « Oct → Mar » pour une récolte qui passe l'hiver.
function periodeTexte(mois, d) {
  const segs = segments(mois, d).sort((a, b) => a[0] - b[0]);
  if (!segs.length) return "—";
  if (segs.length > 1 && segs[0][0] <= 0 && segs[segs.length - 1][1] >= 12) {
    const premier = segs.shift();
    segs[segs.length - 1] = [segs[segs.length - 1][0], premier[1] + 12];
  }
  const m = (x) => MOIS[((Math.floor(x) % 12) + 12) % 12];
  return segs.map(([a, b]) => (b - a <= 1.01 ? m(a) : `${m(a)} → ${m(Math.ceil(b) - 1)}`)).join(", ");
}

/* ---------- Interaction : peinture des cases ---------- */
function appliquer(el) {
  if (!el || !el.classList.contains("case")) return false;
  const p = S.planches.find((x) => x.id === el.dataset.p);
  const k = el.dataset.r + "," + el.dataset.c;
  const v = p.cases[k] || { p: "", s: "" };
  if (outil.type === "pick") {
    const id = v[couche] || v.p;
    if (id) { outil = { type: "crop", id }; listeCultures(); rendreFiche(); rendreJardin(alertes()); }
    return false;
  }
  const nv = outil.type === "erase" ? "" : outil.id;
  if (v[couche] === nv) return false;
  v[couche] = nv;
  if (!v.p && !v.s) delete p.cases[k]; else p.cases[k] = v;
  // mise à jour immédiate de la case pendant le geste
  const cu = CULTURE[nv];
  el.style.setProperty("--c", cu ? cu.c : "");
  if (!cu) el.style.removeProperty("--c");
  el.innerHTML = cu ? `<span class="em">${cu.e}</span>` : "";
  return true;
}

const jardin = $("#jardin");
jardin.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".case");
  if (!el) return;
  e.preventDefault();
  peint = outil.type !== "pick";
  appliquer(el);
});
jardin.addEventListener("pointermove", (e) => {
  if (!peint) return;
  appliquer(document.elementFromPoint(e.clientX, e.clientY)?.closest(".case"));
});
window.addEventListener("pointerup", () => { if (peint) { peint = false; rendre(); } });
window.addEventListener("pointercancel", () => { if (peint) { peint = false; rendre(); } });

jardin.addEventListener("change", (e) => {
  const art = e.target.closest(".planche");
  if (!art) return;
  const p = S.planches.find((x) => x.id === art.dataset.id);
  const act = e.target.dataset.act;
  if (act === "nom") p.nom = e.target.value.trim() || "Planche";
  if (act === "anFam") p.anFam = e.target.value;
  if (act === "l" || act === "w") {
    const n = Math.max(1, Math.min(act === "l" ? 60 : 20, Math.round(Number(e.target.value) / CASE_M) || 1));
    if (act === "l") p.cols = n; else p.rows = n;
    for (const k of Object.keys(p.cases)) { const [r, c] = k.split(",").map(Number); if (r >= p.rows || c >= p.cols) delete p.cases[k]; }
  }
  rendre();
});
jardin.addEventListener("click", async (e) => {
  const b = e.target.closest('[data-act="suppr"]');
  if (!b) return;
  const p = S.planches.find((x) => x.id === b.closest(".planche").dataset.id);
  if (Object.keys(p.cases).length && !(await demander(`Supprimer « ${p.nom} » et ses cultures ?`))) return;
  S.planches = S.planches.filter((x) => x !== p);
  rendre();
});

$("#btnAjoutPlanche").onclick = () => {
  S.planches.push({ id: uid(), nom: "Planche " + (S.planches.length + 1), cols: 8, rows: 2, anFam: "", cases: {} });
  rendre();
  jardin.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

$("#listeCultures").addEventListener("click", (e) => {
  const b = e.target.closest(".cult");
  if (!b) return;
  outil = { type: "crop", id: b.dataset.id };
  listeCultures(); rendreFiche(); rendreJardin(alertes());
});
document.querySelectorAll(".tool").forEach((b) => b.addEventListener("click", () => {
  outil = { type: b.dataset.tool };
  listeCultures(); rendreFiche(); rendreJardin(alertes());
}));
$("#recherche").addEventListener("input", listeCultures);

document.querySelectorAll(".couche").forEach((b) => b.addEventListener("click", () => {
  couche = b.dataset.couche;
  document.querySelectorAll(".couche").forEach((x) => x.classList.toggle("active", x === b));
  rendreJardin(alertes());
}));

function ouvrirOnglet(t) {
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === t));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + t));
}
document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => ouvrirOnglet(b.dataset.tab)));

/* Infobulle du graphique */
const bulle = $("#bulle");
$("#graph").addEventListener("pointermove", (e) => {
  const i = e.target.closest("[data-info]");
  if (!i) { bulle.hidden = true; return; }
  bulle.textContent = i.dataset.info;
  bulle.hidden = false;
  bulle.style.left = e.clientX + 12 + "px";
  bulle.style.top = e.clientY - 30 + "px";
});
$("#graph").addEventListener("pointerleave", () => { bulle.hidden = true; });

/* ---------- Réglages ---------- */
const dlg = $("#reglages");
$("#btnReglages").onclick = () => {
  $("#inAnnee").value = S.annee;
  $("#inClimat").value = String(S.climat);
  $("#inNiveau").value = String(S.niveau);
  dlg.showModal();
};
$("#inAnnee").onchange = (e) => { S.annee = Number(e.target.value) || S.annee; rendre(); };
$("#inClimat").onchange = (e) => { S.climat = Number(e.target.value); rendre(); };
$("#inNiveau").onchange = (e) => { S.niveau = Number(e.target.value); rendre(); };
$("#btnExport").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
  a.download = `potager-${S.annee}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#btnCopie").onclick = async () => {
  try { await navigator.clipboard.writeText(JSON.stringify(S)); info("Sauvegarde copiée : collez-la dans un fichier .json pour la garder."); }
  catch { info("Copie refusée par le navigateur : utilisez « Sauvegarder (fichier) »."); }
};
$("#inImport").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const s = JSON.parse(await f.text());
    if (!Array.isArray(s.planches)) throw new Error();
    S = s; rendre(); dlg.close();
    info("Sauvegarde chargée ✔");
  } catch { info("Ce fichier n'est pas une sauvegarde Planif'Potager."); }
  e.target.value = "";
};
$("#btnPrint").onclick = () => { dlg.close(); setTimeout(() => window.print(), 100); };
$("#btnSaison").onclick = async () => {
  if (!(await demander(`Passer à la saison ${S.annee + 1} ? Pensez à sauvegarder d'abord si vous voulez garder ce plan. La famille principale de chaque planche sera mémorisée pour la rotation, puis le plan sera vidé.`))) return;
  for (const p of S.planches) {
    const compte = {};
    for (const v of Object.values(p.cases)) if (v.p && CULTURE[v.p]) compte[CULTURE[v.p].fam] = (compte[CULTURE[v.p].fam] || 0) + 1;
    p.anFam = Object.entries(compte).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
    p.cases = {};
  }
  S.annee++;
  rendre(); dlg.close();
};
$("#btnReset").onclick = async () => {
  if (!(await demander("Effacer tout le potager et repartir de zéro ?"))) return;
  S = { v: 1, annee: S.annee, climat: S.climat, niveau: S.niveau, planches: [{ id: uid(), nom: "Planche 1", cols: 8, rows: 2, anFam: "", cases: {} }] };
  rendre(); dlg.close();
};

/* ---------- Démarrage ---------- */
listeCultures();
rendre();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
