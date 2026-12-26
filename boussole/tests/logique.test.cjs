// node --test boussole/tests/logique.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logique.js");

const J = "2026-12-26";
const CRIT = [
  { id: "a", texte: "Du temps dehors", genre: "compte" },
  { id: "b", texte: "Mes proches", genre: "compte" },
  { id: "r", texte: "Les nuits blanches", genre: "refus" },
];
function choix(plus = {}) {
  const c = L.nouveauChoix("Changer de travail ?", "c1", J);
  c.options.unshift({ id: "x", type: "libre", texte: "Accepter le poste" });
  return Object.assign(c, plus);
}
const tout = (l) => l.join(" | ");

test("dates : fin de mois et année", () => {
  assert.equal(L.ajouter("2027-01-31", { mois: 1 }), "2027-02-28");
  assert.equal(L.ajouter(J, { jours: 7 }), "2027-01-02");
  assert.equal(L.jourDe(new Date(2026, 11, 26, 0, 5)), J);
});

test("un choix contient toujours « ne rien changer » et un essai", () => {
  assert.deepEqual(L.nouveauChoix("Q", "i", J).options.map((o) => o.type), ["rien", "essai"]);
});

test("étapes : un écran par option, aucun sans boussole", () => {
  assert.deepEqual(L.etapes(choix(), CRIT), ["question", "options", "retour", "accord-x", "accord-rien", "accord-essai", "pire", "ami", "resultat", "decision"]);
  assert.deepEqual(L.etapes(choix(), []), ["question", "options", "retour", "pire", "ami", "resultat", "decision"]);
});

test("ce qui ressort : l'option au moins aussi bonne partout", () => {
  const c = choix({ accord: { x: { a: 1, b: 0, r: 0 }, rien: { a: -1, b: 0, r: -1 }, essai: { a: 0, b: 0, r: 0 } } });
  const r = L.analyser(c, CRIT, J);
  assert.match(tout(r.ressort), /Accepter le poste.*chaque point de ta boussole/);
  assert.match(tout(r.ressort), /Ne rien changer.*Les nuits blanches/);
  assert.match(tout(r.contradictions), /ne pas choisir/i);
});

test("options incomplètes : pas de conclusion tirée de la boussole", () => {
  const r = L.analyser(choix({ accord: { x: { a: 1 } } }), CRIT, J);
  assert.doesNotMatch(tout(r.ressort), /chaque point de ta boussole/);
  assert.match(tout(r.manques), /boussole/);
});

test("boussole qui ne départage pas", () => {
  const z = { a: 0, b: 0, r: 0 };
  assert.match(tout(L.analyser(choix({ accord: { x: z, rien: z, essai: z } }), CRIT, J).ressort), /ne départage pas/);
});

test("contradiction : conseil à un ami contre boussole", () => {
  const c = choix({ ami: { option: "rien", texte: "Reste" }, accord: { x: { a: 1, b: 1, r: 0 }, rien: { a: 0, b: 0, r: 0 }, essai: { a: 0, b: 0, r: 0 } } });
  assert.match(tout(L.analyser(c, CRIT, J).contradictions), /ami/);
});

test("ce qu'on ne veut plus : on y est ramené ou on en est protégé, jamais « éloigné »", () => {
  const c = choix({ ami: { option: "rien", texte: "" }, accord: { rien: { a: -1, r: -1 } } });
  const t = tout(L.analyser(c, CRIT, J).contradictions);
  assert.match(t, /t’éloigne de « Du temps dehors » et te ramène vers « Les nuits blanches »/);
  assert.doesNotMatch(t, /éloigne de[^.]*et « Les nuits/);
});

test("contradiction : retour facile mais pire insurmontable", () => {
  const c = choix({ retour: "facile", pire: { x: { texte: "Ruine", remise: "non" } } });
  assert.match(tout(L.analyser(c, CRIT, J).contradictions), /revenir en arrière/);
});

test("contradiction : choix sans retour à prendre aujourd'hui", () => {
  assert.match(tout(L.analyser(choix({ retour: "impossible", echeance: J }), CRIT, J).contradictions), /aujourd’hui/);
});

