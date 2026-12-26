/* Écrans et stockage de Boussole. Les règles de réflexion sont dans logique.js. */
{
const L = Logique, CLE = "boussole-v1";
const $ = (id) => document.getElementById(id);
const ecran = $("ecran");
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const auj = () => L.jourDe(new Date());
const neufId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const vide = () => ({ v: 1, boussole: { compte: [], refus: [] }, choix: [], brouillon: "" });
const dansCadre = (() => { try { return window.top !== window; } catch { return true; } })();
const lisible = L.lisible;

/* ---------- Stockage ---------- */
let E = vide();
function alerter(t) { $("alerte").textContent = t; $("alerte").hidden = !t; }
function charger() {
  let brut = null;
  try { brut = localStorage.getItem(CLE); } catch { return alerter("Ce navigateur refuse d’enregistrer : tes réponses disparaîtront en fermant la page. Copie-les depuis Réglages avant de partir."); }
  if (!brut) return;
  let e = null;
  try { e = L.lire(JSON.parse(brut)); } catch { /* illisible : traité juste après */ }
  if (e) { E = e; return; }
  try { localStorage.setItem(`${CLE}-illisible`, brut); } catch { /* place insuffisante */ }
  alerter("Tes anciennes réponses n’ont pas pu être relues. Restaure ta dernière sauvegarde depuis Réglages.");
}
function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(E)); }
  catch { alerter("L’enregistrement a échoué : copie tes réponses depuis Réglages avant de fermer la page."); }
}

/* ---------- Petits outils d'interface ---------- */
let minuteur;
function dire(t) { $("info").textContent = t; clearTimeout(minuteur); minuteur = setTimeout(() => { $("info").textContent = ""; }, 4000); }
function demander(titre, texte, oui) {
  const d = $("dialogue");
  $("dlgTitre").textContent = titre; $("dlgTexte").textContent = texte; $("dlgOui").textContent = oui;
  return new Promise((res) => {
    let r = false;
    $("dlgOui").onclick = () => { r = true; d.close(); };
    $("dlgNon").onclick = () => d.close();
    d.onclose = () => res(r);
    d.showModal();
  });
}
const aller = (h) => { if (location.hash.slice(1) === h) rendre(); else location.hash = h; };
const trouver = (id) => E.choix.find((c) => c.id === id);
const criteres = (c) => c.criteres || L.criteresDe(E.boussole);
const optionPar = (c, id) => c.options.find((o) => o.id === id);

/* Ponctuation française : jamais de « ? » ou de « : » seul en début de ligne. Les champs ne sont pas touchés. */
function insecables(racine) {
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.tagName !== "TEXTAREA") n.data = n.data.replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0"); }
}

/* ---------- Rose des vents ---------- */
function rose() {
  const p = (r, d) => { const a = (d - 90) * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; };
  let traits = "", chiffres = "", etoile = "";
  for (let d = 0; d < 360; d += 5) traits += `M${p(196, d)}L${p(d % 30 ? (d % 10 ? 188 : 182) : 174, d)}M${p(140, d)}L${p(d % 30 ? 135 : 128, d)}`;
  for (let d = 0; d < 360; d += 30) chiffres += `<text transform="rotate(${d}) translate(0 -153)" text-anchor="middle">${d || "N"}</text>`;
  for (const [pas, long, base] of [[45, 84, 26], [0, 122, 26]]) for (let i = 0; i < 4; i++) {
    const d = pas + i * 90;
    etoile += `<path d="M0 0L${p(long, d)}L${p(base, d - 45)}Z" fill="var(--eau)"/><path d="M0 0L${p(long, d)}L${p(base, d + 45)}Z" fill="var(--mag)"/>`;
  }
  return `<svg class="rose" viewBox="-205 -205 410 410" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g class="tourne" stroke="var(--mag)" stroke-width="1.5" fill="none" stroke-linejoin="round"><circle r="196"/><circle r="140"/><path d="${traits}"/>${etoile}<g fill="var(--mag)" stroke="none" font-family="Alegreya Sans" font-size="19" font-weight="700">${chiffres}</g></g></svg>`;
}
const cote = `<svg class="cote" viewBox="0 0 1200 600" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path d="M560 600C600 470 720 480 790 400S880 210 1010 170 1130 60 1200 40V600Z" fill="var(--fond2)"/><path d="M760 600C800 520 900 530 960 450S1040 310 1110 280 1170 220 1200 215V600Z" fill="var(--terre)" stroke="var(--trait)" stroke-width="2"/></svg>`;

