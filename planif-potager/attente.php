<?php
/* Tableau de bord des visites et liste d'attente de la « Version complète » de Mister Potager.
   POST (JSON) { quoi: "ouverture" | "clic" | "site", retour? } compte du jour (appli, bouton, site de présentation), sans rien sur la personne
               { quoi: "inscrit", email, accord }     ajoute l'adresse
               { quoi: "retrait", email }             l'efface, de la liste d'attente ET des nouvelles
               { quoi: "usage", choix }               compte une réponse à « Votre potager, c'est pour… », sans rien sur la personne
               { quoi: "niveau", niveau }             compte une réponse à « Au potager, vous êtes plutôt… », sans rien sur la personne
               { quoi: "jeu", geste }                  compte une étape de « Ma progression » (jeu.js), une fois par appareil, sans rien sur la personne
               { quoi: "nouvelles", email, choix, niveau, accord } garde l'adresse, les réponses, la date et le texte de l'accord
               { quoi: "effacer", cle, email, compte } depuis le tableau de bord : retire l'adresse des listes ; compte: true supprime aussi le compte et ses potagers en ligne
               { quoi: "la", id, ou }                 une page ouverte en ce moment et son écran (presence.js) ; id : tiré au hasard à chaque ouverture
               { quoi: "parti", id }                  la page se ferme ; le temps passé sur l'appli s'ajoute au total du jour, sans rien sur la personne
               { quoi: "direct", cle }                pour le tableau de bord : combien de personnes en ce moment, et où
               { quoi: "avis", genre, texte, email, ou, v, appareil } un message écrit dans « Donner mon avis » (retour.js) ; e-mail facultatif
               { quoi: "avis-fait", cle, id, fait }   depuis le tableau de bord : range un message dans les traités, ou l'en ressort
               { quoi: "avis-supprimer", cle, id }    depuis le tableau de bord : efface un message
               { quoi: "essai" }                      dit si le serveur peut enregistrer
   GET ?utilisateurs                                  combien de personnes ont utilisé l'appli depuis le début (public : juste ce nombre, et 0 tant qu'il est sous MONTRER_DES)
               { quoi: "corriger", cle, groupe, nom, de } depuis le tableau de bord : retire ou remet une réponse (de : -1 ou 1), pour enlever ses propres essais
               { quoi: "ouvrir", cle }                ouvre l'accès sur cet appareil pour un an, avec le code court ou la clé ; "fermer" le retire
               { quoi: "code-acces", cle, code }      choisit le code court du propriétaire
   La page des résultats est à l'adresse /dashboard (mister-potager/tableau.php).
   GET ?bilan=<clé>                                   l'ancien lien : ouvre l'accès, puis mène à /dashboard
   Partout, « cle » peut être remplacée par le témoin de l'appareil (cookie), un numéro au hasard dont seule l'empreinte est gardée.
   Le code court n'est jamais dans ce dépôt, qui est public : son empreinte s'y devinerait en un instant. Il est dans acces.json, sur le serveur,
   n'ouvre que cette porte, et se bloque après CODES_FAUX erreurs en 24 h, tous appareils confondus. La clé, elle, marche toujours.
   Les données sont rangées HORS de public_html : la mise en ligne vide ce dossier.
   Seule l'empreinte de la clé est ici : le dépôt est public. */
