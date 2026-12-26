<?php
/* Tableau de bord des visites et liste d'attente de la « Version complète » de Mister Potager.
   POST (JSON) { quoi: "ouverture" | "clic", retour? } compte du jour, sans rien sur la personne
               { quoi: "inscrit", email, accord }     ajoute l'adresse
               { quoi: "retrait", email }             l'efface, de la liste d'attente ET des nouvelles
               { quoi: "usage", choix }               compte une réponse à « Votre potager, c'est pour… », sans rien sur la personne
               { quoi: "nouvelles", email, choix, accord } garde l'adresse, la réponse, la date et le texte de l'accord
               { quoi: "essai" }                      dit si le serveur peut enregistrer
   GET ?bilan=<clé>                                   la page des résultats
   Les données sont rangées HORS de public_html : la mise en ligne vide ce dossier.
   Seule l'empreinte de la clé est ici : le dépôt est public. */
const EMPREINTE = '91705b60932a9ae02b70a4f098b172c4ec45df71ea120c4114b71478e5ac229a';
const MAX_PAR_JOUR = 500; // au-delà, un robot
// Réponses possibles à la question d'ouverture ; « passe » : la personne n'a pas répondu.
const CHOIX = ['plaisir' => 'Le plaisir et la table', 'surplus' => 'Manger et vendre un peu le surplus', 'revenu' => 'En tirer un revenu', 'passe' => 'Passé'];
// Texte exact de la case cochée, gardé avec chaque adresse (preuve de l'accord). Le changer = nouvelle version.
const ACCORD_NOUVELLES = "J'accepte de recevoir par e-mail des nouvelles et des conseils de Mister Potager. (v1)";
const PAGE = <<<'HTML'
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tableau de bord · Mister Potager</title><link rel="icon" href="icones/mister-64.png" type="image/png">
<style>
@font-face { font-family: "Outfit"; src: url("polices/outfit.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
:root { color-scheme: light; --vert: #1f4d2b; --feuille: #5f9a4a; --herbe: #dfe9d3; --fond: #f6f7f2; --encre: #1d2a1f; --gris: #5f6a60; --ligne: #e3e7dd; }
* { box-sizing: border-box; min-width: 0; } html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { margin: 0; background: var(--fond); color: var(--encre); font: 16px/1.45 "Outfit", system-ui, sans-serif; padding: 0 max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left)); }
main { max-width: 980px; margin: 0 auto; display: grid; gap: 14px; } h1, h2, p { margin: 0; } h1 { font-size: 21px; font-weight: 650; line-height: 1.15; } h2 { font-size: 18px; font-weight: 600; } small, .doux { color: var(--gris); font-size: 14px; }
button { font: inherit; color: inherit; cursor: pointer; } :focus-visible { outline: 3px solid var(--feuille); outline-offset: 2px; }
header { max-width: 980px; margin: 0 auto; display: flex; align-items: center; gap: 12px; padding: 16px 0 14px; } header img { width: 44px; height: 44px; border-radius: 12px; } header div { flex: 1; }
.btn { border: 1.5px solid var(--ligne); background: #fff; border-radius: 12px; padding: 8px 14px; min-height: 42px; font-weight: 500; } .rond { width: 44px; padding: 0; display: grid; place-items: center; border-radius: 50%; }
.per { display: flex; gap: 4px; background: #e9ede3; border-radius: 14px; padding: 4px; max-width: 420px; } .per button { flex: 1; border: 0; background: none; border-radius: 11px; min-height: 40px; padding: 4px 8px; } .per [aria-pressed="true"] { background: var(--vert); color: #fff; font-weight: 600; }
.heros { background: var(--vert); color: #fff; border-radius: 22px; padding: 20px; display: grid; gap: 14px; } .heros .n { display: flex; align-items: center; gap: 14px; } .heros b { flex: none; font-size: 68px; line-height: .95; font-weight: 700; letter-spacing: -.02em; } .heros .n span { font-size: 18px; line-height: 1.25; } .heros .n small { display: block; color: #cfe0c8; }
.avis { background: rgba(255,255,255,.12); border-radius: 14px; padding: 11px 14px; font-size: 15.5px; } .avis strong { font-weight: 650; }
.carte { background: #fff; border-radius: 20px; padding: 18px; display: grid; gap: 14px; align-content: start; }
.etape { display: grid; grid-template-columns: 1fr auto; gap: 5px 10px; align-items: baseline; } .etape b { font-size: 24px; line-height: 1.1; font-weight: 650; } .etape .rail { grid-column: 1 / -1; height: 14px; border-radius: 5px; background: #eef2e8; } .etape .rail i { display: block; height: 100%; min-width: 0; border-radius: 0 4px 4px 0; background: var(--feuille); } .etape small { grid-column: 1 / -1; }
.graph { position: relative; display: grid; gap: 12px; touch-action: pan-y; border-radius: 8px; } .rang header { padding: 0 0 4px; margin: 0; display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; font-weight: 500; } .rang header small { font-weight: 400; }
.bars { display: flex; align-items: flex-end; height: 76px; border-bottom: 1px solid #cfd6c8; } .bars i { flex: 1 1 0; height: 100%; display: flex; align-items: flex-end; justify-content: center; } .bars i::before { content: ""; width: calc(100% - 2px); max-width: 24px; height: var(--h); background: var(--feuille); border-radius: 4px 4px 0 0; } .bars i.la { background: #eef2e8; } .bars i.la::before { background: var(--vert); }
.dates { display: flex; justify-content: space-between; margin-top: -6px; font-size: 13.5px; color: var(--gris); } .bulle { position: absolute; z-index: 2; top: -8px; transform: translate(-50%, -100%); background: var(--encre); color: #fff; border-radius: 12px; padding: 9px 13px; font-size: 14.5px; pointer-events: none; width: max-content; max-width: 100%; line-height: 1.4; } .bulle b { display: block; } .bulle[hidden] { display: none; }
.moi { grid-template-columns: 1fr auto; align-items: center; } .moi p { margin-top: 4px; } @media (max-width: 480px) { .moi { grid-template-columns: 1fr; } }
ul { list-style: none; margin: 0; padding: 0; } #adr li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 0; border-top: 1px solid var(--ligne); } #adr li span { overflow-wrap: anywhere; } #adr small { flex: none; } .tete { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
[hidden] { display: none !important; } .vide { background: var(--fond); border-radius: 14px; padding: 16px; text-align: center; color: var(--gris); } details summary { cursor: pointer; padding: 6px 0; font-weight: 500; } table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; } th, td { text-align: right; padding: 8px 4px; border-top: 1px solid var(--ligne); font-weight: 400; } th { color: var(--gris); font-size: 14px; } th:first-child, td:first-child { text-align: left; }
.deux { display: grid; gap: 14px; }
.mailf { display: grid; gap: 10px; max-width: 460px; } .mailf label { display: grid; gap: 4px; font-size: 15px; } .mailf input { font: inherit; min-height: 44px; border: 1.5px solid var(--ligne); border-radius: 10px; padding: 0 12px; }
@media (min-width: 760px) { .deux { grid-template-columns: 2fr 3fr; } .heros { grid-template-columns: auto 1fr; align-items: center; gap: 28px; padding: 24px 28px; } }
@media (max-width: 330px) { h1 { font-size: 19px; } .per button { font-size: 14.5px; padding: 4px 2px; white-space: nowrap; } .heros b { font-size: 52px; } .carte { padding: 14px; } }
</style>
</head>
<body>
<header><img src="icones/mister-192.png" alt=""><div><h1>Tableau de bord</h1><small id="maj"></small></div><button type="button" class="btn rond" id="re" aria-label="Actualiser" title="Actualiser"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/></svg></button></header>
<main>
  <div class="per" role="group" aria-label="Période"><button type="button" data-p="7">7 jours</button><button type="button" data-p="30">30 jours</button><button type="button" data-p="0">Tout</button></div>
  <section class="heros"><div class="n"><b id="nI"></b><span><span id="nIt"></span><small id="nIs"></small></span></div><p class="avis" id="avis"></p></section>
  <div class="deux">
    <section class="carte"><h2 id="entT"></h2><div id="ent" style="display:grid;gap:16px"></div></section>
    <section class="carte"><h2>Jour par jour</h2><div class="graph" id="graph" tabindex="0" role="group" aria-label="Chiffres par jour. Flèches gauche et droite pour changer de jour."></div><p class="doux" id="lire" role="status">Touchez un jour pour voir ses chiffres.</p></section>
  </div>
  <section class="carte moi"><div><h2>Vos visites</h2><p class="doux" id="moiE" role="status"></p></div><button type="button" class="btn" id="moiB"></button></section>
  <section class="carte" id="mailC"><h2>E-mails de connexion</h2><p class="doux" id="mailE">…</p>
    <form id="mailF" class="mailf"><label>Adresse de la boîte e-mail Hostinger<input type="email" id="mailA" autocomplete="username" placeholder="contact@mondomaine.fr" required></label><label>Son mot de passe<input type="password" id="mailM" autocomplete="current-password" required></label><button class="btn" id="mailB">Brancher et envoyer un e-mail d'essai</button><small>Le mot de passe est gardé sur le serveur, hors du site, jamais affiché ni envoyé ailleurs. Il ne sert qu'à envoyer les codes de connexion.</small></form></section>
  <section class="carte" id="usageC"><div class="tete"><h2>Votre potager, c'est pour…</h2><button type="button" class="btn" id="copierN">Copier les e-mails</button></div><p class="doux" id="usageT"></p><div id="usage"></div><p class="doux">Adresses laissées pour les nouvelles et conseils, avec la réponse choisie. Liste à part de celle de la version complète.</p></section>
  <section class="carte" id="adrC"><div class="tete"><h2 id="adrT"></h2><button type="button" class="btn" id="copier">Copier tout</button></div><ul id="adr"></ul></section>
  <section class="carte"><details><summary>Voir le tableau des chiffres</summary><table><thead><tr id="tabT"></tr></thead><tbody id="tab"></tbody></table></details><p class="doux">Chaque appareil compte une seule fois comme nouveau visiteur. S'il revient un autre jour, c'est un retour. Une personne avec un téléphone et un ordinateur compte donc deux fois. Avant le 24 décembre 2026, les retours n'étaient pas repérés. Vos appareils reconnus ne sont pas comptés. Gardez l'adresse de cette page pour vous : elle montre les e-mails.</p></section>
</main>
<script>
"use strict";
const DON = "%DON%", $ = (s) => document.querySelector(s), f = (n) => n.toLocaleString("fr-FR"), s = (n) => (n > 1 ? "s" : ""), pct = (a, b) => (b ? `${f(Math.round((100 * a) / b))} %` : "–");
const jour = (k) => { const [a, m, j] = k.split("-").map(Number); return new Date(a, m - 1, j); }, cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, court = (k) => jour(k).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const NOMS = ["Nouveaux", "Retours", "Clics", "Inscrits"], TITRES = ["Nouveaux visiteurs", "Retours", "Clics", "Inscrits"], unite = (n, q) => (q ? NOMS[q].toLowerCase().slice(0, n > 1 ? undefined : -1) : n > 1 ? "nouveaux" : "nouveau"); let per = 30, L = [], ici = -1;
// Le bouton « Version complète » est caché dans l'app : clics et inscriptions ne veulent plus rien dire. Remettre à true avec lui (index.html, #btnComplete).
const OFFRE = false, COLS = OFFRE ? [0, 1, 2, 3] : [0, 1];
function periode() {
  const auj = jour(DON.auj), prem = Object.keys(DON.jours).sort()[0] || DON.auj, d = per ? new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - per + 1) : jour(prem), out = [];
  if (!per) { const m = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - 6); if (d > m) d.setTime(m.getTime()); }
  for (; d <= auj; d.setDate(d.getDate() + 1)) { const k = cle(d); out.push({ k, v: DON.jours[k] || [0, 0, 0, 0] }); }
  return out;
}
// Longue période : une barre par semaine, sinon elles deviennent illisibles.
function grouper(l) { if (l.length <= 62) return l.map((x) => ({ ...x, n: court(x.k) })); const g = []; for (let i = l.length; i > 0; i -= 7) { const t = l.slice(Math.max(0, i - 7), i); g.unshift({ k: t[0].k, n: `${court(t[0].k)} au ${court(t.at(-1).k)}`, v: [0, 1, 2, 3].map((q) => t.reduce((a, x) => a + x.v[q], 0)) }); } return g; }
function dessiner() {
  const T = periode(), [v, r, c, i] = [0, 1, 2, 3].map((q) => T.reduce((a, x) => a + x.v[q], 0)); L = grouper(T); ici = -1;
  document.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.p === per));
  $("#maj").textContent = `Mis à jour à ${DON.heure}`; const sur = per ? ` en ${per} jours` : "", N = OFFRE ? i : v;
  $("#nI").textContent = f(N); $("#nI").style.fontSize = N > 999 ? "44px" : ""; $("#nIt").textContent = OFFRE ? `personne${s(i)} inscrite${s(i)}${sur}` : `nouveau${v > 1 ? "x" : ""} visiteur${s(v)}${sur}`; $("#nIs").textContent = OFFRE ? "pour la version complète" : avant(v);
  const rien = "<strong>Pas encore de visiteur sur cette période.</strong> Les chiffres arriveront avec vos premières vidéos.", tot = `<strong>Trop tôt pour conclure.</strong> Attendez au moins 100 nouveaux visiteurs avant de juger ${OFFRE ? "l'offre" : "l'app"}.`;
  $("#avis").innerHTML = !v && !r ? rien : v < 100 ? tot : OFFRE ? (i / v >= 0.03 ? `<strong>Bon signe.</strong> ${pct(i, v)} des visiteurs laissent un e-mail.` : c / v >= 0.05 ? `<strong>L'offre attire l'œil, sans convaincre.</strong> ${pct(c, v)} de clics, mais peu d'inscriptions.` : "<strong>L'offre attire peu pour l'instant.</strong> Essayez d'en parler dans une vidéo, ou de changer la promesse.")
    : r / (v + r) >= 0.2 ? `<strong>Bon signe : on revient sur l'app.</strong> ${pct(r, v + r)} des visites viennent de personnes déjà venues.` : `<strong>On vient, mais on revient peu.</strong> ${r ? `Seulement ${pct(r, v + r)} des visites sont des retours.` : "Aucun retour pour l'instant."}`;
  const max = Math.max(v, r, ...(OFFRE ? [c, i] : []), 1); $("#entT").textContent = OFFRE ? "De la visite à l'inscription" : "Reviennent-ils ?";
  $("#ent").innerHTML = (OFFRE ? [[v, "Nouveaux visiteurs", r ? `et ${f(r)} retour${s(r)} de personnes déjà venues` : "aucun retour pour l'instant"], [c, "Clics", v && c <= v ? `${pct(c, v)} des visiteurs` : "sur « Version complète »"], [i, "Inscrits", c && i <= c ? `${pct(i, c)} des clics` : "ont laissé leur e-mail"]]
    : [[v, "Nouveaux visiteurs", "venus pour la première fois"], [r, "Retours", r ? "déjà venus un autre jour" : "personne n'est encore revenu"]]).map(([n, t, q]) => `<div class="etape"><span>${t}</span><b>${f(n)}</b><div class="rail"><i style="width:${(100 * n) / max}%"></i></div><small>${q}</small></div>`).join("");
  $("#graph").innerHTML = COLS.map((q) => { const t = TITRES[q], m = Math.max(...L.map((x) => x.v[q])); return `<div class="rang"><header><span>${t}</span><small>${m ? `au plus ${f(m)} ${L.length < T.length ? "par semaine" : "par jour"}` : "aucun"}</small></header><div class="bars" aria-hidden="true">${L.map((x) => `<i style="--h:${m ? (100 * x.v[q]) / m : 0}%"></i>`).join("")}</div></div>`; }).join("") + `<div class="dates"><span>${court(T[0].k)}</span><span>aujourd'hui</span></div><div class="bulle" id="bulle" hidden></div>`;
  $("#tabT").innerHTML = "<th>Jour" + COLS.map((q) => `<th>${NOMS[q]}`).join("");
  $("#tab").innerHTML = [...T].reverse().filter((x) => COLS.some((q) => x.v[q])).map((x) => `<tr><td>${court(x.k)}${COLS.map((q) => `<td>${f(x.v[q])}`).join("")}</tr>`).join("") || '<tr><td colspan="${COLS.length + 1}">Rien sur cette période.</tr>';
}
// « contre 40 les 30 jours d'avant » : seulement si l'app était déjà en ligne pendant toute cette période.
function avant(v) {
  if (!per) return "depuis le début"; const a = jour(DON.auj), k = (n) => cle(new Date(a.getFullYear(), a.getMonth(), a.getDate() - n)), de = k(2 * per - 1), fin = k(per), J = Object.keys(DON.jours).sort();
  return J.length && J[0] <= de ? `contre ${f(J.filter((x) => x >= de && x <= fin).reduce((n, x) => n + DON.jours[x][0], 0))} les ${per} jours d'avant` : "qui découvrent l'app";
}
function montrer(i) {
  if (i === ici) return; ici = i; const g = $("#graph"), b = $("#bulle"); g.querySelectorAll(".bars").forEach((r) => [...r.children].forEach((x, j) => x.classList.toggle("la", j === i))); b.hidden = i < 0; if (i < 0) return;
  const x = L[i], t = COLS.map((q) => `${f(x.v[q])} ${unite(x.v[q], q)}`); b.innerHTML = `<b>${x.n}</b>${t.join(" · ")}`; $("#lire").textContent = `${x.n} : ${t.join(", ")}.`;
  const w = g.clientWidth, d = b.offsetWidth / 2; b.style.left = Math.max(d, Math.min(w - d, ((i + 0.5) * w) / L.length)) + "px";
}
const G = $("#graph"), viser = (e) => { const r = G.getBoundingClientRect(); montrer(Math.max(0, Math.min(L.length - 1, Math.floor(((e.clientX - r.left) * L.length) / r.width)))); };
G.addEventListener("pointermove", viser); G.addEventListener("pointerdown", viser); G.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && montrer(-1)); G.addEventListener("blur", () => montrer(-1));
G.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); montrer(ici < 0 ? L.length - 1 : Math.max(0, Math.min(L.length - 1, ici + d))); } });
document.querySelector(".per").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { per = +b.dataset.p; dessiner(); } }); $("#re").onclick = () => location.reload();
const A = [...DON.liste].reverse(); $("#adrT").textContent = A.length ? `${f(A.length)} e-mail${s(A.length)} au total` : "E-mails"; $("#copier").hidden = !A.length; $("#adrC").hidden = !OFFRE && !A.length;
if (A.length) for (const [m, d] of A) { const li = document.createElement("li"), a = document.createElement("span"), q = document.createElement("small"); a.textContent = m; q.textContent = court(d); li.append(a, q); $("#adr").append(li); } else $("#adr").innerHTML = '<li class="vide" style="display:block;border:0">Les adresses des inscrits apparaîtront ici.</li>';
$("#copier").onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(A.map((x) => x[0]).join("\n")); } catch { ok = false; } $("#copier").textContent = ok ? "Copié ✔" : "Copie impossible"; setTimeout(() => ($("#copier").textContent = "Copier tout"), 2000); };
// Ouvrir ce tableau suffit : l'app, sur ce navigateur, ne compte alors plus rien (complete.js).
const MOI = "planif-potager-moi"; let moi = "1"; try { moi = localStorage.getItem(MOI) ?? "1"; localStorage.setItem(MOI, moi); } catch { moi = "0"; }
const direMoi = () => { $("#moiE").textContent = moi === "1" ? "Cet appareil est le vôtre : ses visites ne sont pas comptées." : "Cet appareil est compté comme un visiteur."; $("#moiB").textContent = moi === "1" ? "Ce n'est pas le mien" : "C'est le mien"; };
$("#moiB").onclick = () => { moi = moi === "1" ? "0" : "1"; try { localStorage.setItem(MOI, moi); } catch {} direMoi(); }; direMoi();
// Question d'ouverture : nombre et part de chaque réponse, e-mails laissés par réponse, export.
{
  const U = DON.usage || {}, NV = DON.nouvelles || [], L = [["plaisir", "Le plaisir et la table"], ["surplus", "Manger et vendre un peu le surplus"], ["revenu", "En tirer un revenu"]];
  const rep = L.reduce((n, [k]) => n + (U[k] || 0), 0), passe = U.passe || 0;
  $("#usageT").textContent = rep + passe ? `${f(rep)} réponse${s(rep)}, ${f(passe)} personne${s(passe)} ${passe > 1 ? "ont" : "a"} passé la question.` : "Les réponses apparaîtront ici.";
  for (const [k, t] of L) {
    const n = U[k] || 0, m = NV.filter((x) => x[1] === k).length, e = document.createElement("div");
    e.className = "etape"; e.innerHTML = `<span></span><b></b><div class="rail"><i></i></div><small></small>`;
    e.children[0].textContent = t; e.children[1].textContent = pct(n, rep); e.querySelector("i").style.width = rep ? (100 * n) / rep + "%" : "0";
    e.children[3].textContent = `${f(n)} réponse${s(n)} · ${f(m)} e-mail${s(m)}`; $("#usage").append(e);
  }
  $("#copierN").hidden = !NV.length;
  $("#copierN").onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(["email;reponse;date", ...NV.map((x) => x.join(";"))].join("\n")); } catch { ok = false; } $("#copierN").textContent = ok ? "Copié ✔" : "Copie impossible"; setTimeout(() => ($("#copierN").textContent = "Copier les e-mails"), 2000); };
}
// E-mails de connexion : branchement de la boîte Hostinger (compte.php), avec la clé de cette page.
{
  const cle = new URLSearchParams(location.search).get("bilan") || "", api = (x) => fetch("compte.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cle, ...x }) }).then((r) => r.json()).catch(() => ({}));
  const dire = (a) => { $("#mailE").textContent = a ? `Branché : les codes partent de ${a}. Pour changer d'adresse ou de mot de passe, remplissez à nouveau.` : "Pas encore branché : les codes de connexion ne partent pas. Indiquez une boîte e-mail Hostinger et son mot de passe."; };
  api({ quoi: "etat-mail" }).then((r) => dire(r.adresse));
  $("#mailF").addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#mailB"); b.disabled = true; b.textContent = "Essai en cours…";
    const r = await api({ quoi: "reglage-mail", adresse: $("#mailA").value.trim(), mdp: $("#mailM").value });
    b.disabled = false; b.textContent = "Brancher et envoyer un e-mail d'essai"; $("#mailM").value = "";
    if (r.ok) { dire(r.adresse); $("#mailE").textContent += " Un e-mail d'essai vient de partir vers cette adresse."; }
    else $("#mailE").textContent = r.erreur === "smtp" ? "La boîte a refusé : vérifiez l'adresse et le mot de passe (ceux de la boîte e-mail, pas du compte Hostinger)." : "Cela n'a pas marché. Vérifiez les deux champs, puis réessayez.";
  });
}
dessiner();
</script>
</body>
</html>
HTML;
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
date_default_timezone_set('Europe/Paris');