/* ---------- Résumé à voix haute ---------- */
/* Voix de l'appareil uniquement : certaines voix de navigateur envoient le texte sur Internet, on les écarte. */
const synthese = window.speechSynthesis;
let parole = 0, enCours = []; // enCours garde les phrases en mémoire, sinon Chrome peut oublier d'annoncer la fin
const voixFr = () => (synthese?.getVoices() || []).filter((v) => /^fr([-_]|$)/i.test(v.lang));
function meilleureVoix() {
  const note = (v) => (/^fr[-_]FR/i.test(v.lang) ? 4 : 0) + (/premium|enhanced|améliorée/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0) - (/eddy|flo\b|grand|reed|rocko|sandy|shelley/i.test(v.name) ? 3 : 0);
  return voixFr().filter((v) => v.localService).sort((a, b) => note(b) - note(a))[0];
}
const boutonEcouter = (c) => synthese ? `<div class="actions"><button type="button" id="ecouter" data-agir="ecouter" data-id="${c.id}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5ZM15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/></svg><span>Écouter le résumé</span></button></div>` : "";
function etatEcoute(oui) { const s = $("ecouter")?.querySelector("span"); if (s) s.textContent = oui ? "Arrêter la lecture" : "Écouter le résumé"; }
function taire() { parole++; enCours = []; synthese?.cancel(); etatEcoute(false); }
function ecouter(c) {
  if (enCours.length) return taire();
  const voix = meilleureVoix();
  if (!voix) return dire(voixFr().length ? "Les voix françaises de ce navigateur passent par Internet : Boussole ne leur confie pas tes réponses." : "Aucune voix française trouvée. Ajoute-en une dans les réglages de ton appareil, à « synthèse vocale », puis réessaie.");
  taire();
  const moi = parole, phrases = L.resume(c, criteres(c), jourRef(c)).flatMap((t) => t.replace(/([.!?…])\s+/g, "$1\n").split("\n"));
  enCours = phrases.map((t) => Object.assign(new SpeechSynthesisUtterance(t), { voice: voix, lang: voix.lang.replace("_", "-") }));
  const fin = () => { if (moi === parole) { enCours = []; etatEcoute(false); } };
  enCours[enCours.length - 1].onend = fin;
  for (const u of enCours) { u.onerror = () => { if (moi === parole) { taire(); dire("La lecture s’est interrompue. Réessaie."); } }; synthese.speak(u); }
  etatEcoute(true);
}

/* ---------- Écrans ---------- */
const lienChoix = (c) => c.statut === "encours" ? `#c-${c.id}-${c.etape}` : `#f-${c.id}`;
const ligneChoix = (c, sous) => `<li><a href="${lienChoix(c)}"><b>${esc(c.question || "Choix sans titre")}</b><span class="aide">${esc(sous)}</span></a></li>`;
const formNeuf = (titre, balise) => `<form id="neuf"><${balise} tabindex="-1"><label for="brouillon">${titre}</label></${balise}>
  <textarea id="brouillon" rows="2" placeholder="Écris-le comme une question">${esc(E.brouillon)}</textarea>
  <p class="erreur" id="erreur" role="alert"></p><button>Y voir clair</button></form>`;

function vueAccueil() {
  const j = auj(), dus = L.aRevoir(E.choix, j);
  const encours = E.choix.filter((c) => c.statut === "encours").sort((a, b) => (a.echeance || "9") < (b.echeance || "9") ? -1 : 1);
  const decides = E.choix.filter((c) => c.statut === "decide" && !dus.includes(c)).sort((a, b) => (a.decision.revoir || "9") < (b.decision.revoir || "9") ? -1 : 1);
  const pretes = L.criteresDe(E.boussole).length;
  const d = dus[0];
  const quand = (c) => !c.echeance ? "Pas de date" : c.echeance < j ? `La date du ${lisible(c.echeance)} est passée` : c.echeance === j ? "À décider aujourd’hui" : `À décider avant le ${lisible(c.echeance)}`;
  return `<section class="hero">${cote}<div class="dit">${d
    ? `<p>Le moment est venu de regarder en arrière${dus.length > 1 ? ` (${dus.length} choix)` : ""}.</p><h1 tabindex="-1">C’était un bon choix ?</h1><p class="sujet">${esc(d.question)}</p><p>Tu avais décidé : ${esc(L.nomOption(optionPar(d, d.decision.option)))}.</p><div class="actions"><a class="bouton" href="#f-${d.id}">Répondre</a></div>`
    : formNeuf("Quel choix t’occupe l’esprit ?", "h1")}</div>${rose()}</section>
  ${dus.length > 1 ? `<section class="bande sable"><div class="pile"><h2>À regarder aussi</h2><ul class="liste">${dus.slice(1).map((c) => ligneChoix(c, `Décidé, retour prévu le ${lisible(c.decision.revoir)}`)).join("")}</ul></div></section>` : ""}
  ${d ? `<section class="bande"><div>${formNeuf("Un autre choix t’occupe l’esprit ?", "h2")}</div></section>` : ""}
  ${pretes ? "" : `<section class="bande sable"><div class="pile"><h2>Commence par ta boussole</h2><p>Écris une fois ce qui compte pour toi et ce que tu ne veux plus. Chaque choix sera ensuite comparé à ces mots, les tiens.</p><a class="bouton" href="#boussole">Écrire ma boussole</a></div></section>`}
  ${encours.length || decides.length ? `<section class="bande"><div class="deux">
    ${encours.length ? `<div class="pile"><h2>À décider</h2><ul class="liste">${encours.map((c) => ligneChoix(c, quand(c))).join("")}</ul></div>` : ""}
    ${decides.length ? `<div class="pile"><h2>Décidé</h2><ul class="liste">${decides.map((c) => ligneChoix(c, [L.nomOption(optionPar(c, c.decision.option)), c.decision.pas && `Premier pas : ${c.decision.pas}`].filter(Boolean).join(". "))).join("")}</ul></div>` : ""}
  </div></section>` : ""}`;
}