const EMPREINTE = '91705b60932a9ae02b70a4f098b172c4ec45df71ea120c4114b71478e5ac229a';
const MAX_PAR_JOUR = 500; // au-delà, un robot
const GARDE = '-3 years'; // durée annoncée dans vos-donnees.html : passé ce délai après l'inscription, l'adresse est effacée
const MONTRER_DES = 100; // en dessous, l'appli n'affiche pas le nombre de personnes (choix de l'utilisateur) ; le tableau de bord, si
// Les écrans que presence.js peut annoncer.
const ECRANS = ['site', 'accueil', 'question', 'creation', 'plan', '3d', 'aujardin', 'calendrier', 'recoltes', 'depenses', 'compte', 'reglages', 'complete', 'progression', 'potagers', 'recolte', 'voix', 'fiche', 'avis'];
const MAX_LA = 3000; // pages suivies en même temps : au-delà, on ne compte plus
// Réponses possibles à la question d'ouverture ; « passe » : la personne n'a pas répondu.
const CHOIX = ['plaisir' => 'Le plaisir et la table', 'surplus' => 'Manger et vendre un peu le surplus', 'revenu' => 'En tirer un revenu', 'passe' => 'Passé'];
const NIVEAUX = ['debutant', 'intermediaire', 'avance'];
const GESTES_JEU = ['vu', 'objectif', 'defi', 'grade1', 'grade2', 'grade3', 'grade4', 'grade5'];
const GENRES_AVIS = ['idee', 'probleme', 'merci'];
const AVIS_PAR_HEURE = 5; const AVIS_PAR_JOUR = 200; const AVIS_MAX = 3000; // par connexion, puis pour tout le monde
// Texte exact de la case cochée, gardé avec chaque adresse (preuve de l'accord). Le changer = nouvelle version.
const ACCORD_NOUVELLES = "J'accepte de recevoir par e-mail des nouvelles et des conseils de Mister Potager. (v1)";
const PAGE = <<<'HTML'
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"><base href="/app/"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tableau de bord · Mister Potager</title><link rel="icon" href="icones/favicon-96.png" type="image/png">
<style>
@font-face { font-family: "Outfit"; src: url("polices/outfit.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
:root { color-scheme: light; --vert: #1f4d2b; --feuille: #5f9a4a; --fond: #f6f7f2; --encre: #1d2a1f; --gris: #5f6a60; --ligne: #e3e7dd; }
* { box-sizing: border-box; min-width: 0; } html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { margin: 0; background: var(--fond); color: var(--encre); font: 16px/1.45 "Outfit", system-ui, sans-serif; padding: 0 max(14px, env(safe-area-inset-right)) 40px max(14px, env(safe-area-inset-left)); }
header, main { max-width: 680px; margin: 0 auto; } main { display: grid; gap: 14px; } h1, h2, h3, p { margin: 0; } h1 { font-size: 21px; font-weight: 650; line-height: 1.15; } h2 { font-size: 18px; font-weight: 600; } h3 { font-size: 16px; font-weight: 600; } small, .doux { color: var(--gris); font-size: 14px; }
button { font: inherit; color: inherit; cursor: pointer; } :focus-visible { outline: 3px solid var(--feuille); outline-offset: 2px; } [hidden] { display: none !important; }
header { display: flex; align-items: center; gap: 12px; padding: 16px 0 14px; } header img { width: 44px; height: 44px; border-radius: 12px; } header div { flex: 1; }
.btn { border: 1.5px solid var(--ligne); background: #fff; border-radius: 12px; padding: 8px 14px; min-height: 44px; font-weight: 500; } .rond { width: 44px; padding: 0; display: grid; place-items: center; border-radius: 50%; }
.per { display: flex; gap: 4px; background: #e9ede3; border-radius: 14px; padding: 4px; } .per button { flex: 1; border: 0; background: none; border-radius: 11px; min-height: 44px; padding: 4px 6px; white-space: nowrap; } .per [aria-pressed="true"] { background: var(--vert); color: #fff; font-weight: 600; }
.trois { background: var(--vert); color: #fff; border-radius: 20px; padding: 18px; display: grid; gap: 16px; } .trois ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .trois b { display: block; font-size: 40px; line-height: 1; font-weight: 700; margin-bottom: 6px; } .trois li { font-size: 15px; line-height: 1.25; } .trois p { border-top: 1px solid rgba(255,255,255,.25); padding-top: 14px; }
.total { gap: 6px !important; } .total p { font-size: 18px; font-weight: 600; line-height: 1.25; } .total b { font-size: 40px; line-height: 1; font-weight: 700; color: var(--vert); margin-right: 4px; }
.direct { gap: 12px !important; } .direct h2 { display: flex; align-items: center; gap: 9px; } .direct h2 i { width: 11px; height: 11px; border-radius: 50%; background: #35a853; animation: bat 2s infinite; } .direct.coupe h2 i { background: #b9c0b4; animation: none; }
@keyframes bat { 0% { box-shadow: 0 0 0 0 rgba(53,168,83,.55); } 70%, 100% { box-shadow: 0 0 0 10px rgba(53,168,83,0); } } @media (prefers-reduced-motion: reduce) { .direct h2 i { animation: none; } }
.duo { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .duo b { display: block; font-size: 40px; line-height: 1; font-weight: 700; color: var(--vert); margin-bottom: 4px; }
#avT b { font-size: 40px; line-height: 1; font-weight: 700; margin-right: 8px; color: var(--vert); } #avisC li { padding: 14px 0 8px; border-top: 1px solid var(--ligne); display: grid; gap: 6px; } #avisC li > p { white-space: pre-wrap; overflow-wrap: anywhere; } #avisC li > p:first-of-type { font-size: 14px; color: var(--gris); }
.genre { display: inline-block; background: #e9ede3; color: var(--encre); font-weight: 600; border-radius: 99px; padding: 2px 10px; margin-right: 8px; } .genre.probleme { background: #fbe3dd; color: #8a2a17; } .genre.idee { background: #fff1c2; color: #4d3a00; } .genre.merci { background: #dcebd3; color: var(--vert); }
.gestes { display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; } .gestes a.btn { display: inline-flex; align-items: center; color: inherit; text-decoration: none; } .gestes .suppr { margin-left: auto; } #avF summary { color: var(--gris); }
#tpsD b { font-size: 32px; white-space: nowrap; margin-bottom: 6px; }
#dOu li { position: relative; display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 10px; margin-top: 6px; background: linear-gradient(90deg, #dcebd3 var(--l), #f3f6ee var(--l)); } #dOu b { font-weight: 650; }
.carte { background: #fff; border-radius: 20px; padding: 18px; display: grid; gap: 14px; }
ul { list-style: none; margin: 0; padding: 0; }
.graph { position: relative; touch-action: pan-y; border-radius: 8px; } .bars { display: flex; align-items: flex-end; height: 110px; border-bottom: 1px solid #cfd6c8; } .bars i { flex: 1 1 0; height: 100%; display: flex; align-items: flex-end; justify-content: center; } .bars i::before { content: ""; width: calc(100% - 2px); max-width: 28px; height: var(--h); background: var(--feuille); border-radius: 4px 4px 0 0; } .bars i.la { background: #eef2e8; } .bars i.la::before { background: var(--vert); }
.dates { display: flex; justify-content: space-between; margin-top: 4px; font-size: 14px; color: var(--gris); }
.ligne { display: flex; justify-content: space-between; align-items: center; gap: 12px; } .ligne .btn { flex: none; }
#insT b { font-size: 40px; line-height: 1; font-weight: 700; margin-right: 8px; color: var(--vert); } #inscrits .ligne { border-top: 1px solid var(--ligne); padding-top: 14px; }
#ins li { padding: 10px 0; border-top: 1px solid var(--ligne); } #ins b { display: block; font-weight: 600; overflow-wrap: anywhere; user-select: all; -webkit-user-select: all; }
#ins .qui { display: flex; align-items: center; justify-content: space-between; gap: 12px; } .suppr { flex: none; border: 0; background: none; color: #a3241c; min-height: 44px; padding: 0 2px; text-decoration: underline; text-underline-offset: 3px; }
.sur { background: #fdf1ee; border-radius: 14px; padding: 14px; margin-top: 8px; display: grid; gap: 10px; } .sur div { display: flex; flex-wrap: wrap; gap: 8px; } .sur .rouge { background: #a3241c; border-color: #a3241c; color: #fff; } .sur .btn:disabled { opacity: .6; }
.part li { position: relative; display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 10px; margin-top: 6px; background: linear-gradient(90deg, #dcebd3 var(--l), #f3f6ee var(--l)); } .part b { font-weight: 650; white-space: nowrap; } .part b small { font-weight: 400; margin-left: 6px; } .carte h3 + ul { margin-top: 2px; } .corr { justify-self: start; color: var(--gris); } .part li > span:first-child { flex: 1; } .part li { align-items: center; } .pm { display: flex; gap: 6px; } .pm button { width: 44px; min-height: 44px; border: 1.5px solid var(--ligne); background: #fff; border-radius: 10px; font-size: 20px; line-height: 1; } .pm button:disabled { opacity: .4; }
.jeu3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; } .jeu3 b { display: block; font-size: 32px; line-height: 1; font-weight: 700; color: var(--vert); margin-bottom: 5px; } .jeu3 li { font-size: 15px; line-height: 1.25; }
details summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 12px; } summary::-webkit-details-marker { display: none; } summary::after { content: "▾"; color: var(--gris); } details[open] > summary::after { transform: rotate(180deg); }
.reg { padding: 7px 18px; display: block; } .reg section { display: grid; gap: 10px; border-top: 1px solid var(--ligne); padding: 16px 0; } .etat { margin-left: auto; font-size: 14px; color: #8a4b00; }
form { display: grid; gap: 10px; } label { display: grid; gap: 4px; font-size: 15px; } input { font: inherit; min-height: 46px; border: 1.5px solid #8a9489; border-radius: 10px; padding: 0 12px; }
@media (max-width: 340px) { .part li:has(.pm) { flex-wrap: wrap; } .part li:has(.pm) > span:first-child { flex: 1 1 100%; } #tpsD b { font-size: 25px; } summary h2 { flex: none; } .trois ul { gap: 8px; } .trois b { font-size: 32px; } .trois li { font-size: 14px; } .per button { font-size: 15px; } .carte, .trois { padding: 14px; } .reg { padding: 4px 14px; } }
</style>
</head>
<body>
<header><img src="icones/mister-192.png" alt=""><div><h1>Tableau de bord</h1><small id="maj"></small></div><button type="button" class="btn rond" id="re" aria-label="Actualiser" title="Actualiser"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/></svg></button></header>
<main>
  <section class="carte direct" id="direct"><h2><i></i>En ce moment</h2><div class="duo"><p><b id="dS">–</b><span id="dST">sur le site</span></p><p><b id="dA">–</b><span id="dAT">sur l'appli</span></p></div><ul id="dOu"></ul><small id="dM">Un instant…</small></section>
  <section class="carte total"><p><b id="nT"></b> <span id="tT"></span></p><small>Un appareil compte une seule fois, à sa première connexion.</small></section>
  <section class="carte total"><p><b id="nC"></b> <span id="tC"></span></p><small id="cD"></small></section>
  <section class="carte" id="avisC"><h2 id="avT"></h2><p class="doux" id="avD" role="status"></p><ul id="av"></ul><button type="button" class="btn" id="avPlus"></button><details id="avF"><summary id="avFT"></summary><ul id="avFL"></ul></details></section>
  <div class="per" role="group" aria-label="Période"><button type="button" data-p="7">7 jours</button><button type="button" data-p="30">30 jours</button><button type="button" data-p="0">Tout</button></div>
  <section class="trois" aria-label="Les chiffres"><ul><li><b id="nS"></b><span id="tS"></span></li><li><b id="nA"></b><span id="tA"></span></li><li><b id="nR"></b><span id="tR"></span></li></ul><p id="avis"></p></section>
  <section class="carte"><h2>Temps passé sur l'appli</h2><div class="duo" id="tpsD"><p><b id="tpsM"></b>par personne et par jour, en moyenne</p><p><b id="tpsT"></b>en tout, sur la période</p></div><p class="doux" id="tpsV"></p></section>
  <section class="carte" id="jours"><h2>L'appli, jour par jour</h2><div class="graph" id="graph" tabindex="0" role="group" aria-label="Ouvertures de l'appli par jour. Flèches gauche et droite pour changer de jour."></div><p class="doux" id="lire" role="status"></p></section>
  <section class="carte" id="inscrits"><h2 id="insT"></h2><p class="doux" id="insD" role="status"></p>
    <ul id="ins"></ul><button type="button" class="btn" id="insPlus"></button>
    <div class="ligne" id="nouvL"><span id="nouvT"></span><button type="button" class="btn" id="copierN">Copier</button></div>
    <div class="ligne" id="attenteL"><span id="attenteT"></span><button type="button" class="btn" id="copierA">Copier</button></div></section>
  <section class="carte"><h2>Qui sont-ils ?</h2><div><h3>Leur niveau au potager</h3><p class="doux" id="nivT"></p><ul id="niv" class="part"></ul></div><div><h3>Leur potager, c'est pour…</h3><p class="doux" id="usageT"></p><ul id="usage" class="part"></ul></div><button type="button" class="suppr corr" id="corr" aria-pressed="false">Corriger ces chiffres</button><small id="corrD" role="status" hidden></small></section>
  <section class="carte"><h2>Ma progression, dans l'appli</h2><ul class="jeu3" id="jeu3"></ul><div id="graC"><h3>Leur grade</h3><ul id="gra" class="part"></ul></div><small id="jeuT"></small></section>
  <details class="carte reg" id="reg"><summary><h2>Réglages</h2><span class="etat" id="etat"></span></summary>
    <section><h3>Boîte e-mail de l'appli</h3><p class="doux" id="mailE" role="status">…</p>
      <form id="mailF"><label>Adresse<input type="email" id="mailA" autocomplete="username" value="contact@misterpotager.com" required></label><label>Mot de passe de cette boîte<input type="password" id="mailM" autocomplete="current-password" required></label><button class="btn" id="mailB">Brancher et envoyer un essai</button><small>Le mot de passe reste sur votre serveur. Il ne sert qu'à envoyer les codes de connexion.</small></form></section>
    <section><h3>Vos visites</h3><p class="doux" id="moiE" role="status"></p><button type="button" class="btn" id="moiB"></button></section>
    <section><h3>L'accès à cette page</h3><p class="doux">Son adresse est misterpotager.com/dashboard. Votre code est demandé une seule fois par appareil. Après 10 erreurs dans la journée, il est bloqué jusqu'au lendemain. Un code plus long protège mieux les e-mails de vos inscrits.</p><form id="codeF"><label>Changer mon code (4 signes ou plus)<input type="password" id="codeN" autocomplete="new-password" minlength="4" maxlength="72" required></label><button class="btn" id="codeB">Enregistrer ce code</button><small id="codeE" role="status"></small></form><p class="doux">Sur un appareil partagé, fermez l'accès en partant.</p><button type="button" class="btn" id="fermer">Fermer l'accès sur cet appareil</button></section>
    <section><h3>Comment c'est compté</h3><p class="doux">Un appareil compte une seule fois comme nouvelle personne ; s'il revient un autre jour, c'est un retour. Le temps passé est celui où l'appli est ouverte sous les yeux : il s'arrête quand on la quitte, ou après 5 minutes sans toucher l'écran. Il s'ajoute quand la personne part. Les visites du site sont comptées depuis son arrivée sur misterpotager.com. « En ce moment » compte les pages ouvertes et regardées ; quelqu'un qui ferme disparaît aussitôt, ou en une minute si son réseau coupe. Gardez votre code pour vous.</p></section>
  </details>
</main>
<script>
"use strict";
const DON = "%DON%", $ = (s) => document.querySelector(s), f = (n) => n.toLocaleString("fr-FR"), s = (n) => (n > 1 ? "s" : "");
const jour = (k) => { const [a, m, j] = k.split("-").map(Number); return new Date(a, m - 1, j); }, cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, court = (k) => jour(k).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
let per = 30, L = [], ici = -1; // un jour : [nouveaux sur l'appli, retours sur l'appli, nouveaux sur le site, secondes passées sur l'appli, personnes dont le temps est compté]
function periode() {
  const auj = jour(DON.auj), prem = Object.keys(DON.jours).sort()[0] || DON.auj, il = (n) => new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - n), out = [];
  let d = per ? il(per - 1) : jour(prem); if (d > il(6)) d = il(6);
  for (; d <= auj; d.setDate(d.getDate() + 1)) { const k = cle(d); out.push({ k, v: DON.jours[k] || [0, 0, 0, 0, 0] }); }
  return out;
}
const somme = (l) => [0, 1, 2, 3, 4].map((q) => l.reduce((a, x) => a + x.v[q], 0));
const duree = (x) => { const m = Math.round(x / 60); return m < 1 ? "< 1 min" : m < 60 ? `${m} min` : `${f(Math.floor(m / 60))} h${m % 60 && m < 6000 ? " " + String(m % 60).padStart(2, "0") : ""}`; };
// Longue période : une barre par semaine, sinon elles deviennent illisibles.
function grouper(l) { if (l.length <= 62) return l.map((x) => ({ ...x, n: court(x.k) })); const g = []; for (let i = l.length; i > 0; i -= 7) { const t = l.slice(Math.max(0, i - 7), i); g.unshift({ n: `Du ${court(t[0].k)} au ${court(t.at(-1).k)}`, v: somme(t) }); } return g; }
function dessiner() {
  const T = periode(), [v, r, w, tps, qui] = somme(T); L = grouper(T); ici = -1;
  document.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.p === per));
  $("#maj").textContent = `Mis à jour à ${DON.heure}`;
  $("#nS").textContent = f(w); $("#tS").textContent = `personne${s(w)} sur le site`; $("#nA").textContent = f(v); $("#tA").textContent = `nouveau${v > 1 ? "x" : ""} sur l'appli`; $("#nR").textContent = f(r); $("#tR").textContent = `retour${s(r)} sur l'appli`;
  $("#tpsD").hidden = !tps || !qui; $("#tpsV").hidden = !!tps && !!qui; $("#tpsV").textContent = "Pas encore de temps mesuré sur cette période."; if (tps && qui) { $("#tpsM").textContent = duree(tps / qui); $("#tpsT").textContent = duree(tps); }
  const part = Math.round((100 * r) / (v + r));
  $("#avis").textContent = !v && !r && !w ? "Personne sur cette période. Les chiffres viendront avec vos premières vidéos." : v < 100 ? "Trop tôt pour conclure : attendez 100 personnes sur l'appli." : part >= 20 ? `Bon signe : ${part} % des ouvertures viennent de gens déjà venus.` : r ? `On vient, mais on revient peu : ${part} % des ouvertures sont des retours.` : "On vient, mais personne n'est encore revenu.";
  const m = Math.max(...L.map((x) => x.v[0] + x.v[1])); $("#jours").hidden = !m;
  $("#graph").innerHTML = `<div class="bars" aria-hidden="true">${L.map((x) => `<i style="--h:${m ? (100 * (x.v[0] + x.v[1])) / m : 0}%"></i>`).join("")}</div><div class="dates"><span>${court(T[0].k)}</span><span>aujourd'hui</span></div>`;
  montrer(-1);
}
function montrer(i) {
  ici = i; [...$(".bars").children].forEach((x, j) => x.classList.toggle("la", j === i)); if (i < 0) return ($("#lire").textContent = `Touchez une barre pour voir ${L.length < periode().length ? "la semaine" : "le jour"}.`);
  const [v, r, w] = L[i].v; $("#lire").textContent = `${L[i].n} : ${f(v)} nouvelle${s(v)} personne${s(v)} et ${f(r)} retour${s(r)} sur l'appli, ${f(w)} personne${s(w)} sur le site.`;
}
const G = $("#graph"), viser = (e) => { const r = G.getBoundingClientRect(); montrer(Math.max(0, Math.min(L.length - 1, Math.floor(((e.clientX - r.left) * L.length) / r.width)))); };
G.addEventListener("pointermove", viser); G.addEventListener("pointerdown", viser); G.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && montrer(-1));
G.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); montrer(ici < 0 ? L.length - 1 : Math.max(0, Math.min(L.length - 1, ici + d))); } });
$(".per").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { per = +b.dataset.p; dessiner(); } }); $("#re").onclick = () => location.reload();
// Les inscrits : une ligne par adresse, même si elle est dans plusieurs listes. Chaque bouton ne copie que les adresses qui ont donné cet accord-là.
const copier = (id, lignes) => { $(id).onclick = async () => { const b = $(id); let ok = true; try { await navigator.clipboard.writeText(lignes.join("\n")); } catch { ok = false; } b.textContent = ok ? "Copié ✔" : "Copie impossible"; setTimeout(() => (b.textContent = "Copier"), 2000); }; };
const U = DON.usage || {}, REP = [["plaisir", "Le plaisir et la table"], ["surplus", "Manger et vendre un peu"], ["revenu", "En tirer un revenu"]], DEBUT = 10;
const NI = DON.niveau || {}, NIVS = [["debutant", "Débutants", "Débutant"], ["intermediaire", "Intermédiaires", "Intermédiaire"], ["avance", "Avancés", "Avancé"]];
// Une liste de réponses : le nombre, sa part, et une barre derrière.
const parts = (id, l) => { const n = l.reduce((a, x) => a + x[1], 0); $(id).innerHTML = n ? l.map(([t, v]) => `<li style="--l:${Math.round((100 * v) / n)}%"><span>${t}</span><b>${f(v)}<small>${Math.round((100 * v) / n)} %</small></b></li>`).join("") : ""; $(id).hidden = !n; return n; };
function inscrits(tout) {
  const NV = DON.nouvelles || [], A = [...DON.liste].reverse(), INS = new Map(), noter = (m, d, quoi) => { const x = INS.get(m) || { d, q: [] }; if (d && (!x.d || d < x.d)) x.d = d; x.q.push(quoi); INS.set(m, x); };
  (DON.comptes || []).forEach(([m, d]) => noter(m, d, "a un compte")); NV.forEach(([m, , d, n]) => { noter(m, d, "veut vos nouvelles"); INS.get(m).n = NIVS.find(([k]) => k === n)?.[2]; }); A.forEach(([m, d]) => noter(m, d, "attend la version complète"));
  const TOUS = [...INS].sort((a, b) => (b[1].d || "").localeCompare(a[1].d || ""));
  $("#insT").innerHTML = TOUS.length ? `<b>${f(TOUS.length)}</b>inscrit${s(TOUS.length)}` : "Pas encore d'inscrit"; $("#insD").textContent = TOUS.length ? "Une personne compte une seule fois. Les plus récents d'abord." : "Les adresses s'afficheront ici dès que quelqu'un laissera la sienne.";
  $("#ins").replaceChildren(...TOUS.slice(0, tout ? TOUS.length : DEBUT).map(([m, x]) => {
    const li = document.createElement("li"), q = document.createElement("div"), g = document.createElement("div"), b = document.createElement("b"), p = document.createElement("small"), k = document.createElement("button");
    b.textContent = m; p.textContent = [x.n, x.d && `Le ${jour(x.d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`, ...x.q].filter(Boolean).join(" · ");
    q.className = "qui"; k.type = "button"; k.className = "suppr"; k.textContent = "Supprimer"; k.setAttribute("aria-label", `Supprimer ${m}`); k.onclick = () => demander(li, k, m, x.q, tout); g.append(b, p); q.append(g, k); li.append(q); return li;
  }));
  $("#ins").hidden = !TOUS.length; $("#insPlus").hidden = TOUS.length <= DEBUT; $("#insPlus").textContent = tout ? "Réduire la liste" : `Voir les ${f(TOUS.length)} inscrits`; $("#insPlus").onclick = () => { inscrits(!tout); if (tout) $("#inscrits").scrollIntoView(); };
  $("#nouvL").hidden = !NV.length; $("#nouvT").textContent = `${f(NV.length)} e-mail${s(NV.length)} pour vos nouvelles`; copier("#copierN", ["email;reponse;date;niveau", ...NV.map((x) => x.join(";"))]);
  $("#attenteL").hidden = !A.length; $("#attenteT").textContent = `${f(A.length)} e-mail${s(A.length)} pour la version complète`; copier("#copierA", A.map((x) => x[0]));
}
// Supprimer un inscrit : toujours une confirmation. Avec un compte, on peut ne retirer que l'adresse des listes.
function demander(li, k, m, q, tout) {
  document.querySelectorAll(".sur").forEach((x) => x.fermer());
  const z = document.createElement("div"), p = document.createElement("p"), d = document.createElement("div"), compte = q.includes("a un compte"), listes = q.length > (compte ? 1 : 0);
  const bouton = (t, c, fait) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + c; b.textContent = t; b.onclick = fait; d.append(b); return b; };
  z.className = "sur"; p.setAttribute("role", "status"); k.hidden = true; z.fermer = () => { z.remove(); k.hidden = false; };
  p.textContent = compte ? "Cette personne a un compte. Supprimer son compte efface aussi ses potagers gardés en ligne ; ceux de son appareil restent. C'est définitif." : "Son adresse disparaît de vos listes. Elle garde l'appli et son potager. C'est définitif.";
  const partir = async (avecCompte) => {
    const L = d.querySelectorAll("button"); L.forEach((b) => (b.disabled = true)); p.textContent = "Suppression…";
    const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "effacer", email: m, compte: avecCompte }) }).then((r) => r.json()).catch(() => ({}));
    if (!r.ok) { L.forEach((b) => (b.disabled = false)); p.textContent = "Cela n'a pas marché. Actualisez la page, puis réessayez."; return; }
    const reste = (l) => (l || []).filter((x) => x[0] !== m); DON.nouvelles = reste(DON.nouvelles); DON.liste = reste(DON.liste); if (avecCompte) { DON.comptes = reste(DON.comptes); comptes(); }
    inscrits(tout); $("#insD").textContent = avecCompte || !compte ? `${m} est supprimé.` : `${m} est retiré de vos listes. Son compte reste.`;
  };
  if (listes && compte) bouton("Retirer des listes seulement", "", () => partir(false));
  bouton(compte ? "Supprimer son compte" + (listes ? " et son e-mail" : "") : "Oui, supprimer", "rouge", () => partir(compte));
  const non = bouton("Annuler", "", () => { z.fermer(); k.focus(); }); z.append(p, d); li.append(z); non.focus();
}
inscrits(false);
$("#nT").textContent = f(DON.total); $("#tT").textContent = `personne${s(DON.total)} ${DON.total > 1 ? "ont" : "a"} utilisé l'appli depuis le début`;
// Un compte n'existe qu'une fois le code reçu par e-mail tapé dans l'appli : ceux-là sont allés au bout.
function comptes() {
  const n = (DON.comptes || []).length, a = DON.abandons || 0;
  $("#nC").textContent = f(n); $("#tC").textContent = n > 1 ? "personnes ont créé leur compte jusqu'au bout" : "personne a créé son compte jusqu'au bout";
  $("#cD").textContent = "Compte terminé : le code reçu par e-mail a été tapé dans l'appli." + (a ? ` ${f(a)} autre${s(a)} ${a > 1 ? "ont" : "a"} demandé un code sans aller au bout.` : "");
}
comptes();
// Corriger : retirer ses propres essais, une réponse à la fois. « + » remet une réponse enlevée par erreur.
let corrige = false;
function reponses() {
  for (const [id, vide, l, groupe, X] of [["#usage", "#usageT", REP, "usage", U], ["#niv", "#nivT", NIVS, "niveau", NI]]) {
    $(vide).hidden = parts(id, l.map(([k, t]) => [t, X[k] || 0])) > 0; $(vide).textContent = "Personne n'a encore répondu."; if (!corrige) continue;
    [...$(id).children].forEach((li, i) => { const [nom, t] = l[i], z = document.createElement("span"); z.className = "pm";
      for (const de of [-1, 1]) { const b = document.createElement("button"); b.type = "button"; b.textContent = de < 0 ? "−" : "+"; b.setAttribute("aria-label", `${de < 0 ? "Retirer" : "Ajouter"} une réponse : ${t}`); b.disabled = de < 0 && !X[nom]; b.onclick = () => corriger(groupe, X, nom, de, id, i); z.append(b); } li.append(z); });
  }
}
async function corriger(groupe, X, nom, de, id, i) {
  document.querySelectorAll(".pm button").forEach((b) => (b.disabled = true));
  const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "corriger", groupe, nom, de }) }).then((r) => r.json()).catch(() => ({}));
  if (r.ok) X[nom] = r.n; reponses(); $("#corrD").textContent = r.ok ? "Enregistré." : "Cela n'a pas marché. Actualisez la page, puis réessayez."; ($(id).children[i]?.querySelector(`.pm button:nth-child(${de < 0 ? 1 : 2}):not(:disabled)`) || $("#corr")).focus({ preventScroll: true });
}
$("#corr").onclick = () => { corrige = !corrige; $("#corr").setAttribute("aria-pressed", corrige); $("#corr").textContent = corrige ? "Terminé" : "Corriger ces chiffres"; $("#corrD").hidden = !corrige; $("#corrD").textContent = "Touchez « − » pour retirer une réponse qui venait de vous."; reponses(); };
reponses();
// Chaque appareil compte une fois par grade atteint : ceux du grade même sont ceux qui ne sont pas encore au suivant.
{ const J = DON.jeu || {}, g = (i) => J["grade" + i] || 0;
  $("#jeu3").innerHTML = [["vu", "l'a ouverte", "l'ont ouverte"], ["objectif", "objectif de l'année choisi", "objectifs de l'année choisis"], ["defi", "défi du mois relevé", "défis du mois relevés"]].map(([k, un, des]) => `<li><b>${f(J[k] || 0)}</b>${(J[k] || 0) > 1 ? des : un}</li>`).join("");
  $("#graC").hidden = !parts("#gra", ["Jeune pousse", "Jardinier", "Bon jardinier", "Expert", "Maître du potager"].map((t, i) => [t, Math.max(0, g(i + 1) - g(i + 2))]));
  $("#jeuT").textContent = "Grades, défis et trophées. Un appareil compte une fois ; les récoltes de chacun restent chez lui."; }
