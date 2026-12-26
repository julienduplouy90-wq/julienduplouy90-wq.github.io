// Parcours complet dans un vrai navigateur : node boussole/tests/parcours.cjs [dossier de captures]
const { chromium } = require("playwright");
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const RACINE = path.join(__dirname, ".."), CAP = process.argv[2];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const serveur = http.createServer((q, r) => {
  const f = path.join(RACINE, new URL(q.url, "http://x").pathname.replace(/\/$/, "/index.html"));
  if (!f.startsWith(RACINE) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f));
});

(async () => {
  await new Promise((ok) => serveur.listen(0, ok));
  const URL0 = `http://localhost:${serveur.address().port}/`;
  const nav = await chromium.launch(), erreurs = [];
  const ouvrir = async (o) => {
    const x = await nav.newContext({ locale: "fr-FR", ...o }), p = await x.newPage(); p.setDefaultTimeout(5000);
    p.on("console", (m) => m.type() === "error" && erreurs.push(m.text())); p.on("pageerror", (e) => erreurs.push(String(e)));
    return p;
  };
  const cap = async (p, n) => {
    const l = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(l <= 0, `${n} déborde de ${l}px`);
    const coupes = await p.evaluate(() => [...document.querySelectorAll("main h1, main h2, main p, main button, main textarea, main input, main a")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.outerHTML.slice(0, 80)));
    assert.deepEqual(coupes, [], `${n} : éléments coupés`);
    if (CAP) await p.screenshot({ path: path.join(CAP, `${n}.png`), fullPage: true });
  };
  // Le navigateur de test n'a pas de voix : on en simule, dont une qui passe par Internet
  const fausseVoix = (voix) => { window.dit = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => voix, speak: (u) => window.dit.push(u), cancel: () => { window.coupe = (window.coupe || 0) + 1; } } }); };
  const LIGNE = { name: "Google français", lang: "fr-FR", localService: false }, LOCALE = { name: "Thomas", lang: "fr_FR", localService: true };
  const p = await ouvrir({ viewport: { width: 390, height: 844 } });
  await p.addInitScript(fausseVoix, [LIGNE, { name: "Samantha", lang: "en-US", localService: true, default: true }, LOCALE]);
  await p.goto(URL0); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1700); await cap(p, "01-accueil-vide");
  const suite = () => p.locator(".pied button").click();
  const h1 = (t) => p.locator("h1", { hasText: t }).waitFor();

  // Choix vide refusé, puis passage par la boussole
  await p.getByRole("button", { name: "Y voir clair" }).click();
  assert.match(await p.locator("#erreur").textContent(), /Écris/);
  const Q = 'Accepter <b>le poste</b> "à Pau" ?';
  await p.fill("#brouillon", Q); await p.getByRole("button", { name: "Y voir clair" }).click();
  await h1("Ma boussole");
  const b = p.locator("[data-boussole=compte]"); await b.nth(0).fill("Du temps dehors"); await b.nth(1).fill("Mes proches"); await b.nth(2).fill("Créer des choses");
  await p.locator("[data-boussole=refus]").first().fill("Les nuits blanches"); await cap(p, "02-boussole");
  await p.getByRole("button", { name: "Reprendre mon choix" }).click(); await h1("décider");
  assert.equal(await p.locator("#f-question").inputValue(), Q);
  await p.getByRole("button", { name: "Dans une semaine" }).click(); await cap(p, "03-question"); await suite();

  await h1("options"); await suite(); assert.match(await p.locator("#erreur").textContent(), /au moins une/);
  assert.equal((await p.locator(".sujet").textContent()).replace(/\u00a0/g, " "), Q, "le texte saisi s'affiche tel quel");
  await p.locator("[data-option]").first().fill("Accepter le poste"); await p.fill("#o-essai", "Une journée sur place"); await cap(p, "04-options"); await suite();
  await h1("revenir en arrière"); assert.equal(await p.locator(".vite").isVisible(), false);
  await p.getByText("Oui, facilement").click(); assert.equal(await p.locator(".vite").isVisible(), true); await cap(p, "05-retour"); await suite();

  const accord = async (l) => { for (const [i, t] of l.entries()) await p.locator(".trois").nth(i).getByRole("radio", { name: t, exact: true }).check(); };
  await h1("Accepter le poste"); await accord(["Éloigne", "Rapproche", "Rapproche", "M’y ramène"]); await cap(p, "06-accord");
  // App fermée au milieu : on reprend au même endroit
  await p.goto("about:blank"); await p.goto(URL0); await p.locator(".liste a").click(); await h1("Accepter le poste");
  assert.equal(await p.locator(".trois input:checked").count(), 4); await suite();
  await h1("Ne rien changer"); await accord(["Ne change rien", "Ne change rien", "Éloigne", "Ne change rien"]); await suite();
  await h1("Une journée sur place"); await accord(["Ne change rien", "Rapproche", "Rapproche", "M’en protège"]); await suite();
  await h1("tournait mal"); await p.locator("textarea").first().fill("Je tiens trois mois et je repars de zéro"); await p.locator(".trois").first().getByRole("radio", { name: "Non" }).check(); await cap(p, "07-pire"); await suite();
  await h1("ami"); await p.fill("#f-ami", "Va voir une journée, tu sauras vite."); await p.locator(".choisir").filter({ hasText: "Accepter le poste" }).click(); await cap(p, "08-ami"); await suite();
  await h1("côte à côte"); const res = await p.locator("main").textContent();
  assert.match(res, /chaque point de ta boussole/); assert.match(res, /Tu conseillerais/); await cap(p, "09-resultat");
  const ecouter = p.locator("#ecouter"); await ecouter.click();
  let dit = await p.evaluate(() => window.dit.map((u) => [u.text, u.voice.name, u.lang]));
  assert.ok(dit.length > 8 && dit.every(([, v, l]) => v === "Thomas" && l === "fr-FR"), "voix de l'appareil seulement");
  assert.match(dit.map((x) => x[0]).join(" "), /Accepter <b>le poste<\/b> "à Pau" \?.*Je tiens trois mois.*À un ami, tu dirais.*À toi de décider\.$/);
  if (CAP) fs.writeFileSync(path.join(CAP, "resume.txt"), dit.map((x) => x[0]).join("\n"));
  assert.match(await ecouter.textContent(), /Arrêter/); await ecouter.click(); assert.match(await ecouter.textContent(), /Écouter/);
  await ecouter.click(); await p.evaluate(() => window.dit.at(-1).onend()); assert.match(await ecouter.textContent(), /Écouter/, "le bouton revient à la fin");
  await ecouter.click(); const coupe = await p.evaluate(() => window.coupe);
  await p.goBack(); await h1("ami"); assert.ok(await p.evaluate(() => window.coupe) > coupe, "changer d'écran coupe la voix"); await p.goForward(); await h1("côte à côte"); await suite();
  await h1("décides"); await suite(); assert.match(await p.locator("#erreur").textContent(), /Choisis/);
  await p.locator(".choisir").filter({ hasText: "petit essai" }).click(); await p.fill("#f-pourquoi", "J’apprends sans m’engager."); await p.fill("#f-pas", "Appeler pour demander une journée");
  await cap(p, "10-decision"); await suite(); await h1("Une journée sur place"); await cap(p, "11-fiche");
  await p.evaluate(() => { window.dit = []; }); await p.locator("#ecouter").click(); dit = await p.evaluate(() => window.dit.map((u) => u.text).join(" ")); assert.match(dit, /Tu as décidé : Un petit essai : Une journée sur place\. Pourquoi/);

  // La boussole change après coup : l'ancien choix ne bouge pas
  await p.goto(URL0 + "#boussole"); await p.locator("[data-boussole=compte]").first().fill("Tout autre chose");
  await p.goto(URL0 + "#accueil"); await p.locator(".liste a").click(); await h1("Une journée"); assert.match(await p.locator("main").textContent(), /Du temps dehors/);

  // Le jour du retour
  await p.evaluate(() => { const e = JSON.parse(localStorage["boussole-v1"]); e.choix[0].decision.revoir = "2020-01-01"; localStorage["boussole-v1"] = JSON.stringify(e); });
  await p.goto(URL0 + "#accueil"); await p.reload(); await h1("C’était un bon choix ?"); await p.waitForTimeout(1700); await cap(p, "12-accueil-retour");
  await p.getByRole("link", { name: "Répondre" }).click(); await p.getByText("Oui, un bon choix").click(); await p.fill("#appris", "Essayer d’abord."); await cap(p, "13-retour"); await p.getByRole("button", { name: "Enregistrer" }).click();
  await h1("Ce qui te réussit"); await cap(p, "14-bilan");

  // Sauvegarde : une fausse est refusée, une vraie est restaurée
  await p.goto(URL0 + "#reglages"); const avant = await p.evaluate(() => localStorage["boussole-v1"]);
  await p.fill("#colle", '{"v":1}'); await p.getByRole("button", { name: "Restaurer ce contenu" }).click();
  assert.match(await p.locator("#info").textContent(), /pas une sauvegarde/); assert.equal(await p.evaluate(() => localStorage["boussole-v1"]), avant);
  const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Télécharger" }).click()]); const sauve = fs.readFileSync(await dl.path());
  await p.getByRole("button", { name: "Tout effacer" }).click(); await p.locator("#dlgOui").click(); await h1("Quel choix");
  await p.goto(URL0 + "#reglages"); await cap(p, "15-reglages"); await p.setInputFiles("#fichier", { name: "b.json", mimeType: "application/json", buffer: sauve });
  await p.locator("#dlgOui").click(); await h1("Quel choix"); assert.deepEqual(JSON.parse(await p.evaluate(() => localStorage["boussole-v1"])), JSON.parse(avant));

  // Sans connexion
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.context().setOffline(true); await p.reload(); await h1("Quel choix"); await p.context().setOffline(false);

  // Stockage refusé
  const r = await ouvrir({}); await r.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("refus"); } }));
  await r.goto(URL0); assert.match(await r.locator("#alerte").textContent(), /refuse d’enregistrer/);

  // Ordinateur, nuit, petit écran, avec les mêmes données
  await Promise.all([["ordi", { viewport: { width: 1280, height: 800 } }], ["nuit", { viewport: { width: 1280, height: 800 }, colorScheme: "dark" }], ["petit", { viewport: { width: 340, height: 640 } }]].map(async ([n, o]) => {
    const q = await ouvrir(o); await q.goto(URL0); await q.waitForTimeout(1700); await cap(q, `${n}-vide`);
    await q.evaluate((t) => { const e = JSON.parse(t), c = structuredClone(e.choix[0]); c.id = "deux"; c.statut = "encours"; c.criteres = null; c.bilan = null; c.question = "Garder le potager de mes voisins cet été ?"; c.etape = "resultat"; e.choix.push(c); e.choix.push({ ...structuredClone(c), id: "trois", statut: "decide", decision: { ...e.choix[0].decision, revoir: "2099-01-01" } }); localStorage["boussole-v1"] = JSON.stringify(e); }, String(sauve));
    await q.goto(URL0 + "#accueil"); await q.reload(); await q.waitForTimeout(1700); await cap(q, `${n}-accueil`);
    if (n === "ordi") { const m = await q.context().newPage(); await m.addInitScript(fausseVoix, [LIGNE]); await m.goto(`${URL0}#c-deux-resultat`); await m.locator("#ecouter").click();
      assert.match(await m.locator("#info").textContent(), /passent par Internet/); assert.equal(await m.evaluate(() => window.dit.length), 0); await m.close(); }
    for (const v of ["boussole", "c-deux-resultat", "c-deux-accord-rien", "bilan", "f-trois"]) { await q.goto(`${URL0}#${v}`); await cap(q, `${n}-${v}`); }
  }));
  assert.deepEqual(erreurs, []);
  console.log("Parcours complet : tout est bon, aucune erreur console.");
  await nav.close(); serveur.close();
})().catch((e) => { console.error(e); process.exit(1); });