let attente = ""; // choix commencé avant d'avoir écrit sa boussole
const MAX = { compte: 5, refus: 3 };
function vueBoussole() {
  const b = E.boussole;
  while (b.compte.length < 3) b.compte.push({ id: neufId("k"), texte: "" });
  if (!b.refus.length) b.refus.push({ id: neufId("k"), texte: "" });
  const bloc = (g, titre, aide) => `<section class="pile"><h2>${titre}</h2><p class="aide">${aide}</p>
    ${b[g].map((c, i) => `<div class="ligne"><input type="text" id="b-${c.id}" data-boussole="${g}" data-id="${c.id}" value="${esc(c.texte)}" maxlength="120" aria-label="${titre}, ligne ${i + 1}"><button type="button" class="oter" data-oter="${g}" data-id="${c.id}" aria-label="Retirer la ligne ${i + 1}">×</button></div>`).join("")}
    ${b[g].length < MAX[g] ? `<button type="button" class="second" data-plus="${g}">Ajouter une ligne</button>` : ""}</section>`;
  const c = trouver(attente);
  return `<section class="bande eau1"><div class="pile"><h1 tabindex="-1">Ma boussole</h1><p>${c ? "Ton choix est gardé. Écris d’abord ce qui compte pour toi, tu le reprendras juste après." : "Tes mots, avec lesquels chaque choix sera comparé. Tu peux les changer quand tu veux : les choix déjà décidés gardent la boussole de l’époque."}</p></div></section>
  <div class="bande"><div class="deux">${bloc("compte", "Ce qui compte pour moi", "Trois à cinq choses. Pour les trouver : quel moment récent t’a donné le sentiment d’être à ta place ? Qu’est-ce qui te manquerait le plus si on te l’enlevait ?")}
  ${bloc("refus", "Ce que je ne veux plus", "Trois au plus. Qu’est-ce qui t’a déjà coûté trop cher, et que tu refuses de revivre ?")}</div></div>
  <div class="bande" style="padding-top:0"><div class="actions">${c ? `<button type="button" data-agir="reprendre">Reprendre mon choix</button>` : `<a class="bouton" href="#accueil">C’est bon</a>`}<span class="aide">Enregistré au fur et à mesure.</span></div></div>`;
}