function repondre($code, $corps) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($corps);
  exit;
}
function dossier() {
  $racine = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/');
  // Les deux adresses (misterpotager.com et l'ancienne) partagent les mêmes données : celles rangées à côté de la nouvelle.
  $d = dirname($racine) . '/donnees-planif-potager'; $n = dirname($racine, 2) . '/misterpotager.com/donnees-planif-potager'; if (@is_dir($n)) $d = $n;
  if ($racine === '' || (!is_dir($d) && !@mkdir($d, 0750, true)) || !is_writable($d)) return null;
  return $d;
}
// Lit, transforme et réécrit le fichier sans qu'une autre visite passe au milieu.
function modifier($d, $faire) {
  $f = fopen($d . '/attente.json', 'c+');
  if (!$f || !flock($f, LOCK_EX)) return null;
  $x = json_decode(stream_get_contents($f), true) ?: [];
  $x += ['jours' => [], 'liste' => [], 'usage' => [], 'nouvelles' => []];
  $r = $faire($x);
  $txt = json_encode($x);
  rewind($f); ftruncate($f, 0); fwrite($f, $txt); fflush($f); flock($f, LOCK_UN); fclose($f);
  return $r;
}

$methode = $_SERVER['REQUEST_METHOD'] ?? '';
if ($methode === 'GET') {
  if (!is_string($_GET['bilan'] ?? null) || !hash_equals(EMPREINTE, hash('sha256', $_GET['bilan']))) repondre(403, ['ok' => false]);
  $d = dossier();
  $x = ($d && is_file("$d/attente.json") ? json_decode(file_get_contents("$d/attente.json"), true) : null) ?: [];
  $jours = $x['jours'] ?? []; $liste = $x['liste'] ?? [];
  $don = ['auj' => date('Y-m-d'), 'heure' => date('H:i'), 'jours' => (object)[], 'liste' => array_map(null, array_map('strval', array_keys($liste)), array_values($liste))];
  $don['usage'] = (object)($x['usage'] ?? []);
  $don['nouvelles'] = array_map(fn($m, $v) => [(string)$m, $v['choix'] ?? '', $v['date'] ?? ''], array_keys($x['nouvelles'] ?? []), array_values($x['nouvelles'] ?? []));
  $t = []; foreach ($jours as $j => $v) { $r = (int)($v['ouverture_retour'] ?? 0); $t[$j] = [max(0, (int)($v['ouverture'] ?? 0) - $r), $r, max(0, (int)($v['clic'] ?? 0) - (int)($v['clic_retour'] ?? 0)), 0]; } // des personnes : celles qui reviennent sont à part
  foreach ($liste as $j) { $t[$j] ??= [0, 0, 0, 0]; $t[$j][3]++; }
  if ($t) $don['jours'] = $t;
  header('Content-Type: text/html; charset=utf-8');
  echo str_replace('"%DON%"', json_encode($don, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), PAGE);
  exit;
}
if ($methode !== 'POST') repondre(405, ['ok' => false]);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) repondre(415, ['ok' => false]);
$q = json_decode(file_get_contents('php://input', false, null, 0, 2000), true);
$quoi = is_array($q) ? ($q['quoi'] ?? '') : '';
$d = dossier();
if (!$d) repondre(500, ['ok' => false]);
$jour = date('Y-m-d');

