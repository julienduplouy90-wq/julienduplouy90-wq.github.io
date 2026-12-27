// Calculs, sans rien toucher à la page. Vérifiés par moteur.test.js.
const Moteur = ((D) => {
  const mil = ([a, b]) => Math.round((a + b) / 2);
  const euros = (n) => Math.round(n).toLocaleString("fr-FR").replace(/\s/g, "\u00a0") + "\u00a0€";
  const m2 = (n) => String(n).replace(".", ",") + "\u00a0m²";
  const arrondi = (n) => (n < 200 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10);

  // Réponses relues du navigateur : tout ce qui n'est pas valable reprend la valeur de départ.
  function nettoyer(r) {
    const x = { ...D.DEFAUT, usage: [...D.DEFAUT.usage] };
    if (!r || typeof r !== "object") return x;
    for (const q of D.QUESTIONS) {
      const v = r[q.id];
      if (q.pas) { if (q.pas.includes(v)) x[q.id] = v; }
      else if (q.multi) { if (Array.isArray(v)) x[q.id] = q.choix.map((c) => c.v).filter((c) => v.includes(c)); }
      else if (q.choix.some((c) => c.v === v)) x[q.id] = v;
    }
    if (typeof r.mur === "boolean") x.mur = r.mur;
    return x;
  }

  // Coût d'achat [bas, haut] et postes sur dix ans.
  function cout(t, s) {
    const serre = t.pm2.map((p) => arrondi(p * s));
    const film = s * 2.2; // surface de bâche : environ 2,2 fois le sol
    const suite = t.racheter ? ["Rachat de la mini-serre", serre.map((p) => p * t.racheter)]
      : t.housse ? ["Housses de rechange (deux)", serre.map((p) => arrondi(p * 0.4 * t.housse))]
      : t.bache ? ["Bâche à changer (une fois)", [arrondi(film * 1.9 * t.bache), arrondi(film * 3 * t.bache)]]
      : ["Bâche à changer", [0, 0]];
    const postes = [["La serre", serre], ["Ancrage et sol", t.base], ["Ouverture automatique", t.aer], suite]
      .map(([nom, f]) => ({ nom, fourchette: f, milieu: mil(f) }));
    return { postes, achat: [0, 1].map((i) => serre[i] + t.base[i] + t.aer[i]), total: postes.reduce((a, p) => a + p.milieu, 0) };
  }

  function motifs(t, r, achat) {
    const m = [];
    if (r.surface < t.surf[0]) m.push(`Se justifie à partir de ${m2(t.surf[0])}.`);
    if (r.surface > t.surf[1]) m.push(`Rare au-delà de ${m2(t.surf[1])}.`);
    if (t.id === "adossee" && !r.mur) m.push("Il faut un mur libre au soleil.");
    if (["vent", "deux"].includes(r.expo) && t.note.vent <= 1) m.push(t.phrases.vent);
    if (["neige", "deux"].includes(r.expo) && t.note.neige <= 1) m.push(t.phrases.neige);
    if (r.montage === "simple" && t.note.mont <= 1) m.push(t.phrases.mont);
    if (achat[0] > r.budget) m.push(`Comptez au moins ${euros(achat[0])} pour ${m2(r.surface)}.`);
    return m;
  }

  function poids(r) {
    const p = { chal: 0.5, lum: 0.5, vent: 0, neige: 0, mont: 0, duree: 0.5, esth: 0, prix: 2 };
    for (const q of D.QUESTIONS) if (q.choix) {
      const pris = q.choix.filter((c) => (q.multi ? r[q.id].includes(c.v) : r[q.id] === c.v));
      for (const c of pris) for (const [k, v] of Object.entries(c.poids)) p[k] += v / pris.length;
    }
    return p;
  }

  // 5 si le prix moyen prend moins de la moitié du budget, 1 s'il le dépasse de 20 %.
  const notePrix = (achat, budget) => Math.max(1, Math.min(5, 5 - ((mil(achat) / budget - 0.5) / 0.7) * 4));

  function juger(t, r) {
    const { achat } = cout(t, r.surface), p = poids(r), note = { ...t.note, prix: notePrix(achat, r.budget) };
    const total = Object.values(p).reduce((a, b) => a + b, 0);
    const score = Object.entries(p).reduce((a, [k, v]) => a + v * note[k], 0) / total;
    const cles = Object.keys(D.CRITERES).filter((k) => t.phrases[k]).sort((a, b) => p[b] - p[a]);
    const plus = cles.filter((k) => note[k] >= 4 && p[k] > 0).map((k) => t.phrases[k]);
    const moins = cles.filter((k) => note[k] <= 2).map((k) => t.phrases[k]);
    if (mil(achat) <= r.budget * 0.6) plus.splice(1, 0, `Laisse de la marge : ${euros(achat[0])} à ${euros(achat[1])} installée.`);
    if (achat[1] > r.budget) moins.unshift(`Budget serré : jusqu'à ${euros(achat[1])} selon le modèle.`);
    return { type: t, achat, score, plus: plus.slice(0, 3), moins: moins.slice(0, 2), motifs: motifs(t, r, achat) };
  }

  // Aucune serre ne convient : le plus petit changement de réponses qui en débloque une.
  function chercherPiste(r) {
    const pistes = [];
    for (const t of D.TYPES) {
      const n = {};
      const s = D.PAS_SURFACE.filter((x) => x >= t.surf[0] && x <= t.surf[1]).sort((a, b) => Math.abs(a - r.surface) - Math.abs(b - r.surface))[0];
      if (s !== r.surface) n.surface = s;
      if (r.montage === "simple" && t.note.mont <= 1) n.montage = "bricole";
      const prix = cout(t, s).achat[0];
      if (prix > r.budget) n.budget = D.PAS_BUDGET.find((b) => b >= prix);
      if (motifs(t, { ...r, ...n }, cout(t, s).achat).length) continue;
      const effort = Math.abs(Math.log(s / r.surface)) + Math.log((n.budget || r.budget) / r.budget) + (n.montage ? 1 : 0);
      pistes.push({ type: t, reponses: n, effort });
    }
    return pistes.sort((a, b) => a.effort - b.effort)[0];
  }

  function classer(r) {
    const tous = D.TYPES.map((t) => juger(t, r)).sort((a, b) => b.score - a.score);
    const retenues = tous.filter((x) => !x.motifs.length), ecartees = tous.filter((x) => x.motifs.length);
    return { retenues, ecartees, piste: retenues.length ? null : chercherPiste(r) };
  }

  // Fiche officielle « Faut-il une autorisation d'urbanisme pour installer une serre ? »
  function demarche(h, s, protege) {
    const code = protege ? (h < 4 && s <= 2000 ? "dp" : "pc") : h <= 1.8 ? "rien" : h <= 4 && s <= 2000 ? "dp" : "pc";
    return { code, taxe: h <= 1.8 ? "non" : s <= 5 ? "exo" : "oui" };
  }

  return { nettoyer, cout, classer, demarche, euros, m2, mil };
})(typeof module !== "undefined" ? require("./data.js") : { TYPES, QUESTIONS, CRITERES, DEFAUT, PAS_SURFACE, PAS_BUDGET });
if (typeof module !== "undefined") module.exports = Moteur;