const radio = (lie, val, coche, titre, sous = "", id = "") => `<label class="choisir"><input type="radio" name="${lie}" data-lie="${lie}" value="${val}"${id ? ` id="${id}"` : ""}${coche ? " checked" : ""}><span>${esc(titre)}${sous ? `<small>${esc(sous)}</small>` : ""}</span></label>`;
const trois = (lie, vals, actuel, nom, nombre) => `<div class="trois" role="radiogroup" aria-label="${esc(nom)}">${vals.map(([v, t]) => `<label><input type="radio" name="${lie}" data-lie="${lie}"${nombre ? " data-nombre" : ""} value="${v}"${actuel === v ? " checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
const dates = (lie, actuel, l) => `<div class="dates">${l.map(([t, j]) => `<button type="button" data-date="${lie}" data-jour="${j}" aria-pressed="${actuel === j}">${t}</button>`).join("")}</div>
  <label class="nom" for="date">Ou une date précise</label><input type="date" id="date" data-lie="${lie}" value="${actuel}">`;

const ECRANS = {
  question: (c) => ["Qu’est-ce que tu dois décider ?", "Une seule décision à la fois, écrite comme une question.",
    `<textarea id="f-question" data-lie="question" aria-label="Ta décision">${esc(c.question)}</textarea><h2>Pour quand ?</h2>
    ${dates("echeance", c.echeance, [["Aujourd’hui", auj()], ["Dans une semaine", L.ajouter(auj(), { jours: 7 })], ["Dans un mois", L.ajouter(auj(), { mois: 1 })], ["Pas de date", ""]])}`],
  options: (c) => {
    const libres = c.options.filter((o) => o.type === "libre"), essai = optionPar(c, "essai");
    return ["Quelles sont tes options ?", "Celles que tu envisages, même à moitié. Deux autres sont toujours ajoutées, parce qu’on les oublie.",
      `${libres.map((o, i) => `<div class="ligne"><input type="text" id="o-${o.id}" data-option="${o.id}" value="${esc(o.texte)}" maxlength="140" placeholder="Option ${i + 1}" aria-label="Option ${i + 1}"><button type="button" class="oter" data-agir="oterOption" data-id="${o.id}" aria-label="Retirer l’option ${i + 1}">×</button></div>`).join("")}
      ${libres.length < 4 ? `<button type="button" class="second" data-agir="plusOption">Ajouter une option</button>` : ""}
      <div class="bloc eau1"><p><b>Ne rien changer</b></p><p>Garder la situation telle qu’elle est.</p></div>
      <div class="bloc eau1"><label class="nom" for="o-essai">Un petit essai d’abord</label><p id="aideEssai">Comment goûter à ce choix sans t’engager, pendant quelques jours ou à petite échelle ?</p><input type="text" id="o-essai" data-option="essai" value="${esc(essai.texte)}" maxlength="140" aria-describedby="aideEssai"></div>`];
  },
  retour: (c) => ["Et si tu te trompais, pourrais-tu revenir en arrière ?", "Pense à ce que ça coûterait en temps, en argent et en relations.",
    `<fieldset>${radio("retour", "facile", c.retour === "facile", "Oui, facilement", "Quelques jours ou un peu d’argent", "retour-facile")}
    ${radio("retour", "couteux", c.retour === "couteux", "Oui, mais ça coûterait cher", "Des mois, une grosse somme ou une relation abîmée")}
    ${radio("retour", "impossible", c.retour === "impossible", "Non, presque pas", "Ce serait fait pour de bon")}</fieldset>
    <div class="vite"><p>Ce choix se rattrape. Tu peux décider tout de suite et corriger en route, ou continuer les questions si tu en as besoin.</p><button type="button" class="second" data-agir="vite">Décider tout de suite</button></div>`],
  accord: (c, o) => [`« ${L.nomOption(o)} »`, "Cette option te rapproche-t-elle de ta boussole, ou t’en éloigne-t-elle ?",
    criteres(c).map((k) => { const v = (c.accord[o.id] || {})[k.id], r = k.genre === "refus";
      return `<div class="critere pile"><h3>${r ? "Ce que je ne veux plus : " : ""}${esc(k.texte)}</h3>${trois(`accord.${o.id}.${k.id}`, r ? [[1, "M’en protège"], [0, "Ne change rien"], [-1, "M’y ramène"]] : [[1, "Rapproche"], [0, "Ne change rien"], [-1, "Éloigne"]], v, k.texte, true)}</div>`; }).join("")],
  pire: (c) => ["Si ça tournait mal, que se passerait-il ?", "Le pire réaliste, pas le pire imaginable. Une phrase suffit.",
    c.options.map((o) => { const p = c.pire[o.id] || {};
      return `<div class="critere pile"><h3><label for="p-${o.id}">${esc(L.nomOption(o))}</label></h3><textarea id="p-${o.id}" data-lie="pire.${o.id}.texte" rows="2" style="min-height:76px">${esc(p.texte)}</textarea><p>Tu t’en remettrais ?</p>${trois(`pire.${o.id}.remise`, [["oui", "Oui"], ["difficile", "Difficilement"], ["non", "Non"]], p.remise, `Se remettre du pire : ${L.nomOption(o)}`)}</div>`; }).join("")],
  ami: (c) => ["Que conseillerais-tu à un ami ?", "Un ami que tu aimes bien te raconte exactement cette situation. Tu lui dis quoi ?",
    `<textarea id="f-ami" data-lie="ami.texte" aria-label="Ton conseil">${esc(c.ami.texte)}</textarea><fieldset><legend>Au fond, tu le pousserais vers :</legend>${c.options.map((o) => radio("ami.option", o.id, c.ami.option === o.id, L.nomOption(o))).join("")}</fieldset>`],
  resultat: (c) => ["Tes réponses, côte à côte", "Rien ici ne décide à ta place : ce sont tes mots.", boutonEcouter(c) + blocResultat(c, criteres(c)) +
    `<div class="pile"><h2>Revoir une réponse</h2><div class="actions">${[["options", "Mes options"], ["retour", "Le retour en arrière"], ...(criteres(c).length ? [[`accord-${c.options[0].id}`, "La comparaison à ma boussole"]] : []), ["pire", "Le pire réaliste"], ["ami", "Le conseil à un ami"]].map(([e, t]) => `<a class="bouton second" href="#c-${c.id}-${e}">${t}</a>`).join("")}</div></div>`],
  decision: (c) => ["Qu’est-ce que tu décides ?", "Tu as le droit de ne pas suivre ce qui ressort. L’important est de savoir pourquoi.",
    `<fieldset><legend>Ma décision</legend>${c.options.map((o) => radio("decision.option", o.id, c.decision.option === o.id, L.nomOption(o))).join("")}</fieldset>
    <label class="nom" for="f-pourquoi">Pourquoi ?</label><textarea id="f-pourquoi" data-lie="decision.pourquoi">${esc(c.decision.pourquoi)}</textarea>
    <label class="nom" for="f-pas">Mon premier pas, faisable cette semaine</label><input type="text" id="f-pas" data-lie="decision.pas" value="${esc(c.decision.pas)}">
    <h2>Quand sauras-tu si c’était un bon choix ?</h2><p class="aide">À partir de cette date, Boussole te posera la question à l’ouverture.</p>
    ${dates("decision.revoir", c.decision.revoir, [["Une semaine", L.ajouter(auj(), { jours: 7 })], ["Un mois", L.ajouter(auj(), { mois: 1 })], ["Trois mois", L.ajouter(auj(), { mois: 3 })], ["Six mois", L.ajouter(auj(), { mois: 6 })]])}`],
};

const jourRef = (c) => c.statut === "encours" ? auj() : c.decision.le || c.cree;
function blocResultat(c, crit) {
  const r = L.analyser(c, crit, jourRef(c));
  const bloc = (titre, l, cl) => l.length ? `<section class="bloc ${cl}"><h2>${titre}</h2><ul class="constats">${l.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : "";
  const mots = (l, g, t, cl = "") => { const x = l.filter((k) => k.genre === g); return x.length ? `<div class="${cl}"><dt>${t}</dt><dd>${esc(x.map((k) => k.texte).join(", "))}</dd></div>` : ""; };
  return `<div class="constate">${bloc("Ce qui ressort", r.ressort, "eau1")}${bloc("Ce qui se contredit", r.contradictions, "sable")}</div>` +
    `<div class="options">${c.options.map((o) => { const a = L.accordDe(c, crit, o), p = c.pire[o.id] || {};
      const lignes = [mots(a.plus, "compte", "Te rapproche de"), mots(a.plus, "refus", "Te protège de"), mots(a.moins, "compte", "T’éloigne de", "moins"), mots(a.moins, "refus", "Te ramène vers", "moins"), p.texte && `<div><dt>Au pire</dt><dd>${esc(p.texte)}</dd></div>`].filter(Boolean);
      return `<section><h3>${esc(L.nomOption(o))}</h3>${lignes.length ? `<dl>${lignes.join("")}</dl>` : `<p class="aide">Rien de noté pour l’instant.</p>`}</section>`; }).join("")}</div>` +
    (c.statut === "encours" ? bloc("Ce qu’il te manque pour trancher", r.manques, "eau1") : "");
}

function vueQuestion(c, etape) {
  if (etape !== "options") {
    const o = c.options.filter((x) => x.type !== "libre" || x.texte.trim());
    if (o.length !== c.options.length) { c.options = o; garder(); }
  }
  const liste = L.etapes(c, criteres(c));
  if (!liste.includes(etape)) { location.replace(`#c-${c.id}-options`); return null; }
  if (etape === "options" && !c.options.some((o) => o.type === "libre")) c.options.unshift({ id: neufId("o"), type: "libre", texte: "" }, { id: neufId("p"), type: "libre", texte: "" });
  if (etape === "decision" && !c.decision.revoir) c.decision.revoir = L.ajouter(auj(), { mois: 1 });
  c.etape = etape; garder();
  const i = liste.indexOf(etape), [genre, oid] = etape.split("-");
  const [titre, aide, corps] = ECRANS[genre](c, optionPar(c, oid));
  return `<form class="question" id="etape" novalidate>
    <div class="avance" role="img" aria-label="Étape ${i + 1} sur ${liste.length}">${liste.map((_, n) => `<i class="${n <= i ? "fait" : ""}"></i>`).join("")}</div>
    <div class="corps${genre === "resultat" ? " large" : ""}">${genre === "question" ? "" : `<p class="sujet">${esc(c.question)}</p>`}<h1 tabindex="-1">${esc(titre)}</h1><p class="aide">${aide}</p>${corps}
      <div class="actions"><a href="#accueil">Garder et y revenir plus tard</a><button type="button" class="lien" data-agir="supprimer" data-id="${c.id}">Supprimer ce choix</button></div></div>
    <div class="pied"><p class="erreur" id="erreur" role="alert"></p><div>${i ? `<a class="bouton second" href="#c-${c.id}-${liste[i - 1]}">Précédent</a>` : "<span></span>"}<button>${genre === "decision" ? "C’est décidé" : genre === "resultat" ? "Prendre ma décision" : "Continuer"}</button></div></div></form>`;
}

const NOTES = { oui: "Oui, un bon choix", mitige: "Mitigé", non: "Non" };
let repondre = "";
function vueFiche(c) {
  const d = c.decision, du = c.statut === "decide" && d.revoir <= auj(), ouvert = du || repondre === c.id;
  const ligne = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : "";
  return `<section class="bande eau1"><div class="pile"><p class="sujet">${esc(c.question)}</p><h1 tabindex="-1">${esc(L.nomOption(optionPar(c, d.option)))}</h1>${boutonEcouter(c)}</div></section>
  ${ouvert ? `<section class="bande sable"><form id="retour" class="pile"><h2>C’était un bon choix ?</h2><p>Juge la décision avec ce que tu savais à l’époque, pas seulement la chance ou la malchance qui a suivi.</p>
    <fieldset aria-label="Ta réponse">${Object.entries(NOTES).map(([v, t]) => `<label class="choisir"><input type="radio" name="note" value="${v}"${c.bilan?.note === v ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>
    <label class="nom" for="appris">Ce que j’en retiens</label><textarea id="appris">${esc(c.bilan?.appris)}</textarea><p class="erreur" id="erreur" role="alert"></p>
    <div class="actions"><button>Enregistrer</button>${c.statut === "decide" ? `<button type="button" class="second" data-agir="tropTot" data-id="${c.id}">Trop tôt, redemande dans un mois</button>` : ""}</div></form></section>` : ""}
  <section class="bande"><div class="deux fiche"><dl>${ligne("Pourquoi", d.pourquoi)}${ligne("Premier pas", d.pas)}${ligne("Conseil à un ami", c.ami.texte)}</dl>
    <dl>${ligne("Décidé le", lisible(d.le || c.cree))}${c.bilan ? ligne("C’était un bon choix ?", NOTES[c.bilan.note]) + ligne("Ce que j’en retiens", c.bilan.appris) : ligne("Je me reposerai la question le", lisible(d.revoir))}</dl></div></section>
  <section class="bande" style="padding-top:0"><div class="pile"><h2>Mes réponses de l’époque</h2>${blocResultat(c, criteres(c))}</div></section>
  <section class="bande" style="padding-top:0"><div class="actions">${ouvert ? "" : `<button type="button" class="second" data-agir="repondre" data-id="${c.id}">${c.bilan ? "Changer mon avis" : "Dire dès maintenant si c’était un bon choix"}</button>`}
    <button type="button" class="second" data-agir="rouvrir" data-id="${c.id}">Rouvrir ce choix</button><button type="button" class="lien" data-agir="supprimer" data-id="${c.id}">Supprimer</button></div></section>`;
}

function vueBilan() {
  const t = L.tendances(E.choix), n = t.compte.oui + t.compte.mitige + t.compte.non;
  const revus = E.choix.filter((c) => c.statut === "revu").sort((a, b) => a.bilan.le < b.bilan.le ? 1 : -1);
  const pl = (x, un, des) => x > 1 ? des : un;
  return `<section class="bande eau1"><div class="pile"><h1 tabindex="-1">${n ? "Ce qui te réussit" : "Ton bilan se construira ici"}</h1>
    ${n ? `<div class="parts" aria-hidden="true">${["oui", "mitige", "non"].filter((k) => t.compte[k]).map((k) => `<i class="${k}" style="flex:${t.compte[k]}"></i>`).join("")}</div>
    <div class="chiffres"><span><b>${t.compte.oui}</b>${pl(t.compte.oui, "bon choix", "bons choix")}</span><span><b>${t.compte.mitige}</b>${pl(t.compte.mitige, "mitigé", "mitigés")}</span><span><b>${t.compte.non}</b>${pl(t.compte.non, "mauvais choix", "mauvais choix")}</span></div>` : `<p>À la date que tu auras fixée pour chaque décision, Boussole te demandera si c’était un bon choix. Tes réponses s’ajouteront ici.</p><a class="bouton" href="#accueil">Voir mes choix</a>`}</div></section>
  ${n ? `<section class="bande"><div class="deux"><div class="pile"><h2>Ce qui revient</h2>${t.phrases.length ? `<ul class="constats">${t.phrases.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="aide">Des indices tirés de peu de choix, pas des règles.</p>` : `<p>${n < 3 ? `Il faut au moins trois choix jugés pour voir une tendance. Tu en as ${n}.` : "Aucune tendance nette pour l’instant."}</p>`}</div>
    <div class="pile"><h2>Ce que tu en as retenu</h2><ul class="liste">${revus.map((c) => ligneChoix(c, `${NOTES[c.bilan.note]}${c.bilan.appris ? `. ${c.bilan.appris}` : ""}`)).join("")}</ul></div></div></section>` : ""}`;
}

function vueReglages() {
  return `<section class="bande eau1"><div class="pile"><h1 tabindex="-1">Réglages</h1><p>Tes réponses restent sur cet appareil. Personne d’autre ne les reçoit, et rien ne peut les retrouver si tu effaces les données du navigateur : garde une sauvegarde.</p></div></section>
  <section class="bande"><div class="deux"><div class="pile"><h2>Sauvegarder</h2><p class="aide">Le contenu est lisible en clair : range-le dans un endroit à toi.</p><div class="actions">${dansCadre ? "" : `<button type="button" data-agir="telecharger">Télécharger le fichier</button>`}<button type="button" class="${dansCadre ? "" : "second"}" data-agir="copier">Copier le contenu</button></div></div>
  <div class="pile"><h2>Restaurer</h2><label class="nom" for="fichier">Depuis un fichier</label><input type="file" id="fichier" accept=".json,application/json"><label class="nom" for="colle">Ou colle le contenu copié</label><textarea id="colle" rows="3"></textarea><button type="button" class="second" data-agir="restaurer">Restaurer ce contenu</button></div></div></section>
  <section class="bande sable"><div class="pile"><h2>Ce que cette app ne fait pas</h2><p>Elle t’aide à réfléchir, elle ne remplace ni un proche ni un professionnel. Pour la santé, le droit ou une grosse somme, demande aussi un avis compétent.</p><p>Si tu vas mal ou si tu as des idées noires, le 3114 répond jour et nuit, gratuitement, en France. En urgence, appelle le 15 ou le 112.</p></div></section>
  <section class="bande"><div class="pile"><h2>Repartir de zéro</h2><button type="button" class="second" data-agir="effacer">Tout effacer</button></div></section>`;
}

/* ---------- Navigation ---------- */
let premier = true;
function rendre() {
  const h = location.hash.slice(1), q = h.match(/^c-([a-z0-9]+)-(.+)$/i), f = h.match(/^f-([a-z0-9]+)$/i);
  const c = trouver((q || f || [])[1]);
  let html;
  if (c && q && c.statut === "encours") html = vueQuestion(c, q[2]);
  else if (c && c.statut !== "encours") html = vueFiche(c);
  else html = ({ boussole: vueBoussole, bilan: vueBilan, reglages: vueReglages }[h] || vueAccueil)();
  if (html === null) return;
  taire();
  if (h !== "boussole") attente = "";
  ecran.innerHTML = html;
  insecables(ecran);
  const actif = ["boussole", "bilan", "reglages"].includes(h) ? h : "accueil";
  for (const a of document.querySelectorAll(".top nav a")) if (a.hash.slice(1) === actif) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  if (!premier) { scrollTo(0, 0); ecran.querySelector("h1")?.focus({ preventScroll: true }); }
  premier = false;
}
const courant = () => trouver((location.hash.match(/^#[cf]-([a-z0-9]+)/i) || [])[1]);
function poser(objet, chemin, v) {
  const p = chemin.split("."), fin = p.pop();
  let o = objet;
  for (const k of p) o = o[k] ??= {};
  o[fin] = v;
}
const erreur = (t, id) => { $("erreur").textContent = t; (id && $(id))?.focus(); };
function commencer(q) {
  const c = L.nouveauChoix(q, neufId("c"), auj());
  E.choix.push(c); E.brouillon = ""; garder();
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* facultatif */ }
  if (!L.criteresDe(E.boussole).length) { attente = c.id; aller("boussole"); } else aller(`c-${c.id}-question`);
}

/* ---------- Saisie ---------- */
ecran.addEventListener("input", (e) => {
  const t = e.target, d = t.dataset;
  if ($("erreur")) $("erreur").textContent = "";
  if (t.id === "brouillon") E.brouillon = t.value;
  else if (d.boussole) E.boussole[d.boussole].find((c) => c.id === d.id).texte = t.value;
  else if (d.option) optionPar(courant(), d.option).texte = t.value;
  else if (d.lie) {
    poser(courant(), d.lie, "nombre" in d ? Number(t.value) : t.value);
    if (t.type === "date") for (const b of ecran.querySelectorAll("[data-date]")) b.setAttribute("aria-pressed", b.dataset.jour === t.value);
  } else return;
  garder();
});
ecran.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = courant();
  if (e.target.id === "neuf") {
    const q = E.brouillon.trim();
    return q ? commencer(q) : erreur("Écris d’abord le choix que tu dois faire.", "brouillon");
  }
  if (e.target.id === "retour") {
    const note = new FormData(e.target).get("note");
    if (!note) return erreur("Choisis une réponse.");
    c.bilan = { note, appris: $("appris").value.trim(), le: auj() }; c.statut = "revu"; repondre = "";
    garder(); dire("C’est noté dans ton bilan."); return aller("bilan");
  }
  const l = L.etapes(c, criteres(c));
  if (c.etape === "question" && !c.question.trim()) return erreur("Écris la décision à prendre.", "f-question");
  if (c.etape === "options" && !c.options.some((o) => o.type === "libre" && o.texte.trim())) return erreur("Écris au moins une option à toi.", `o-${c.options[0].id}`);
  if (c.etape === "decision") {
    if (!c.decision.option) return erreur("Choisis l’option que tu décides.");
    if (!c.decision.revoir) return erreur("Choisis la date à laquelle regarder en arrière.", "date");
    c.criteres = criteres(c).map((k) => ({ ...k })); c.decision.le = auj(); c.statut = "decide";
    garder(); dire("Décision enregistrée."); return aller(`f-${c.id}`);
  }
  if (c.etape === "options") c.options = c.options.filter((o) => o.type !== "libre" || o.texte.trim());
  const suite = L.etapes(c, criteres(c));
  aller(`c-${c.id}-${suite[suite.indexOf(l[l.indexOf(c.etape)]) + 1]}`);
});
async function restaurer(texte) {
  let e = null;
  try { e = L.lire(JSON.parse(texte)); } catch { /* traité juste après */ }
  if (!e) return dire("Ce n’est pas une sauvegarde de Boussole. Rien n’a changé.");
  const n = e.choix.length;
  if (!await demander("Restaurer cette sauvegarde ?", `Elle contient ${n} choix et remplacera tout ce qui est sur cet appareil (${E.choix.length} choix).`, "Restaurer")) return;
  E = e; garder(); alerter(""); dire("Sauvegarde restaurée."); aller("accueil");
}
ecran.addEventListener("change", async (e) => {
  if (e.target.id !== "fichier" || !e.target.files[0]) return;
  const f = e.target.files[0]; e.target.value = "";
  restaurer(await f.text());
});
const AGIR = {
  ecouter: (_, id) => ecouter(trouver(id)),
  reprendre: () => aller(`c-${attente}-question`),
  vite: () => aller(`c-${courant().id}-decision`),
  plusOption: (c = courant()) => { const o = { id: neufId("o"), type: "libre", texte: "" }; c.options.splice(c.options.filter((x) => x.type === "libre").length, 0, o); garder(); rendre(); $(`o-${o.id}`).focus(); },
  oterOption: (_, id) => { const c = courant(); c.options = c.options.filter((o) => o.id !== id); delete c.accord[id]; delete c.pire[id]; if (c.ami.option === id) c.ami.option = ""; if (c.decision.option === id) c.decision.option = ""; garder(); rendre(); },
  repondre: (_, id) => { repondre = id; rendre(); },
  tropTot: (_, id) => { trouver(id).decision.revoir = L.ajouter(auj(), { mois: 1 }); garder(); dire("Je te redemande dans un mois."); aller("accueil"); },
  rouvrir: async (_, id) => {
    const c = trouver(id);
    if (!await demander("Rouvrir ce choix ?", c.bilan ? "Tes réponses sont gardées, mais ton avis dans le bilan sera effacé." : "Tes réponses sont gardées et tu pourras décider autrement.", "Rouvrir")) return;
    c.statut = "encours"; c.criteres = null; c.bilan = null; c.decision.revoir = ""; garder(); aller(`c-${c.id}-resultat`);
  },
  supprimer: async (_, id) => {
    if (!await demander("Supprimer ce choix ?", "Il disparaîtra avec toutes ses réponses.", "Supprimer")) return;
    E.choix = E.choix.filter((c) => c.id !== id); garder(); dire("Choix supprimé."); aller("accueil");
  },
  telecharger: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(E, null, 1)], { type: "application/json" })); a.download = `boussole-${auj()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  copier: async () => { const t = JSON.stringify(E); try { await navigator.clipboard.writeText(t); dire("Copié. Colle-le dans une note à toi."); } catch { $("colle").value = t; $("colle").select(); dire("Copie bloquée : le contenu est sélectionné plus bas, copie-le à la main."); } },
  restaurer: () => restaurer($("colle").value),
  effacer: async () => {
    if (!await demander("Tout effacer ?", "Ta boussole et tous tes choix disparaîtront de cet appareil, sans retour possible.", "Tout effacer")) return;
    E = vide(); garder(); dire("Tout est effacé."); aller("accueil");
  },
};
ecran.addEventListener("click", (e) => {
  const b = e.target.closest("button[type=button]"); if (!b) return;
  const d = b.dataset;
  if (d.agir) return void AGIR[d.agir](undefined, d.id);
  if (d.date) { poser(courant(), d.date, d.jour); $("date").value = d.jour; for (const x of ecran.querySelectorAll("[data-date]")) x.setAttribute("aria-pressed", x === b); return garder(); }
  if (d.plus) { const c = { id: neufId("k"), texte: "" }; E.boussole[d.plus].push(c); garder(); rendre(); $(`b-${c.id}`).focus(); }
  if (d.oter) { E.boussole[d.oter] = E.boussole[d.oter].filter((c) => c.id !== d.id); garder(); rendre(); }
});

addEventListener("hashchange", rendre);
addEventListener("pagehide", taire);
synthese?.getVoices(); // les voix se chargent en arrière-plan : on les demande dès l'ouverture
addEventListener("storage", (e) => { if (e.key !== CLE) return; try { E = L.lire(JSON.parse(e.newValue)) || E; } catch { return; } rendre(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && /^(#accueil)?$/.test(location.hash) && document.activeElement?.id !== "brouillon") rendre(); });
charger();
rendre();
if (!dansCadre && "serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
}