test("résumé à écouter : le choix, les options, ce qui ressort, le conseil, dans cet ordre", () => {
  const c = choix({ echeance: "2027-01-02", ami: { option: "essai", texte: "Va voir une journée" }, pire: { x: { texte: "Je repars de zéro.", remise: "difficile" } },
    accord: { x: { a: 1, b: 0, r: -1 }, rien: { a: 0, b: 0, r: 0 }, essai: { a: 1, b: 1, r: 1 } } });
  const t = L.resume(c, CRIT, J).join(" ");
  const ordre = [/Changer de travail \?/, /2 janvier 2027/, /Accepter le poste.*ne rien changer.*petit essai/i, /te rapproche de : Du temps dehors/, /Au pire : Je repars de zéro\. Tu t’en remettrais difficilement\./, /chaque point de ta boussole/, /À un ami, tu dirais : Va voir une journée\./, /À toi de décider\./].map((r) => t.search(r));
  assert.ok(ordre.every((n, i) => n >= 0 && (!i || n > ordre[i - 1])), `${ordre} ${t}`);
  assert.doesNotMatch(t, /[«»]|\.\.|undefined/);
});

test("résumé d'un choix décidé : la décision, le pourquoi, le premier pas, sans ce qui manquait", () => {
  const c = choix({ statut: "decide", decision: { option: "x", pourquoi: "J’en ai envie !", pas: "Appeler", revoir: "2027-01-26", le: J } });
  const t = L.resume(c, CRIT, J).join(" ");
  assert.match(t, /Tu as décidé : Accepter le poste\. Pourquoi : J’en ai envie ! Ton premier pas : Appeler\./);
  assert.match(t, /26 janvier 2027/);
  assert.doesNotMatch(t, /À toi de décider|Il te manque|Tu n’as pas/);
});

test("jamais de note chiffrée", () => {
  const c = choix({ retour: "facile", accord: { x: { a: 1, b: 1, r: 1 }, rien: { a: 0, b: 0, r: 0 }, essai: { a: 0, b: 0, r: 0 } } });
  const r = L.analyser(c, CRIT, J);
  assert.doesNotMatch(tout([...r.ressort, ...r.contradictions, ...r.manques]), /\d+\s*(%|\/|sur)/);
});

test("retour : seulement les choix décidés et arrivés à date", () => {
  const d = (id, statut, date) => choix({ id, statut, decision: { option: "x", revoir: date } });
  const l = [d("1", "decide", J), d("2", "decide", "2027-01-01"), d("3", "revu", J), choix()];
  assert.deepEqual(L.aRevoir(l, J).map((c) => c.id), ["1"]);
});

test("tendances : rien avant 3 retours, puis ce qui revient dans les bons choix", () => {
  const revu = (id, note) => choix({ id, statut: "revu", criteres: CRIT, accord: { x: { a: 1, b: 0, r: 0 } }, ami: { option: "x", texte: "" }, decision: { option: "x", revoir: J }, bilan: { note, appris: "", le: J } });
  assert.equal(L.tendances([revu("1", "oui"), revu("2", "oui")]).phrases.length, 0);
  const t = L.tendances([revu("1", "oui"), revu("2", "oui"), revu("3", "non")]);
  assert.deepEqual(t.compte, { oui: 2, mitige: 0, non: 1 });
  assert.match(tout(t.phrases), /Du temps dehors/);
  assert.match(tout(t.phrases), /ami/);
});

test("sauvegarde : aller-retour, et refus de ce qui n'en est pas une", () => {
  const e = { v: 1, boussole: { compte: [{ id: "a", texte: "X" }], refus: [] }, choix: [choix()], brouillon: "" };
  assert.deepEqual(L.lire(JSON.parse(JSON.stringify(e))), e);
  for (const m of [null, 3, [], {}, { v: 1, choix: "non" }, { v: 1, boussole: {}, choix: [{ id: 1 }] }, { v: 99, boussole: { compte: [], refus: [] }, choix: [] }]) assert.equal(L.lire(m), null);
});
test("sauvegarde : identifiants piégés refusés, champs manquants réparés", () => {
  assert.equal(L.lire({ v: 1, boussole: { compte: [], refus: [] }, choix: [{ ...choix(), id: '"><img>' }] }), null);
  const e = L.lire({ v: 1, boussole: { compte: [], refus: [] }, choix: [{ id: "c", question: "Q", options: [] }] });
  assert.deepEqual(e.choix[0].options.map((o) => o.type), ["rien", "essai"]);
  assert.deepEqual(e.choix[0].accord, {});
});