// Ouvrir ce tableau suffit : sur ce navigateur, l'appli et le site ne comptent alors plus rien (complete.js, visite.js).
const MOI = "planif-potager-moi"; let moi = "1"; try { moi = localStorage.getItem(MOI) ?? "1"; localStorage.setItem(MOI, moi); } catch { moi = "0"; }
const direMoi = () => { $("#moiE").textContent = moi === "1" ? "Cet appareil est le vôtre : ses visites ne sont pas comptées." : "Cet appareil est compté comme un visiteur."; $("#moiB").textContent = moi === "1" ? "Compter cet appareil" : "Ne plus compter cet appareil"; };
$("#moiB").onclick = () => { moi = moi === "1" ? "0" : "1"; try { localStorage.setItem(MOI, moi); } catch {} direMoi(); }; direMoi();
// En ce moment : redemandé toutes les 5 secondes tant que ce tableau est sous vos yeux.
{
  const ECRANS = { accueil: "Écran d'accueil", question: "Question et e-mail d'entrée", creation: "Création du potager", plan: "Plan", "3d": "Vue 3D", aujardin: "Au jardin", calendrier: "Calendrier", recoltes: "Récoltes", depenses: "Mes dépenses", compte: "Compte", reglages: "Réglages", complete: "Version complète", progression: "Ma progression", potagers: "Mes potagers", recolte: "Note une récolte", voix: "Parle à l'appli", fiche: "Fiche d'un légume", avis: "Donne son avis" };
  let tour = 0;
  async function direct() {
    clearTimeout(tour); if (document.hidden) return;
    const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "direct" }) }).then((r) => r.json()).catch(() => ({}));
    clearTimeout(tour); tour = setTimeout(direct, 5000); $("#direct").classList.toggle("coupe", !r.ok);
    if (!r.ok) { $("#dM").textContent = "Pas de réponse du serveur. Nouvel essai dans 5 secondes."; return; }
    const { site = 0, ...app } = r.ou, L = Object.entries(app).sort((a, b) => b[1] - a[1]), n = L.reduce((t, x) => t + x[1], 0);
    $("#dS").textContent = f(site); $("#dA").textContent = f(n);
    $("#dOu").innerHTML = L.map(([k, v]) => `<li style="--l:${Math.round((100 * v) / n)}%"><span>${ECRANS[k] || "Ailleurs"}</span><b>${f(v)}</b></li>`).join(""); $("#dOu").hidden = !n;
    $("#dM").textContent = (site + n ? "" : "Personne pour l'instant. ") + "Mis à jour tout seul. Vos appareils ne sont pas comptés.";
  }
  document.addEventListener("visibilitychange", direct); direct();
}
// Les retours : ceux à lire d'abord, les traités rangés dessous.
{
  const GENRE = { idee: "Idée", probleme: "Problème", merci: "J'aime bien" }, PAGES = { plan: "Plan", aujardin: "Au jardin", calendrier: "Calendrier", recoltes: "Récoltes" }, APP = { telephone: "téléphone", tablette: "tablette", ordinateur: "ordinateur" }, VUS = 5;
  let tout = false; const api = (x) => fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }).then((r) => r.json()).catch(() => ({}));
  const dire = (t) => { $("#avD").textContent = t; }, rate = "Cela n'a pas marché. Actualisez la page, puis réessayez.";
  function ligne(a) {
    const li = document.createElement("li"), p = document.createElement("p"), t = document.createElement("p"), g = document.createElement("div"), e = document.createElement("span");
    const b = (txt, c, fait) => { const x = document.createElement("button"); x.type = "button"; x.className = c; x.textContent = txt; x.onclick = () => fait(x); g.append(x); return x; };
    e.className = "genre " + a.genre; e.textContent = GENRE[a.genre] || "Message"; const [d, h] = a.date.split(" ");
    p.append(e, [`Le ${jour(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} à ${h}`, PAGES[a.ou], APP[a.appareil], a.v && "version " + a.v].filter(Boolean).join(" · ")); t.textContent = a.texte; g.className = "gestes";
    if (a.email) { const m = document.createElement("a"); m.className = "btn"; m.textContent = "Répondre"; m.title = a.email; m.href = `mailto:${encodeURIComponent(a.email)}?subject=${encodeURIComponent("Votre message à Mister Potager")}&body=${encodeURIComponent("Bonjour,\r\n\r\n\r\n\r\nVotre message :\r\n" + a.texte)}`; g.append(m); }
    b(a.fait ? "Remettre à traiter" : "Traité", "btn", async (x) => { x.disabled = true; const r = await api({ quoi: "avis-fait", id: a.id, fait: !a.fait }); x.disabled = false; if (!r.ok) return dire(rate); a.fait = !a.fait; dessinerAvis(); });
    const s = b("Supprimer", "suppr", () => {
      const z = document.createElement("div"), q = document.createElement("p"), w = document.createElement("div"), oui = document.createElement("button"), non = document.createElement("button");
      z.className = "sur"; q.textContent = "Effacer ce message ? C'est définitif."; oui.type = non.type = "button"; oui.className = "btn rouge"; oui.textContent = "Oui, effacer"; non.className = "btn"; non.textContent = "Annuler"; g.hidden = true;
      non.onclick = () => { z.remove(); g.hidden = false; s.focus(); }; oui.onclick = async () => { oui.disabled = true; const r = await api({ quoi: "avis-supprimer", id: a.id }); if (!r.ok) { oui.disabled = false; q.textContent = rate; return; } DON.avis = DON.avis.filter((y) => y !== a); dessinerAvis(); dire("Message effacé."); };
      w.append(oui, non); z.append(q, w); li.append(z); non.focus();
    });
    li.append(p, t); if (a.email) { const m = document.createElement("p"); m.className = "doux"; m.textContent = "Attend une réponse : " + a.email; li.append(m); } li.append(g); return li;
  }
  function dessinerAvis() {
    const A = DON.avis || [], N = A.filter((a) => !a.fait), F = A.filter((a) => a.fait);
    $("#avT").innerHTML = N.length ? `<b>${f(N.length)}</b>retour${s(N.length)} à lire` : "Leurs retours"; dire(N.length ? "Écrits dans l'appli avec « Donner mon avis ». Les plus récents d'abord." : A.length ? "Tout est traité." : "Pas encore de message. Ils arriveront ici dès que quelqu'un touchera « Donner mon avis » dans l'appli.");
    $("#av").replaceChildren(...N.slice(0, tout ? N.length : VUS).map(ligne)); $("#av").hidden = !N.length; $("#avPlus").hidden = N.length <= VUS; $("#avPlus").textContent = tout ? "Réduire la liste" : `Voir les ${f(N.length)} retours`;
    $("#avF").hidden = !F.length; $("#avFT").textContent = `${f(F.length)} déjà traité${s(F.length)}`; $("#avFL").replaceChildren(...F.map(ligne));
  }
  $("#avPlus").onclick = () => { tout = !tout; dessinerAvis(); }; dessinerAvis();
}
// Boîte e-mail des codes de connexion (compte.php).
{
  const api = (x) => fetch("compte.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }).then((r) => r.json()).catch(() => ({}));
  const dire = (a) => { $("#etat").textContent = a ? "" : "boîte e-mail à brancher"; $("#mailE").textContent = a ? `Branchée : les codes partent de ${a}.` : "Pas encore branchée : les codes de connexion ne partent pas."; };
  api({ quoi: "etat-mail" }).then((r) => (r.ok ? dire(r.adresse) : ($("#mailE").textContent = "État inconnu : actualisez la page.")));
  $("#mailF").addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#mailB"); b.disabled = true; b.textContent = "Essai en cours…";
    const r = await api({ quoi: "reglage-mail", adresse: $("#mailA").value.trim(), mdp: $("#mailM").value });
    b.disabled = false; b.textContent = "Brancher et envoyer un essai"; $("#mailM").value = "";
    if (r.ok) { dire(r.adresse); $("#mailE").textContent += " Un e-mail d'essai vient de partir vers cette adresse."; }
    else $("#mailE").textContent = r.erreur === "smtp" ? "La boîte a refusé : vérifiez l'adresse et le mot de passe (celui de la boîte e-mail, pas du compte Hostinger)." : "Cela n'a pas marché. Vérifiez les deux champs, puis réessayez.";
  });
}
$("#codeF").addEventListener("submit", async (e) => { e.preventDefault(); const b = $("#codeB"); b.disabled = true; const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "code-acces", code: $("#codeN").value }) }).catch(() => ({})); b.disabled = false; if (r.ok) $("#codeN").value = ""; $("#codeE").textContent = r.ok ? "Nouveau code enregistré." : r.status === 422 ? "Il faut au moins 4 signes." : "Cela n'a pas marché. Actualisez la page, puis réessayez."; });
$("#fermer").onclick = async () => { const r = await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "fermer" }) }).catch(() => ({})); if (r.ok) location.href = "/dashboard"; };
dessiner();
</script>
</body>
</html>
HTML;
// La porte de /dashboard, quand cet appareil n'a pas encore donné le code. Rien des résultats n'est dans cette page.
const PORTE = <<<'HTML'
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"><base href="/app/"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Tableau de bord · Mister Potager</title><link rel="icon" href="icones/favicon-96.png" type="image/png">
<style>
@font-face { font-family: "Outfit"; src: url("polices/outfit.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
* { box-sizing: border-box; } body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; background: #f6f7f2; color: #1d2a1f; font: 16px/1.45 "Outfit", system-ui, sans-serif; padding: 16px; }
form { background: #fff; border-radius: 20px; padding: 22px; display: grid; gap: 14px; width: 100%; max-width: 400px; } h1 { margin: 0; font-size: 22px; line-height: 1.2; } p { margin: 0; color: #5f6a60; font-size: 15px; } label { display: grid; gap: 5px; font-weight: 600; } img { border-radius: 14px; }
input { font: inherit; width: 100%; min-height: 48px; border: 1.5px solid #8a9489; border-radius: 12px; padding: 0 12px; } .nom { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; } button { font: inherit; font-weight: 600; min-height: 50px; border: 0; border-radius: 12px; background: #1f4d2b; color: #fff; cursor: pointer; } button:disabled { opacity: .6; } :focus-visible { outline: 3px solid #5f9a4a; outline-offset: 2px; } #err { color: #a3241c; } [hidden] { display: none !important; }
</style>
</head>
<body>
<form><img src="icones/mister-192.png" width="56" height="56" alt=""><h1>Tableau de bord</h1>
<input class="nom" type="text" name="username" autocomplete="username" value="tableau de bord" tabindex="-1" aria-hidden="true" readonly>
<label>Votre code<input type="password" name="password" id="cle" autocomplete="current-password" required></label>
<p id="err" role="alert" hidden></p><button>Ouvrir</button><p>Il est demandé une seule fois sur cet appareil. Code oublié ? Collez ici votre ancien lien en entier.</p></form>
<script>
"use strict";
document.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault(); const c = document.querySelector("#cle"), b = document.querySelector("button"), x = document.querySelector("#err"); let v = c.value.trim();
  const l = v.match(/[?&]bilan=([^&#\s]+)/); if (l) { try { v = decodeURIComponent(l[1]); } catch { v = l[1]; } }
  b.disabled = true; x.hidden = true; let code = 0;
  try { code = (await fetch("attente.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoi: "ouvrir", cle: v }) })).status; } catch { /* hors ligne */ }
  if (code === 200) return location.replace("/dashboard");
  b.disabled = false; x.textContent = code === 403 ? "Ce n'est pas le bon code." : code === 429 ? "Trop d'erreurs aujourd'hui. Réessayez demain, ou collez votre ancien lien en entier." : "Pas de réponse. Vérifiez votre connexion, puis réessayez."; x.hidden = false; c.focus();
});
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
// L'accès au tableau de bord : la clé envoyée avec la demande, ou le témoin de l'appareil, que la page ne peut pas lire.
// SameSite=Lax : un autre site ne peut rien demander à la place du propriétaire.
const TEMOIN = 'mp_tableau'; const CODES_FAUX = 10; const CODE_MIN = 4;
function bonne($c) { return is_string($c) && hash_equals(EMPREINTE, hash('sha256', $c)); }
function cleOk($q) { return isset($q['cle']) ? bonne($q['cle']) : temoinOk(); }
// { code: empreinte lente du code court, faux: [heures des erreurs], temoins: { empreinte: fin } }
function acces($faire) {
  $d = dossier(); $f = $d ? fopen("$d/acces.json", 'c+') : null;
  if (!$f || !flock($f, LOCK_EX)) return null;
  $t = time(); $x = (json_decode(stream_get_contents($f), true) ?: []) + ['code' => '', 'faux' => [], 'temoins' => []];
  $x['temoins'] = array_filter($x['temoins'], fn($fin) => $fin > $t); $x['faux'] = array_values(array_filter($x['faux'], fn($h) => $h > $t - 86400));
  $r = $faire($x, $t); rewind($f); ftruncate($f, 0); fwrite($f, json_encode($x)); fflush($f); flock($f, LOCK_UN); fclose($f);
  return $r;
}
function empreinteTemoin() { $c = $_COOKIE[TEMOIN] ?? null; return is_string($c) && preg_match('/^[a-f0-9]{64}$/D', $c) ? hash('sha256', $c) : ''; }
function temoinOk() { $h = empreinteTemoin(); if ($h === '') return false; $d = dossier(); $x = $d && is_file("$d/acces.json") ? json_decode(file_get_contents("$d/acces.json"), true) : null; return ($x['temoins'][$h] ?? 0) > time(); }
function ouvrirAcces() {
  $c = bin2hex(random_bytes(32)); $ok = acces(function (&$x, $t) use ($c) { asort($x['temoins']); while (count($x['temoins']) >= 30) array_shift($x['temoins']); $x['temoins'][hash('sha256', $c)] = $t + 365 * 86400; return true; });
  if ($ok) retenir($c); return (bool)$ok;
}
// Le code court. L'erreur est comptée avant de répondre, sous verrou : des essais simultanés ne passent pas à travers la limite.
function codeCourt($c) {
  return acces(function (&$x, $t) use ($c) {
    if (count($x['faux']) >= CODES_FAUX) return 'trop';
    if ($x['code'] !== '' && password_verify($c, $x['code'])) return 'bon';
    $x['faux'][] = $t; return 'faux';
  });
}
function retenir($c) { setcookie(TEMOIN, $c, ['expires' => $c === '' ? 1 : time() + 365 * 86400, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']); }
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
  $x += ['jours' => [], 'liste' => [], 'usage' => [], 'niveau' => [], 'jeu' => [], 'nouvelles' => []];
  // Chaque visite passe ici : les adresses trop vieilles partent toutes seules.
  $limite = date('Y-m-d', strtotime(GARDE)); $x['liste'] = array_filter($x['liste'], fn($j) => !is_string($j) || $j >= $limite); $x['nouvelles'] = array_filter($x['nouvelles'], fn($v) => ($v['date'] ?? $limite) >= $limite);
  $r = $faire($x);
  $txt = json_encode($x);
  rewind($f); ftruncate($f, 0); fwrite($f, $txt); fflush($f); flock($f, LOCK_UN); fclose($f);
  return $r;
}

// Qui est là en ce moment : un fichier à part, { numéro: [expire, écran, dernier signe, secondes sur l'appli] }. Une page qui ne donne plus signe de vie en sort toute seule.
// Son temps rejoint alors le total du jour (« temps ») et son numéro est oublié.
function presents($d, $faire) {
  $f = fopen("$d/presence.json", 'c+');
  if (!$f || !flock($f, LOCK_EX)) return null;
  $avant = json_decode(stream_get_contents($f), true) ?: []; $t = time(); $x = array_filter($avant, fn($v) => is_array($v) && ($v[0] ?? 0) > $t);
  $fini = 0; foreach (array_diff_key($avant, $x) as $v) $fini += is_array($v) ? (int)($v[3] ?? 0) : 0;
  $r = $faire($x, $t, $fini); rewind($f); ftruncate($f, 0); fwrite($f, json_encode((object)$x)); fflush($f); flock($f, LOCK_UN); fclose($f);
  if ($fini > 0) modifier($d, function (&$y) use ($fini) { $j = date('Y-m-d'); $y['jours'][$j]['temps'] = ($y['jours'][$j]['temps'] ?? 0) + $fini; return true; });
  return $r;
}

// Les messages de « Donner mon avis » : un fichier à part, { numéro: { date, genre, texte, email, ou, v, appareil, fait } }. Trop vieux, ils partent tout seuls.
function lesAvis($d, $faire) {
  $f = fopen("$d/avis.json", 'c+');
  if (!$f || !flock($f, LOCK_EX)) return null;
  $limite = date('Y-m-d', strtotime(GARDE)); $x = array_filter(json_decode(stream_get_contents($f), true) ?: [], fn($a) => is_array($a) && ($a['date'] ?? '') >= $limite);
  $r = $faire($x); rewind($f); ftruncate($f, 0); fwrite($f, json_encode((object)$x, JSON_UNESCAPED_UNICODE)); fflush($f); flock($f, LOCK_UN); fclose($f);
  return $r;
}

// Un appareil compte une seule fois, à sa première connexion : ceux qui reviennent n'ajoutent personne.
function utilisateurs($jours) { $n = 0; foreach ($jours as $v) $n += max(0, (int)($v['ouverture'] ?? 0) - (int)($v['ouverture_retour'] ?? 0)); return $n; }

$methode = $_SERVER['REQUEST_METHOD'] ?? '';
if ($methode === 'GET' && isset($_GET['utilisateurs'])) {
  $d = dossier(); $x = $d && is_file("$d/attente.json") ? json_decode(file_get_contents("$d/attente.json"), true) : null;
  if (!is_array($x)) repondre(503, ['ok' => false]);
  $n = utilisateurs($x['jours'] ?? []); repondre(200, ['ok' => true, 'n' => $n >= MONTRER_DES ? $n : 0]);
}
if ($methode === 'GET') {
  $lien = $_GET['bilan'] ?? null;
  if (!defined('TABLEAU') && !bonne($lien)) repondre(403, ['ok' => false]);
  // Une seule adresse pour ce tableau : c'est là que « mon appareil » est reconnu.
  if (str_ends_with($_SERVER['HTTP_HOST'] ?? '', '.hostingersite.com')) { header('Location: https://misterpotager.com/app/attente.php?bilan=' . rawurlencode((string)$lien)); http_response_code(302); exit; }
  if (bonne($lien)) { ouvrirAcces(); header('Location: /dashboard'); http_response_code(302); exit; } // l'ancien lien : la clé quitte l'adresse
  if (!temoinOk()) { header('Content-Type: text/html; charset=utf-8'); echo PORTE; exit; }
  acces(function (&$x, $t) { $x['temoins'][empreinteTemoin()] = $t + 365 * 86400; return true; }); retenir($_COOKIE[TEMOIN]); // encore un an
  $d = dossier(); if ($d) presents($d, fn() => true); // le temps de ceux qui sont partis sans prévenir
  $x = ($d && is_file("$d/attente.json") ? json_decode(file_get_contents("$d/attente.json"), true) : null) ?: [];
  $jours = $x['jours'] ?? []; $liste = $x['liste'] ?? [];
  $don = ['auj' => date('Y-m-d'), 'heure' => date('H:i'), 'jours' => (object)[], 'liste' => array_map(null, array_map('strval', array_keys($liste)), array_values($liste))];
  $don['total'] = utilisateurs($jours);
  $don['usage'] = (object)($x['usage'] ?? []); $don['niveau'] = (object)($x['niveau'] ?? []); $don['jeu'] = (object)($x['jeu'] ?? []);
  $don['nouvelles'] = array_map(fn($m, $v) => [(string)$m, $v['choix'] ?? '', $v['date'] ?? '', $v['niveau'] ?? ''], array_keys($x['nouvelles'] ?? []), array_values($x['nouvelles'] ?? []));
  // Les comptes (compte.php) : adresse et date de création, lues en tête de fichier, sans ouvrir les potagers.
  $don['comptes'] = []; foreach (($d ? glob("$d/comptes/*.json") : null) ?: [] as $c) if (preg_match('/^\{"email":("(?:[^"\\\\]|\\\\.)*"),"cree":"(\d{4}-\d\d-\d\d)/', (string)file_get_contents($c, false, null, 0, 600), $m)) $don['comptes'][] = [json_decode($m[1]), $m[2]];
  $don['avis'] = $d && is_file("$d/avis.json") ? (lesAvis($d, fn(&$x) => array_reverse(array_map(fn($id, $a) => ['id' => (string)$id] + $a, array_keys($x), array_values($x)))) ?? []) : [];
  // Code demandé mais jamais tapé : pas de compte à ce nom, et le code (valable 1 h) est dépassé. Juste un nombre.
  $don['abandons'] = count(array_filter(($d ? glob("$d/codes/*.json") : null) ?: [], fn($c) => !is_file("$d/comptes/" . basename($c)) && filemtime($c) < time() - 3600));
  $t = []; foreach ($jours as $j => $v) { $r = (int)($v['ouverture_retour'] ?? 0); $t[$j] = [max(0, (int)($v['ouverture'] ?? 0) - $r), $r, max(0, (int)($v['site'] ?? 0) - (int)($v['site_retour'] ?? 0)), (int)($v['temps'] ?? 0), (int)($v['chrono'] ?? 0)]; } // des personnes : celles qui reviennent sont à part
  if ($t) $don['jours'] = $t;
  header('Content-Type: text/html; charset=utf-8');
  echo str_replace('"%DON%"', json_encode($don, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), PAGE);
  exit;
}
if ($methode !== 'POST') repondre(405, ['ok' => false]);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) repondre(415, ['ok' => false]);
$q = json_decode(file_get_contents('php://input', false, null, 0, 8000), true);
$quoi = is_array($q) ? ($q['quoi'] ?? '') : '';
$d = dossier();
if (!$d) repondre(500, ['ok' => false]);
$jour = date('Y-m-d');

if ($quoi === 'ouvrir') {
  $c = $q['cle'] ?? null; $r = bonne($c) ? 'bon' : (is_string($c) && $c !== '' && strlen($c) <= 72 ? codeCourt($c) : 'faux');
  if ($r !== 'bon') { sleep(1); repondre($r === 'trop' ? 429 : ($r === null ? 503 : 403), ['ok' => false]); }
  $ok = ouvrirAcces(); repondre($ok ? 200 : 503, ['ok' => $ok]);
}
if ($quoi === 'fermer') { $h = empreinteTemoin(); if ($h !== '') acces(function (&$x) use ($h) { unset($x['temoins'][$h]); return true; }); retenir(''); repondre(200, ['ok' => true]); }
if ($quoi === 'code-acces') {
  if (!cleOk($q)) { sleep(1); repondre(403, ['ok' => false]); }
  $c = is_string($q['code'] ?? null) ? trim($q['code']) : ''; if (mb_strlen($c) < CODE_MIN || strlen($c) > 72) repondre(422, ['ok' => false]);
  $ok = acces(function (&$x) use ($c) { $x['code'] = password_hash($c, PASSWORD_DEFAULT); $x['faux'] = []; return true; });
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
if ($quoi === 'corriger') {
  if (!cleOk($q)) { sleep(1); repondre(403, ['ok' => false]); }
  $g = $q['groupe'] ?? ''; $nom = $q['nom'] ?? ''; $de = $q['de'] ?? 0;
  if (!is_string($nom) || !in_array($de, [-1, 1], true) || !($g === 'usage' ? isset(CHOIX[$nom]) : $g === 'niveau' && in_array($nom, NIVEAUX, true))) repondre(422, ['ok' => false]);
  $n = modifier($d, function (&$x) use ($g, $nom, $de) { return $x[$g][$nom] = max(0, (int)($x[$g][$nom] ?? 0) + $de); });
  repondre($n === null ? 503 : 200, ['ok' => $n !== null, 'n' => $n]);
}
// Le tableau de bord efface un inscrit : la clé est exigée.
if ($quoi === 'effacer') {
  if (!cleOk($q)) { sleep(1); repondre(403, ['ok' => false]); }
  $mail = is_string($q['email'] ?? null) ? $q['email'] : '';
  if ($mail === '' || strlen($mail) > 200) repondre(422, ['ok' => false, 'erreur' => 'email']);
  $ok = modifier($d, function (&$x) use ($mail) { unset($x['liste'][$mail], $x['nouvelles'][$mail]); return true; });
  if ($ok && is_file("$d/avis.json")) $ok = lesAvis($d, function (&$x) use ($mail) { foreach ($x as &$a) if (($a['email'] ?? '') === $mail) $a['email'] = ''; return true; }); // ses messages restent, sans son adresse
  if ($ok && ($q['compte'] ?? false) === true) { // mêmes fichiers que compte.php, nommés par l'empreinte de l'adresse
    $id = hash('sha256', 'mister-potager|' . $mail);
    foreach (["$d/codes/$id.json", "$d/comptes/$id.json", ...(glob("$d/photos/$id-*") ?: [])] as $c) if (is_file($c) && !@unlink($c)) $ok = false;
  }
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
if ($quoi === 'la' || $quoi === 'parti') {
  $id = $q['id'] ?? ''; $ou = $q['ou'] ?? '';
  if (!is_string($id) || !preg_match('/^[a-f0-9]{16}$/D', $id) || ($quoi === 'la' && !in_array($ou, ECRANS, true))) repondre(422, ['ok' => false]);
  $dans = presents($d, function (&$x, $t, &$fini) use ($quoi, $id, $ou) {
    $v = $x["p$id"] ?? null; $sec = $v ? (int)($v[3] ?? 0) + ($v[1] !== 'site' ? max(0, $t - (int)($v[2] ?? $t)) : 0) : 0; // le temps écoulé depuis son dernier signe
    if ($quoi === 'parti') { unset($x["p$id"]); $fini += $sec; return 20; }
    $n = count($x); $dans = $n < 100 ? 20 : ($n < 500 ? 45 : 90); // beaucoup de monde : chacun donne des nouvelles moins souvent, le serveur respire
    if (isset($x["p$id"]) || $n < MAX_LA) $x["p$id"] = [$t + (int)($dans * 2.5), $ou, $t, $sec];
    return $dans;
  });
  repondre($dans ? 200 : 503, ['ok' => (bool)$dans, 'dans' => $dans ?: 60]);
}
if ($quoi === 'direct') {
  if (!cleOk($q)) { sleep(1); repondre(403, ['ok' => false]); }
  $ou = presents($d, fn(&$x) => array_count_values(array_column($x, 1)));
  repondre($ou === null ? 503 : 200, ['ok' => $ou !== null, 'ou' => (object)($ou ?? [])]);
}
if ($quoi === 'avis-fait' || $quoi === 'avis-supprimer') {
  if (!cleOk($q)) { sleep(1); repondre(403, ['ok' => false]); }
  $id = is_string($q['id'] ?? null) ? $q['id'] : ''; $fait = ($q['fait'] ?? false) === true;
  $ok = lesAvis($d, function (&$x) use ($id, $quoi, $fait) { if (!isset($x[$id])) return false; if ($quoi === 'avis-supprimer') unset($x[$id]); else $x[$id]['fait'] = $fait; return true; });
  repondre($ok ? 200 : ($ok === null ? 503 : 404), ['ok' => (bool)$ok]);
}
if ($quoi === 'avis') {
  $texte = is_string($q['texte'] ?? null) ? trim(preg_replace('/[\x00-\x09\x0B-\x1F\x7F]/', '', $q['texte'])) : '';
  $mail = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  $un = fn($k, $l) => in_array($q[$k] ?? '', $l, true) ? $q[$k] : '';
  if (mb_strlen($texte) < 3 || mb_strlen($texte) > 1000) repondre(422, ['ok' => false, 'erreur' => 'texte']);
  if ($mail !== '' && (strlen($mail) > 200 || !filter_var($mail, FILTER_VALIDATE_EMAIL))) repondre(422, ['ok' => false, 'erreur' => 'email']);
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  // Limite par connexion, dans le même fichier que compte.php : l'empreinte de l'IP, jamais l'IP, gardée une heure.
  $ip = 'av|' . hash('sha256', 'ip|' . ($_SERVER['REMOTE_ADDR'] ?? '')); $t = time(); $f = fopen("$d/limites.json", 'c+');
  if (!$f || !flock($f, LOCK_EX)) repondre(503, ['ok' => false]);
  $x = json_decode(stream_get_contents($f), true) ?: []; foreach ($x as $k => $l) { $x[$k] = array_values(array_filter($l, fn($h) => $h > $t - 3600)); if (!$x[$k]) unset($x[$k]); }
  $trop = count($x[$ip] ?? []) >= AVIS_PAR_HEURE; if (!$trop) $x[$ip][] = $t;
  rewind($f); ftruncate($f, 0); fwrite($f, json_encode($x)); fflush($f); flock($f, LOCK_UN); fclose($f);
  if ($trop) repondre(429, ['ok' => false, 'erreur' => 'trop']);
  $a = ['date' => date('Y-m-d H:i'), 'genre' => $un('genre', GENRES_AVIS), 'texte' => $texte, 'email' => $mail, 'ou' => $un('ou', ECRANS), 'v' => is_string($q['v'] ?? null) && preg_match('/^\d{1,5}$/D', $q['v']) ? $q['v'] : '', 'appareil' => $un('appareil', ['telephone', 'tablette', 'ordinateur']), 'fait' => false];
  $ok = lesAvis($d, function (&$x) use ($a, $jour) {
    if (count($x) >= AVIS_MAX || count(array_filter($x, fn($y) => str_starts_with($y['date'], $jour))) >= AVIS_PAR_JOUR) return false;
    $x['a' . bin2hex(random_bytes(8))] = $a; return true;
  });
  repondre($ok ? 200 : 503, ['ok' => (bool)$ok]);
}
if ($quoi === 'essai') repondre(200, ['ok' => true]);
if (in_array($quoi, ['ouverture', 'clic', 'site'], true)) {
  modifier($d, function (&$x) use ($quoi, $jour, $q) { foreach (($q['retour'] ?? false) === true ? [$quoi, $quoi . '_retour'] : [$quoi] as $k) $x['jours'][$jour][$k] = ($x['jours'][$jour][$k] ?? 0) + 1;
    if ($quoi === 'ouverture') $x['jours'][$jour]['chrono'] = ($x['jours'][$jour]['chrono'] ?? 0) + 1; // les personnes dont on compte le temps : celles venues depuis que cette mesure existe
    return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'usage') {
  $c = $q['choix'] ?? '';
  if (!is_string($c) || !isset(CHOIX[$c])) repondre(422, ['ok' => false]);
  modifier($d, function (&$x) use ($c, $jour) { $x['usage'][$c] = ($x['usage'][$c] ?? 0) + 1; $x['jours'][$jour]['usage'] = ($x['jours'][$jour]['usage'] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'niveau') {
  $n = $q['niveau'] ?? '';
  if (!in_array($n, NIVEAUX, true)) repondre(422, ['ok' => false]);
  modifier($d, function (&$x) use ($n) { $x['niveau'][$n] = ($x['niveau'][$n] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'jeu') {
  $g = $q['geste'] ?? '';
  if (!in_array($g, GESTES_JEU, true)) repondre(422, ['ok' => false]);
  modifier($d, function (&$x) use ($g) { $x['jeu'][$g] = ($x['jeu'][$g] ?? 0) + 1; return true; });
  repondre(200, ['ok' => true]);
}
if ($quoi === 'nouvelles') {
  $mail = is_string($q['email'] ?? null) ? strtolower(trim($q['email'])) : '';
  $c = $q['choix'] ?? '';
  if (strlen($mail) > 200 || !filter_var($mail, FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'email']);
  if (($q['accord'] ?? false) !== true) repondre(422, ['ok' => false, 'erreur' => 'accord']);
  if (!is_string($c) || !isset(CHOIX[$c]) || $c === 'passe') repondre(422, ['ok' => false]);
  $n = in_array($q['niveau'] ?? '', NIVEAUX, true) ? $q['niveau'] : ''; // absent : page d'avant la v126
  if (!empty($q['site'])) repondre(200, ['ok' => true]); // champ caché rempli : un robot
  $ok = modifier($d, function (&$x) use ($mail, $c, $n, $jour) {
    if (!isset($x['nouvelles'][$mail]) && count(array_filter($x['nouvelles'], fn($v) => ($v['date'] ?? '') === $jour)) >= MAX_PAR_JOUR) return false;
    $x['nouvelles'][$mail] = ['choix' => $c, 'niveau' => $n, 'date' => $jour, 'accord' => ACCORD_NOUVELLES];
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
