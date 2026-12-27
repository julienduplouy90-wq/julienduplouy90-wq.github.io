const test = require("node:test"), assert = require("node:assert/strict");
const D = require("./data.js"), M = require("./moteur.js");
const r = (o) => M.classer({ ...D.DEFAUT, ...o });
const premier = (o) => r(o).retenues[0]?.type.id;

test("projets types : la serre attendue arrive en tête", () => {
  assert.equal(premier({ surface: 30, budget: 2000, usage: ["ete"] }), "tm");
  assert.equal(premier({ usage: ["agrumes"], surface: 8, mur: true, budget: 5000, hiver: "rude" }), "adossee");
  assert.equal(premier({ usage: ["detente"], surface: 12, budget: 7000, duree: "long", montage: "bricole" }), "verre");
  assert.equal(premier({ expo: "deux", surface: 12, budget: 2500, hiver: "rude" }), "pcr");
  assert.equal(premier({ usage: ["semis"], surface: 2, budget: 300 }), "mini");
  assert.equal(premier({ surface: 10, budget: 300, montage: "bricole" }), "palettes");
  assert.equal(premier({ surface: 10, budget: 300, montage: "simple", duree: "court" }), "tl");
});
test("chaque serre écartée a un motif, et aucune serre ne disparaît", () => {
  for (const surface of D.PAS_SURFACE) for (const budget of D.PAS_BUDGET) for (const expo of ["abrite", "vent", "neige", "deux"]) {
    const x = r({ surface, budget, expo, montage: "simple" });
    assert.equal(x.retenues.length + x.ecartees.length, D.TYPES.length);
    for (const e of x.ecartees) assert.ok(e.motifs.length);
    for (const e of x.retenues) assert.ok(e.achat[0] <= budget);
    if (!x.retenues.length) { assert.ok(x.piste, `piste ${surface} ${budget} ${expo}`); assert.ok(M.classer({ ...D.DEFAUT, surface, budget, expo, montage: "simple", ...x.piste.reponses }).retenues.length); }
  }
});
test("pas de mur : pas de serre adossée ; tunnel léger écarté au vent et à la neige", () => {
  const ids = (o) => r(o).retenues.map((x) => x.type.id);
  assert.ok(!ids({ mur: false, budget: 10000 }).includes("adossee"));
  assert.ok(ids({ mur: true, budget: 10000 }).includes("adossee"));
  assert.ok(!ids({ expo: "vent" }).includes("tl"));
  assert.ok(!ids({ expo: "neige" }).includes("tl"));
});
test("aucun usage coché : un classement quand même", () => assert.ok(premier({ usage: [] })));
test("réponses enregistrées abîmées : ramenées à des valeurs valables", () => {
  assert.deepEqual(M.nettoyer(null), D.DEFAUT);
  assert.deepEqual(M.nettoyer({ surface: 7, budget: "x", expo: "lune", usage: "ete", mur: "oui" }), D.DEFAUT);
  assert.equal(M.nettoyer({ surface: 24 }).surface, 24);
});
test("coût sur dix ans : les postes s'additionnent", () => {
  for (const t of D.TYPES) { const c = M.cout(t, 10); assert.equal(c.total, c.postes.reduce((s, p) => s + p.milieu, 0)); assert.ok(c.achat[0] <= c.achat[1]); }
  assert.ok(M.cout(D.TYPES.find((t) => t.id === "tm"), 20).postes.at(-1).milieu > 0);
});
test("démarches : seuils de la fiche officielle", () => {
  const d = (h, s, p) => M.demarche(h, s, p).code;
  assert.equal(d(1.8, 50, false), "rien");
  assert.equal(d(1.9, 10, false), "dp");
  assert.equal(d(4, 2000, false), "dp");
  assert.equal(d(4.1, 10, false), "pc");
  assert.equal(d(1.5, 3, true), "dp");
  assert.equal(d(4, 10, true), "pc");
  assert.equal(M.demarche(1.8, 50, false).taxe, "non");
  assert.equal(M.demarche(2.2, 5, false).taxe, "exo");
  assert.equal(M.demarche(2.2, 10, false).taxe, "oui");
});
test("chaque source citée existe", () => { for (const t of D.TYPES) for (const s of t.src) assert.ok(D.SOURCES[s], s); });