if ($quoi === 'essai') repondre(200, ['ok' => true]);
if ($quoi === 'ouverture' || $quoi === 'clic') {
  modifier($d, function (&$x) use ($quoi, $jour, $q) { foreach (($q['retour'] ?? false) === true ? [$quoi, $quoi . '_retour'] : [$quoi] as $k) $x['jours'][$jour][$k] = ($x['jours'][$jour][$k] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'usage') {
  $c = $q['choix'] ?? '';
  if (!is_string($c) || !isset(CHOIX[$c])) repondre(422, ['ok' => false]);
  modifier($d, function (&$x) use ($c, $jour) { $x['usage'][$c] = ($x['usage'][$c] ?? 0) + 1; $x['jours'][$jour]['usage'] = ($x['jours'][$jour]['usage'] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'nouvelles') {
  $mail = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  $c = $q['choix'] ?? '';
  if (strlen($mail) > 200 || !filter_var($mail, FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'email']);
  if (($q['accord'] ?? false) !== true) repondre(422, ['ok' => false, 'erreur' => 'accord']);
  if (!is_string($c) || !isset(CHOIX[$c]) || $c === 'passe') repondre(422, ['ok' => false]);
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  $ok = modifier($d, function (&$x) use ($mail, $c, $jour) {
    if (!isset($x['nouvelles'][$mail]) && count(array_filter($x['nouvelles'], fn($v) => ($v['date'] ?? '') === $jour)) >= MAX_PAR_JOUR) return false;
    $x['nouvelles'][$mail] = ['choix' => $c, 'date' => $jour, 'accord' => ACCORD_NOUVELLES];
    return true;
  });
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
if ($quoi === 'inscrit' || $quoi === 'retrait') {
  $mail = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  if (strlen($mail) > 200 || !filter_var($mail, FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'email']);
  if ($quoi === 'inscrit' && ($q['accord'] ?? false) !== true) repondre(422, ['ok' => false, 'erreur' => 'accord']);
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  $ok = modifier($d, function (&$x) use ($quoi, $mail, $jour) {
    if ($quoi === 'retrait') { unset($x['liste'][$mail], $x['nouvelles'][$mail]); return true; }
    if (isset($x['liste'][$mail])) return true;
    if (count(array_filter($x['liste'], fn($j) => $j === $jour)) >= MAX_PAR_JOUR) return false;
    $x['liste'][$mail] = $jour; $x['jours'][$jour] ??= [];
    return true;
  });
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
repondre(400, ['ok' => false]);
