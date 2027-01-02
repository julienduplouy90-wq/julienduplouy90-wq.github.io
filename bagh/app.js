{
/* Bâgh : un mot par jour. Tout est gardé sur l'appareil (clé « bagh »). */
const CLE = "bagh", DELAIS = [0, 1, 2, 4, 9, 21, 45], PLUS = 2; // jours avant la prochaine révision selon le niveau ; mots bonus par jour
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const jourDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const auj = () => jourDe(new Date()), dans = (n) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return jourDe(d); };
const melange = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const s = (n) => n > 1 ? "s" : "";

const NEUF = () => ({ v: 1, nom: "", accueil: false, latin: true, mots: {}, jours: [], nouveaux: { d: "", n: 0 }, pod: { vus: [], dates: {} } });
function valide(o) {
  if (!o || o.v !== 1 || typeof o.mots !== "object") return null;
  const e = { ...NEUF(), nom: String(o.nom || "").slice(0, 30), accueil: !!o.accueil, latin: o.latin !== false };
  for (const m of MOTS) { const x = o.mots[m.id]; if (!x) break; e.mots[m.id] = { n: Math.min(6, Math.max(1, x.n | 0)), du: /^\d{4}-\d\d-\d\d$/.test(x.du) ? x.du : auj(), dit: !!x.dit }; }
  e.jours = Array.isArray(o.jours) ? o.jours.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)) : [];
  if (o.nouveaux?.d) e.nouveaux = { d: String(o.nouveaux.d), n: o.nouveaux.n | 0 };
  for (const { n } of EPISODES) { if (o.pod?.vus?.includes?.(n)) e.pod.vus.push(n); const d = o.pod?.dates?.[n]; if (/^\d{4}-\d\d-\d\d$/.test(d)) e.pod.dates[n] = d; }
  return e;
}
let E; try { E = valide(JSON.parse(localStorage.getItem(CLE))) || NEUF(); } catch { E = NEUF(); }
let gardeOk = true;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { if (gardeOk) info("Ce navigateur ne garde pas la progression."); gardeOk = false; } };
const appris = () => MOTS.filter((m) => E.mots[m.id]);
const soif = () => appris().filter((m) => E.mots[m.id].du <= auj());
const nouveauxDuJour = () => E.nouveaux.d === auj() ? E.nouveaux.n : 0;
/* Podcast : l'épisode k attend les 7k premiers mots, puis sort le samedi ou le dimanche qui suit (le jour même si on y est). */
const palier = (e) => Math.min(7 * e.n, MOTS.length);
function sortie(e) { const d = E.pod.dates[e.n]; if (!d) return ""; const x = new Date(d + "T12:00"), j = x.getDay(); if (j % 6) x.setDate(x.getDate() + 6 - j); return jourDe(x); }
const sorti = (e) => appris().length >= palier(e) && sortie(e) <= auj();
const prochain = () => MOTS[appris().length];
const stade = (m) => Math.min(5, E.mots[m.id]?.n || 0);
const typo = (h) => h.replace(/« /g, "«\u00a0").replace(/ (?=[»?!:;](?:[\s<"]|$))/g, "\u00a0");
const personne = (t) => { const n = E.nom || "ta moitié", v = /^[aeiouyhâàéèêîôû]/i.test(n); return esc(t.replace(/\b(d|qu)e \{x\}/g, v ? "$1'{x}" : "$&").replaceAll("{x}", () => n)); };
const marquerJour = () => { if (!E.jours.includes(auj())) E.jours.push(auj()); };

let tInfo; function info(t) { const i = $("#info"); i.textContent = t; i.classList.add("vu"); (feuille.open ? feuille : document.body).append(i); clearTimeout(tInfo); tInfo = setTimeout(() => i.classList.remove("vu"), 3200); }
const dire = (cle, lent) => Voix.dire(cle, lent).catch((e) => { if (e?.name !== "AbortError") info(e?.name === "NotAllowedError" ? "Touche « Écouter » pour lancer le son." : "Le son n'a pas pu être lu."); });
const ecoute = (cle) => `<div class="ecoute"><button data-dire="${cle}">Écouter</button><button data-dire="${cle}" data-lent="1">Lentement</button></div>`;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-dire]"); if (b) dire(b.dataset.dire, b.dataset.lent); });

/* ---------- Écrans ---------- */
let vue = "jour";
const VUES = { jour: vueJour, jardin: vueJardin, podcast: vuePodcast, reglages: vueReglages };
function aller(v, focus) {
  vue = VUES[v] ? v : "jour";
  $$("#onglets button").forEach((b) => b.dataset.vue === vue ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  montrer();
  if (focus) { scrollTo(0, 0); $("#vue").focus({ preventScroll: true }); }
}
$("#onglets").onclick = (e) => { const b = e.target.closest("button"); if (b) aller(b.dataset.vue, true); };

const montrer = () => VUES[vue]();

function vueJour() {
  const h = new Date().getHours(), nuit = h < 7 || h >= 20, faits = nouveauxDuJour(), nb = appris().length, p = prochain(), sec = soif(), pod = EPISODES.findLast((e) => sorti(e) && !E.pod.vus.includes(e.n));
  const m = faits ? MOTS[nb - 1] : p || MOTS[nb - 1], neuf = !faits && p, x = E.mots[m.id];
  const plantes = appris().slice(-24).sort((a, b) => stade(a) - stade(b)).slice(-8).map((q) => [q.massif, stade(q), E.mots[q.id].dit]);
  $("#vue").innerHTML = typo(`<div class="jour"><section class="scene ${nuit ? "nuit" : ""}">${arche(plantes, nuit)}
    <div class="mot-scene"><p lang="fa">${m.fa}</p>${neuf ? "" : `<p>${m.tr}<br>${m.fr}</p>`}</div></section>
  <section class="panneau">
    ${neuf ? `<div><h1>${nb ? `Ton mot n° ${m.id}` : "Ton premier mot"}</h1></div><p>${nb % 10 ? `Massif « ${MASSIFS[m.massif].nom} »` : `Nouveau massif : « ${MASSIFS[m.massif].nom} »`}. Bientôt, tu sauras ${MASSIFS[m.massif].but}.</p>
      <button class="btn large" id="b-decouvrir">Découvrir le mot</button>`
    : `<div><h1>${p ? "Ton mot du jour est planté" : "Tes 90 mots sont plantés"}</h1></div>
      <div class="carte"><h3>Ta mission</h3><p>${personne(m.mission)}</p><p class="tr">${m.ptr}</p>${ecoute("p" + m.id)}
      ${x.dit ? `<p class="verdict ok">C'est dit ! Un rossignol s'est posé sur ta plante.</p>` : `<button class="btn" id="b-dit">Je l'ai dit !</button>`}</div>`}
    ${sec.length && (neuf ? sec.length > 3 : 1) ? `<div class="carte soif"><p><b>${sec.length} plante${s(sec.length)} ${sec.length > 1 ? "ont" : "a"} soif.</b><br><span class="doux">Quelques questions pour ne pas oublier.</span></p><button class="btn clair" id="b-arroser">Arroser</button></div>` : ""}
    ${pod ? `<div class="carte soif"><p><b>Épisode ${pod.n} : ${pod.titre}</b><br><span class="doux">Le podcast de la semaine est sorti. Il dure ${Math.round(pod.duree / 60)} minutes.</span></p><button class="btn clair" id="b-pod">Écouter</button></div>` : ""}
    ${!neuf && !sec.length ? `<div class="rang">${p && faits <= PLUS ? `<button class="btn clair" id="b-plus">Un mot de plus</button>` : ""}<button class="btn clair" id="b-rejouer">Rejouer</button></div>` : ""}
  </section></div>`);
  $("#b-decouvrir")?.addEventListener("click", () => E.accueil ? seance(p) : accueil(() => seance(p)));
  $("#b-plus")?.addEventListener("click", () => seance(p));
  $("#b-dit")?.addEventListener("click", () => { x.dit = true; garder(); vueJour(); info("Bravo ! Un rossignol se pose sur ta plante."); });
  $("#b-arroser")?.addEventListener("click", arroser);
  $("#b-rejouer")?.addEventListener("click", arroser);
  $("#b-pod")?.addEventListener("click", () => { lancer(pod); aller("podcast", true); });
}

/* ---------- Podcast ---------- */
const minute = (t) => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, "0")}`;
let choisi = null, allure = 1, suivre = null;
const lancer = (e, t) => { choisi = e; if (!E.pod.vus.includes(e.n)) { E.pod.vus.push(e.n); garder(); $(`[data-ep="${e.n}"] i`)?.remove(); } return Radio.jouer(e, t).then(() => Radio.vitesse(allure)).catch((x) => { if (x?.name !== "AbortError") info("L'épisode n'a pas pu être lu. Il faut du réseau la première fois."); }); };
function vuePodcast() {
  const l = EPISODES.filter(sorti).reverse(), suite = EPISODES.find((e) => !sorti(e)), manque = suite && palier(suite) - appris().length, e = Radio.ep || (l.includes(choisi) ? choisi : l[0]);
  const quand = suite && (manque > 0 ? `Il attend encore ${manque} mot${s(manque)}. Il sortira le week-end qui suit.` : `Il sort ${new Date(sortie(suite) + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}.`);
  $("#vue").innerHTML = typo(`<div class="podcast"><h1>Le podcast du jardin</h1><p>Chaque week-end, une petite histoire avec les mots que tu as plantés depuis le début.</p>
  ${e ? `<section class="carte poste"><h2>${e.n}. ${e.titre}</h2><div class="touches"><button id="p-recul" aria-label="Reculer de 15 secondes">−15 s</button><button id="p-joue"></button><button id="p-avance" aria-label="Avancer de 15 secondes">+15 s</button></div>
    <input type="range" id="p-fil" min="0" max="${e.duree}" value="0" step="1" aria-label="Position dans l'épisode"><div class="temps"><span id="p-temps"></span><button id="p-allure"></button><span>${minute(e.duree)}</span></div>
    <details><summary>Lire le texte en écoutant</summary><p class="doux">Touche une ligne pour l'écouter.</p><div class="texte">${e.lignes.map((x, i) => x.length === 2 ? `<h3>${x[1]}</h3>` : `<button data-i="${i}">${x[1] ? `<span lang="fa">${x[1]}</span><span class="tr">${x[2]}</span>` : x[2]}</button>`).join("")}</div></details></section>` : ""}
  ${suite ? `<section class="carte"><h3>${l.length ? `Prochain épisode : ${suite.titre}` : "Ton premier épisode"}</h3><p>${quand}</p></section>` : ""}
  ${l.length > 1 ? `<section class="carte"><h2>Tous les épisodes</h2><div class="episodes">${l.map((x) => `<button data-ep="${x.n}" ${x === e ? 'aria-current="true"' : ""}><b>${x.n}. ${x.titre}</b><span class="doux">${Math.round(x.duree / 60)} min${E.pod.vus.includes(x.n) ? "" : "<i>, nouveau</i>"}</span></button>`).join("")}</div></section>` : ""}</div>`);
  if (suivre) Radio.avis.delete(suivre); suivre = null;
  if (!e) return;
  const lg = $$(".texte button"), fil = $("#p-fil"); let tient = false, actif = null, dessus = null;
  suivre = () => {
    if (!fil.isConnected) return;
    if (Radio.ep && Radio.ep !== e) return vuePodcast();
    const ici = Radio.ep === e, t = tient ? +fil.value : ici ? Radio.temps : 0, joue = ici && Radio.joue;
    if (dessus !== joue) { dessus = joue; $("#p-joue").innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${joue ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 4.5v15l12-7.5z"}"/></svg>`; $("#p-joue").setAttribute("aria-label", joue ? "Pause" : "Écouter"); }
    if (!tient) fil.value = t; $("#p-temps").textContent = minute(t); fil.setAttribute("aria-valuetext", minute(t));
    const b = ici && lg.findLast((x) => e.lignes[x.dataset.i][0] <= t + .1);
    if (b !== actif) { actif?.removeAttribute?.("aria-current"); actif = b; if (b) { b.setAttribute("aria-current", "true"); const z = b.parentNode; if (joue && z.clientHeight) z.scrollTo({ top: b.offsetTop - z.clientHeight / 3, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); } }
  };
  Radio.avis.add(suivre);
  const direAllure = () => { $("#p-allure").textContent = allure === 1 ? "Vitesse normale" : "Vitesse lente"; }; direAllure();
  $("#p-joue").onclick = () => Radio.ep === e && Radio.joue ? Radio.pause() : lancer(e);
  $("#p-recul").onclick = () => Radio.ep === e && Radio.saut(-15); $("#p-avance").onclick = () => Radio.ep === e && Radio.saut(15);
  $("#p-allure").onclick = () => { allure = allure === 1 ? .8 : 1; Radio.vitesse(allure); direAllure(); };
  fil.oninput = () => { tient = true; suivre(); }; fil.onchange = () => { tient = false; Radio.ep === e ? Radio.aller(+fil.value) : lancer(e, +fil.value); };
  lg.forEach((b) => b.onclick = () => lancer(e, e.lignes[b.dataset.i][0]));
  $$("[data-ep]").forEach((b) => b.onclick = () => { lancer(EPISODES[b.dataset.ep - 1]); scrollTo(0, 0); });
  suivre();
  if (navigator.serviceWorker?.controller && !E.pod.vus.includes(l[0].n)) fetch(`audio/podcast/e${l[0].n}.mp3`).catch(() => {}); // gardé d'avance pour le hors-ligne
}

function vueJardin() {
  const a = appris(), sec = soif().length, fleurs = a.filter((m) => stade(m) >= 5).length, dits = a.filter((m) => E.mots[m.id].dit).length;
  $("#vue").innerHTML = typo(`<div class="jardin"><h1>Ton jardin</h1>
  <div class="chiffres"><p><b>${a.length}</b>mot${s(a.length)} planté${s(a.length)}</p><p><b>${fleurs}</b>en fleur</p><p><b>${dits}</b>dit${s(dits)} pour de vrai</p><p><b>${E.jours.length}</b>jour${s(E.jours.length)} au jardin</p></div>
  ${a.length ? `<div class="rang"><button class="btn" id="b-arroser">${sec ? `Arroser ${sec} plante${s(sec)}` : "Rejouer avec mes mots"}</button></div>` : `<p>Il est encore vide. Découvre ton premier mot, il donnera ta première pousse.</p>`}
  <div class="massifs">${MASSIFS.map((f, i) => { const l = MOTS.slice(i * 10, i * 10 + 10), ouvert = E.mots[l[0].id];
    return `<section class="massif ${ouvert ? "" : "futur"}"><header><h3>${f.nom}</h3><p>${E.mots[l[9].id] ? "Tu sais" : "Pour"} ${f.but}.</p></header>${ouvert ? `<div class="plantes">${l.map((m) => E.mots[m.id] ? `<button data-mot="${m.id}" aria-label="${m.tr}, ${m.fr}">${svgPlante(i, stade(m), E.mots[m.id].dit)}<span>${m.tr}</span></button>` : `<div aria-hidden="true">${svgPlante(i, 0)}</div>`).join("")}</div>` : ""}</section>`; }).join("")}</div></div>`);
  $("#b-arroser")?.addEventListener("click", arroser);
  $$("[data-mot]").forEach((b) => b.onclick = () => fiche(MOTS[b.dataset.mot - 1]));
}

function vueReglages() {
  $("#vue").innerHTML = typo(`<div class="reglages"><h1>Réglages</h1>
  <section class="carte"><label for="nom">Avec qui parles-tu persan ?<input type="text" id="nom" maxlength="30" autocomplete="off" placeholder="Son prénom" value="${esc(E.nom)}"></label><p class="doux">Le prénom apparaît dans tes missions. Il reste sur cet appareil.</p>
    <label class="coche"><input type="checkbox" id="latin" ${E.latin ? "checked" : ""}>Afficher la prononciation dans les jeux</label><p class="doux">Décoche quand tu commences à lire l'écriture persane.</p></section>
  <section class="carte hors-apercu"><h2>Une vraie voix</h2><p>Les sons viennent d'une voix de synthèse. Demande à une personne iranienne de lire les mots : sa voix prendra la place, partout dans l'appli.</p><p class="doux">${Voix.cles.size} enregistrement${s(Voix.cles.size)} sur ${MOTS.length * 2}.</p><button class="btn" id="b-enr">Enregistrer sa voix</button></section>
  <section class="carte"><h2>Bien prononcer</h2><dl class="sons">${[["â", "long et profond, entre « a » et « o »"], ["a", "bref et ouvert, comme dans « patte »"], ["e", "comme « é »"], ["u", "comme « ou »"], ["kh", "la jota espagnole, ou le « ch » allemand de « Bach »"], ["gh", "un r français, plus au fond de la gorge"], ["r", "roulé, bref"], ["sh", "comme « ch » dans « chat »"], ["ch", "comme « tch » dans « tchèque »"], ["j", "comme « dj »"], ["'", "une petite coupure dans la voix"]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><p class="doux">Le persan se lit de droite à gauche. Les voyelles brèves a, e, o ne s'écrivent presque jamais.</p></section>
  <section class="carte hors-apercu"><h2>Sauvegarde</h2><p>Ta progression et les voix sont seulement sur cet appareil. Garde un fichier de côté de temps en temps.</p><div class="rang"><button class="btn clair" id="b-sauver">Enregistrer un fichier</button><button class="btn clair" id="b-relire">Reprendre un fichier</button></div><input type="file" id="fichier" accept=".json,application/json" hidden>
    <button class="lien" id="b-zero">Tout recommencer</button></section>
  <section class="carte"><h2>À savoir</h2><p>Bâgh (باغ) veut dire « jardin ». Notre mot « paradis » vient d'un vieux mot iranien qui désignait un jardin clos.</p><p class="doux">Persan parlé de Téhéran. Contenu rédigé avec une IA, à faire relire par une personne dont c'est la langue. Voix de synthèse Piper « ganji » et « reza_ibrahim » (CC0), narration du podcast « siwis » (CC BY 4.0). Polices Lalezar et Vazirmatn (SIL OFL).</p></section></div>`);
  $("#nom").oninput = (e) => { E.nom = e.target.value.trim().slice(0, 30); garder(); };
  $("#latin").onchange = (e) => { E.latin = e.target.checked; garder(); };
  $("#b-enr").onclick = () => enregistrer(MOTS.find((m) => !Voix.cles.has("m" + m.id) || !Voix.cles.has("p" + m.id)) || MOTS[0]);
  $("#b-sauver").onclick = async () => {
    try { const b = new Blob([JSON.stringify({ ...E, voix: await Voix.exporter().catch(() => ({})) })], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `bagh-${auj()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); info("Fichier préparé : regarde dans tes téléchargements."); }
    catch { info("Le fichier n'a pas pu être créé."); }
  };
  $("#b-relire").onclick = () => $("#fichier").click();
  $("#fichier").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { const o = JSON.parse(await f.text()), n = valide(o); if (!n) throw 0;
      demander(`Reprendre ce fichier ?`, `Il contient ${Object.keys(n.mots).length} mots. Ta progression actuelle (${appris().length} mots) sera remplacée.`, "Reprendre", async () => { E = n; garder(); let ok = true; await Voix.importer(o.voix).catch(() => ok = false); aller("jardin", true); info(ok ? "Ton jardin est de retour." : "Jardin repris, mais pas les voix."); });
    } catch { info("Ce fichier n'est pas une sauvegarde de Bâgh."); }
  };
  $("#b-zero").onclick = () => demander("Tout recommencer ?", "Tes mots plantés seront effacés. Les voix enregistrées restent.", "Effacer mon jardin", () => { E = { ...NEUF(), nom: E.nom, accueil: true, latin: E.latin }; garder(); aller("jour", true); });
}

/* ---------- Feuille ---------- */
const feuille = $("#feuille");
let quitter = null;
function ouvrir(html, fin) {
  quitter = fin || null;
  const i = $("#info", feuille); if (i) document.body.append(i);
  feuille.innerHTML = typo(html);
  if (!feuille.open) feuille.showModal();
  feuille.scrollTop = 0; feuille.focus({ preventScroll: true });
  $(".fermer", feuille)?.addEventListener("click", () => feuille.close());
}
feuille.tabIndex = -1;
feuille.addEventListener("close", () => { Voix.taire(); if (Voix.enCours) Voix.arreter(); document.body.append($("#info")); feuille.innerHTML = ""; const f = quitter; quitter = null; f?.(); montrer(); });
const HAUT = (pas, sur, titre) => `<div class="haut"><button class="fermer" aria-label="Fermer">×</button>${sur ? `<div class="pas" role="img" aria-label="Étape ${pas} sur ${sur}">${Array.from({ length: sur }, (_, i) => `<i class="${i < pas ? "fait" : ""}"></i>`).join("")}</div>` : `<h3 id="titre-feuille">${titre}</h3>`}</div>`;
function demander(titre, texte, oui, f) {
  ouvrir(`<div class="f">${HAUT(0, 0, titre)}<div class="corps"><p>${esc(texte)}</p></div><div class="bas"><button class="btn large" id="b-oui">${oui}</button><button class="btn clair large" id="b-non">Annuler</button></div></div>`);
  $("#b-non").onclick = () => feuille.close(); $("#b-oui").onclick = () => { feuille.close(); f(); };
}
function accueil(suite) {
  ouvrir(`<div class="f">${HAUT(0, 0, "Bienvenue dans Bâgh")}<form class="corps" id="f-nom"><p>Chaque jour, tu plantes un mot de persan. Tu l'écoutes, tu joues avec, puis tu le dis à quelqu'un qui compte.</p><p>Tu rates un jour ? Rien n'est perdu, ton jardin t'attend.</p>
  <label for="nom1">Avec qui vas-tu parler persan ?<input type="text" id="nom1" maxlength="30" autocomplete="off" placeholder="Son prénom (facultatif)"></label><button class="btn large">C'est parti</button></form></div>`);
  $("#f-nom").onsubmit = (e) => { e.preventDefault(); E.nom = $("#nom1").value.trim(); E.accueil = true; garder(); suite(); };
}

/* ---------- Séance du jour : mot, phrase, jeu, mission ---------- */
function seance(m) {
  const l = LETTRES[m.id], suivant = (f) => $("#b-suite").onclick = f;
  const e1 = () => { ouvrir(`<div class="f">${HAUT(1, 4)}<div class="corps centre"><div class="vedette"><p class="fa" lang="fa">${m.fa}</p><p class="tr">${m.tr}</p><p class="fr">${m.fr}</p>${ecoute("m" + m.id)}</div><p>${m.note}</p>
    ${l ? `<div class="lettre"><span lang="fa">${l[0]}</span><p><b>Ta lettre du jour : ${l[1]}</b><br>Son : ${l[2]}. Cherche-la dans le mot.</p></div>` : ""}</div><div class="bas"><button class="btn large" id="b-suite">Voir la phrase</button></div></div>`); dire("m" + m.id); suivant(e2); };
  const e2 = () => { ouvrir(`<div class="f">${HAUT(2, 4)}<div class="corps centre"><div class="vedette"><p class="fa phrase" lang="fa">${m.pfa}</p><p class="tr">${m.ptr}</p><p class="fr">${m.pfr}</p>${ecoute("p" + m.id)}</div><p><b>Mot à mot :</b> ${m.lit}</p><p class="doux">Écoute-la, puis répète-la trois fois à voix haute, de plus en plus vite.</p></div><div class="bas"><button class="btn large" id="b-suite">C'est répété, on joue</button></div></div>`); dire("p" + m.id); suivant(e3); };
  const e3 = () => { const avant = melange(soif()).sort((a, b) => E.mots[a.id].n - E.mots[b.id].n).slice(0, 5); let anciens = avant; if (avant.length < 3) anciens = [...avant, ...melange(appris().filter((x) => !avant.includes(x))).slice(0, 3 - avant.length)];
    jouer([[m, "ecoute"], ...anciens.map((x) => [x]), [m, "ordre"]], [3, 4], e4, m); };
  const e4 = () => {
    E.mots[m.id] = { n: 1, du: dans(1), dit: false }; E.nouveaux = { d: auj(), n: nouveauxDuJour() + 1 }; for (const e of EPISODES) if (appris().length === palier(e)) E.pod.dates[e.n] = auj(); marquerJour(); garder();
    ouvrir(`<div class="f">${HAUT(4, 4)}<div class="corps centre">${svgPlante(m.massif, 1, false, "pousse petite").replace("0 0 100 96", "20 52 60 40")}<h2>« ${m.tr} » est planté</h2>${m.id % 10 ? "" : `<p><b>Massif terminé !</b> Tu sais maintenant ${MASSIFS[m.massif].but}.</p>`}<p class="mission">${personne(m.mission)}</p></div><div class="bas"><button class="btn large" id="b-suite">Je relève la mission</button></div></div>`);
    suivant(() => feuille.close());
  };
  e1();
}
function arroser() {
  let l = melange(soif()).sort((a, b) => E.mots[a.id].n - E.mots[b.id].n).slice(0, 8);
  if (!l.length) l = melange(appris()).slice(0, 6);
  if (!l.length) return;
  const q = l.map((m) => [m]); if (appris().length >= 6) q.splice(Math.min(3, q.length), 0, [null, "lettre"]);
  jouer(q, null, (bon, total) => {
    marquerJour(); garder(); const r = soif().length;
    ouvrir(`<div class="f">${HAUT(0, 0, "Jardin arrosé")}<div class="corps">${svgPlante(l[0].massif, stade(l[0]), E.mots[l[0].id].dit, "pousse")}<h2>${bon} sur ${total} du premier coup</h2><p>${bon === total ? "Âfarin ! Tes plantes ont bien grandi." : "Les mots ratés reviendront demain. C'est comme ça qu'ils s'accrochent."}</p></div><div class="bas">${r ? `<button class="btn large" id="b-encore">Arroser encore (${r})</button>` : ""}<button class="btn clair large" id="b-suite">Terminer</button></div></div>`);
    $("#b-suite").onclick = () => feuille.close(); $("#b-encore")?.addEventListener("click", arroser);
  });
}

/* ---------- Jeux ---------- */
function noter(m, bon) {
  const x = E.mots[m.id]; if (!x) return;
  if (!bon) { x.n = Math.max(1, x.n - 1); x.du = dans(1); }
  else if (x.du <= auj()) { x.n = Math.min(6, x.n + 1); x.du = dans(DELAIS[x.n]); }
  garder();
}
function leurres(m, n) {
  const ex = new Set([m.id, ...PROCHES.filter((g) => g.includes(m.id)).flat()]), connus = appris().filter((x) => !ex.has(x.id));
  const l = melange(connus).slice(0, n);
  for (const x of melange(MOTS.slice(0, Math.max(12, appris().length + 6)))) if (l.length < n && !ex.has(x.id) && !l.includes(x)) l.push(x);
  return l;
}
const jetons = (t) => t.split(/\s+/).map((w) => w.replace(/[.,!?]/g, ""));
function typeDe(m) {
  const n = E.mots[m.id]?.n || 1, o = n <= 1 ? ["ecoute", "sens"] : n === 2 ? ["sens", "lire", "ordre"] : n === 3 ? ["ecoute", "lire", "ordre", "voix"] : ["voix", "ordre", "voix", "lire"];
  const t = o[Math.random() * o.length | 0];
  return t === "ordre" && jetons(m.ptr).length < 3 ? "sens" : t;
}
/* file : [mot, type?]. La première réponse à chaque question compte ; une question ratée revient à la fin, sans être notée. */
function jouer(file, etape, fin, neuf) {
  const total = file.length, vus = new Set(); let bons = 0, fait = 0;
  file = file.map(([m, t]) => ({ m, t: t === "ordre" && jetons(m.ptr).length < 3 ? "sens" : t || typeDe(m) }));
  const haut = () => etape ? HAUT(...etape) : HAUT(fait, total);
  const suite = () => file.length ? poser(file.shift()) : fin(bons, total);
  function verdict(q, bon, rappel) {
    if (!q.bis) { fait++; if (bon) bons++; if (q.m && q.m !== neuf && !vus.has(q.m.id)) { vus.add(q.m.id); noter(q.m, bon); } }
    if (!bon) file.push({ ...q, bis: true });
    const m = q.m, z = $(".bas", feuille);
    z.innerHTML = `<p class="verdict ${bon ? "ok" : "non"}" role="status">${bon ? ["Âfarin !", "Bien joué !", "C'est ça !"][Math.random() * 3 | 0] : "Pas tout à fait."}</p>${rappel ? `<p>${rappel}</p>` : ""}<button class="btn large" id="b-suite">Continuer</button>`;
    $("#b-suite").onclick = suite; $("#b-suite").focus({ preventScroll: true }); z.scrollIntoView({ block: "nearest" });
    if (m) dire((q.t === "ordre" ? "p" : "m") + m.id);
  }
  const rappel = (m) => `<b>${m.tr}</b> <span lang="fa">${m.fa}</span> : ${m.fr}`;
  function choix(q, titre, corps, options, duo) { // options : [html, juste?]
    ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>${titre}</h2>${corps}<div class="choix ${duo ? "duo" : ""}">${options.map((o) => `<button>${o[0]}</button>`).join("")}</div></div><div class="bas"></div></div>`);
    const b = $$(".choix button", feuille);
    b.forEach((x, i) => x.onclick = () => { b.forEach((y, j) => { y.disabled = true; if (options[j][1]) y.classList.add("juste"); }); if (!options[i][1]) x.classList.add("faux"); verdict(q, !!options[i][1], q.m ? rappel(q.m) : q.r); });
  }
  function poser(q) {
    const m = q.m;
    if (q.t === "lettre") {
      const l = melange(Object.entries(LETTRES).filter(([id]) => E.mots[id]).map(([, x]) => x)), x = l[0];
      q.r = `<span lang="fa">${x[0]}</span> s'appelle ${x[1]} : ${x[2]}.`;
      return choix(q, `Quelle lettre fait ce son : ${x[2]} ?`, "", melange(l.slice(0, 4)).map((y) => [`<span lang="fa">${y[0]}</span>`, y === x]), true);
    }
    const opt = () => melange([m, ...leurres(m, 3)]);
    if (q.t === "ecoute") { choix(q, "Qu'est-ce que tu entends ?", `<div class="vedette">${ecoute("m" + m.id)}</div>`, opt().map((x) => [x.fr, x === m])); return dire("m" + m.id); }
    if (q.t === "lire") return choix(q, "Que veut dire ce mot ?", `<div class="vedette"><p class="fa" lang="fa">${m.fa}</p>${E.latin && (E.mots[m.id]?.n || 0) < 4 ? `<p class="tr">${m.tr}</p>` : ""}</div>`, opt().map((x) => [x.fr, x === m]));
    if (q.t === "sens") return choix(q, `Comment dit-on « ${m.fr} » ?`, "", opt().map((x) => [`<span lang="fa">${x.fa}</span>${E.latin ? x.tr : ""}`, x === m]), true);
    if (q.t === "voix") {
      ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>Dis-le à voix haute</h2><div class="vedette"><p class="fr"><b>${m.pfr}</b></p></div><p class="doux">Avec le mot « ${m.fr} ». Cherche vraiment avant de regarder.</p></div><div class="bas"><button class="btn large" id="b-voir">Voir la réponse</button></div></div>`);
      return void ($("#b-voir").onclick = () => {
        $(".vedette", feuille).innerHTML = `<p class="fa phrase" lang="fa">${m.pfa}</p><p class="tr">${m.ptr}</p><p class="fr">${m.pfr}</p>${ecoute("p" + m.id)}`; dire("p" + m.id);
        $(".bas", feuille).innerHTML = `<div class="rang"><button class="btn clair" id="b-rate">Pas encore</button><button class="btn" id="b-su">Je le savais</button></div>`;
        $("#b-su").onclick = () => verdict(q, true, ""); $("#b-rate").onclick = () => verdict(q, false, rappel(m));
      });
    }
    // remettre la phrase en ordre
    const but = jetons(m.ptr); let pi = melange(but.map((w, i) => i)); if (pi.every((v, i) => v === i)) pi.reverse();
    const mis = [];
    ouvrir(`<div class="f">${haut()}<div class="corps centre"><h2>Remets la phrase en ordre</h2><p class="fr">${m.pfr}</p>${ecoute("p" + m.id)}<div class="reponse" aria-label="Ta phrase"></div><div class="pioche">${pi.map((i) => `<button data-i="${i}">${but[i]}</button>`).join("")}</div></div><div class="bas"><button class="btn large" id="b-verif" disabled>Vérifier</button></div></div>`);
    const dessine = () => { $(".reponse", feuille).innerHTML = mis.map((i, k) => `<button data-k="${k}" aria-label="Retirer ${but[i]}">${but[i]}</button>`).join(""); $$(".pioche button", feuille).forEach((b) => b.disabled = mis.includes(+b.dataset.i)); $("#b-verif").disabled = mis.length < but.length; };
    $(".pioche", feuille).onclick = (e) => { const b = e.target.closest("button"); if (b && !mis.includes(+b.dataset.i)) { mis.push(+b.dataset.i); dessine(); } };
    $(".reponse", feuille).onclick = (e) => { const b = e.target.closest("button"); if (b && $("#b-verif")) { mis.splice(+b.dataset.k, 1); dessine(); } };
    $("#b-verif").onclick = () => verdict(q, mis.map((i) => but[i]).join(" ") === but.join(" "), `<b>${m.ptr}</b><br>${m.lit}`);
  }
  suite();
}

/* ---------- Fiche d'un mot, enregistrement ---------- */
function fiche(m) {
  const x = E.mots[m.id], j = Math.round((new Date(x.du + "T12:00") - new Date(auj() + "T12:00")) / 864e5);
  ouvrir(`<div class="f">${HAUT(0, 0, `Mot n° ${m.id}`)}<div class="corps"><div class="vedette"><p class="fa" lang="fa">${m.fa}</p><p class="tr">${m.tr}</p><p class="fr">${m.fr}</p>${ecoute("m" + m.id)}</div><p>${m.note}</p>
    <div class="vedette"><p class="fa phrase" lang="fa">${m.pfa}</p><p class="tr">${m.ptr}</p><p class="fr">${m.pfr}</p>${ecoute("p" + m.id)}</div><p><b>Mot à mot :</b> ${m.lit}</p>
    <p><b>Mission :</b> ${personne(m.mission)}</p><p class="doux">${j <= 0 ? "Cette plante a soif." : `Prochain arrosage ${j === 1 ? "demain" : `dans ${j} jours`}.`}</p></div>
    <div class="bas">${x.dit ? "" : `<button class="btn large" id="b-dit">Je l'ai dit pour de vrai !</button>`}<button class="btn clair large hors-apercu" id="b-voix">Enregistrer une vraie voix</button></div></div>`);
  $("#b-dit")?.addEventListener("click", () => { x.dit = true; garder(); fiche(m); info("Un rossignol se pose sur ta plante."); });
  $("#b-voix").onclick = () => enregistrer(m);
}
function enregistrer(m) {
  if (Voix.enCours) Voix.arreter();
  const ligne = (t, fa, tr) => `<div class="enr"><p class="fa phrase" lang="fa" style="font-size:32px">${fa}</p><p class="tr">${tr}</p><div class="rang"><button class="btn clair" data-enr="${t}">Enregistrer</button><button class="btn clair" data-dire="${t}">Écouter</button></div>${Voix.cles.has(t) ? `<button class="lien" data-ote="${t}">Revenir à la voix de synthèse</button>` : ""}</div>`;
  ouvrir(`<div class="f">${HAUT(0, 0, `Voix : mot ${m.id} sur ${MOTS.length}`)}<div class="corps"><p>${m.fr}. Touche « Enregistrer », lis à voix haute, touche encore pour finir.</p>${ligne("m" + m.id, m.fa, m.tr)}${ligne("p" + m.id, m.pfa, m.ptr)}</div>
    <div class="bas"><div class="rang"><button class="btn clair" id="b-prec" ${m.id > 1 ? "" : "disabled"}>Précédent</button><button class="btn" id="b-suite">${m.id < MOTS.length ? "Suivant" : "Terminer"}</button></div></div></div>`);
  $("#b-prec").onclick = () => enregistrer(MOTS[m.id - 2]); $("#b-suite").onclick = () => m.id < MOTS.length ? enregistrer(MOTS[m.id]) : feuille.close();
  $$("[data-ote]", feuille).forEach((b) => b.onclick = async () => { await Voix.effacer(b.dataset.ote).catch(() => {}); enregistrer(m); });
  $$("[data-enr]", feuille).forEach((b) => b.onclick = async () => {
    const autres = $$("button", feuille).filter((x) => x !== b && !x.classList.contains("fermer"));
    if (Voix.enCours) { b.disabled = true; try { await Voix.arreter(b.dataset.enr); enregistrer(m); info("Voix enregistrée."); } catch { enregistrer(m); info("L'enregistrement n'a pas pu être gardé."); } return; }
    b.disabled = true;
    try { await Voix.demarrer(); if (!b.isConnected) return Voix.arreter(); b.textContent = "Terminer"; b.classList.add("actif"); autres.forEach((x) => x.disabled = true); }
    catch { info("Le micro n'est pas disponible ici. Vérifie l'autorisation du navigateur."); }
    b.disabled = false;
  });
}

document.addEventListener("visibilitychange", () => { if (!document.hidden && !feuille.open && (vue === "jour" || vue === "jardin")) montrer(); });
aller("jour");
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch(() => {});
}
