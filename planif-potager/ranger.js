"use strict";
/* Range des légumes dans des planches : sert au plan de l'année suivante et à « Fais-moi mon potager ».
   Un lot = { id, n (plants ou carrés de 50 cm), unites?: [[w, h]…], serre? }. Règles de rotation : docs/SOURCES.md. */
const GOURMANDS = new Set(["aubergine", "celeri", "chou", "brocoli", "chou-fleur", "concombre", "courgette", "courge", "mais", "melon", "poireau", "poivron", "pdt", "tomate"]);
// Ce qui ne doit pas revenir au même endroit : la famille ; à défaut, le légume lui-même. Basilic et capucine ne comptent pas.
const SERRE_DABORD = new Set(["tomate", "poivron", "aubergine", "melon", "concombre", "basilic"]); // ceux qui y gagnent le plus
const groupeRot = (id) => { const c = CULTURE[id]; return !c || ["basilic", "capucine"].includes(c.idb) ? "" : c.fam === "aut" ? c.idb : c.fam; };
const AGE_ROT = [9, 5, 3, 1.5]; // gêne si la famille était là il y a 1, 2, 3 ou 4 ans
function creerRangeur({ hors, forme, plants, ennemis, amis, ETE }) {
  const alea = (g) => () => { g |= 0; g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Les lots d'une planche, regroupés par culture.
  function lotsDe(p) {
    const l = {};
    for (const t of plants(p)) { const x = (l[t.id] ||= { id: t.id, n: 0, unites: [], serre: !!p.serre }); x.n++; x.unites.push([t.w, t.h]); }
    for (const x of Object.values(l)) x.unites.sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    return Object.values(l);
  }
  // Pose les lots l'un après l'autre, colonne par colonne, depuis un bout de la planche.
  function remplir(p, lots, sens, fixes) {
    const cases = { ...(fixes || {}) }, C = p.cols, R = p.rows, pris = new Uint8Array(C * R); let reste = 0; const manque = [];
    for (const k in cases) { const [r, c] = k.split(",").map(Number); if (r < R && c < C) pris[r * C + c] = 1; }
    if (p.rond) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (hors(p, r, c)) pris[r * C + c] = 1;
    for (const L of lots) {
      const cu = CULTURE[L.id], F = forme(cu, p); let depuis = 0;
      for (let u = 0; u < L.n; u++) {
        const [w, h] = L.unites && !cu.place && L.unites[u] && L.unites[u][0] * L.unites[u][1] < F[0] * F[1] ? L.unites[u] : F; let mis = false;
        for (let x = depuis; x + w <= C && !mis; x++) for (let r = 0; r + h <= R && !mis; r++) {
          const c = sens ? C - w - x : x; let ok = true;
          for (let i = r; i < r + h && ok; i++) for (let j = c; j < c + w; j++) if (pris[i * C + j]) { ok = false; break; }
          if (!ok) continue;
          for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) { pris[i * C + j] = 1; cases[i + "," + j] = L.id; }
          mis = true; if (w === F[0]) depuis = x;
        }
        if (!mis) { reste += w * h; const m = manque.find((q) => q.id === L.id); if (m) m.n++; else manque.push({ id: L.id, n: 1 }); }
      }
    }
    return { cases, reste, manque };
  }
  // Ce qui gêne dans une planche remplie : retour de la famille, mauvais voisins, manque de soleil, serre mal employée.
  function gene(P, cases, nLots) {
    const { p, passe } = P; let s = 0; const vus = P.familles;
    for (const k in cases) {
      const id = cases[k], g = groupeRot(id), [r, c] = k.split(",").map(Number), idb = CULTURE[id].idb;
      if (g && idb !== "fraisier") passe.forEach((an, i) => { if (an && groupeRot(an[k]) === g) s += AGE_ROT[i] || 0; else if (an && i === 0 && vus.has(g)) s += 0.6; });
      if (passe[0] && GOURMANDS.has(idb) && CULTURE[passe[0][k]]?.fam === "fab") s -= 0.3; // les gourmands après les haricots, pois et fèves
      for (const v of [r + "," + (c + 1), r + 1 + "," + c]) if (cases[v] && cases[v] !== id) s += ennemis(id, cases[v]) ? 1.5 : amis(id, cases[v]) ? -0.15 : 0;
      if (manqueSoleil(p.expo, id)) s += 5;
      if (p.serre) s += SERRE_DABORD.has(idb) ? -1 : ETE.has(idb) ? 0.3 : 0.8;
    }
    return s + nLots * 0.2;
  }
  /* planches : [{ p, passe: [cases de l'an dernier, d'il y a deux ans…], fixes }] ; lots : [{ …, de: numéro de planche }]. Cherche ~0,4 s. */
  // Un potager bien plein est un casse-tête : jusqu'à trois essais, on garde le meilleur.
  function chercher(planches, lots, graine) {
    let m = null; for (let i = 0; i < 3 && (!m || m.manque.length); i++) { const r = unEssai(planches, lots, graine + i * 7919); if (!m || r.score < m.score) m = r; } return m;
  }
  function unEssai(planches, lots, graine, ms = 400) {
    const al = alea(graine), N = planches.length;
    for (const P of planches) P.familles = new Set(Object.values(P.passe[0] || {}).map(groupeRot).filter(Boolean));
    const juger = (b, l, sens) => { const r = remplir(planches[b].p, l.map((i) => lots[i]), sens, planches[b].fixes); let s = gene(planches[b], r.cases, l.length) + 40 * r.reste; for (const i of l) if (lots[i].serre && !planches[b].p.serre && ETE.has(CULTURE[lots[i].id].idb)) s += 2 * lots[i].n * (CULTURE[lots[i].id].place ? 6 : 4); return { ...r, s }; };
    let E = planches.map(() => ({ l: [], sens: 0 }));
    lots.forEach((L, i) => { let b = L.de; if (b === undefined) { b = 0; let m = -Infinity; planches.forEach((P, j) => { const lib = P.p.cols * P.p.rows - E[j].l.reduce((a, k) => a + lots[k].aire, 0) + (P.p.serre && ETE.has(CULTURE[L.id].idb) ? 40 : 0) + al() * 8; if (lib > m) { m = lib; b = j; } }); } E[b].l.push(i); });
    E = E.map((e, b) => ({ ...e, ...juger(b, e.l, e.sens) }));
    const total = (X) => X.reduce((a, e) => a + e.s, 0);
    let S = total(E), M = E.map((e) => ({ ...e })), mS = S; const t0 = performance.now(); let k = 0;
    for (; k < 60000 && (k & 15 || performance.now() - t0 < ms); k++) {
      const T = 14 * (1 - Math.min(1, (performance.now() - t0) / ms)) + 0.05, a = Math.floor(al() * N), z = Math.floor(al() * N), X = new Map(), d = (b) => { if (!X.has(b)) X.set(b, { l: [...E[b].l], sens: E[b].sens }); return X.get(b); }, q = al();
      if (q < 0.3 && a !== z && E[a].l.length) { const x = d(a), [i] = x.l.splice(Math.floor(al() * x.l.length), 1); d(z).l.splice(Math.floor(al() * (E[z].l.length + 1)), 0, i); }
      else if (q < 0.6 && a !== z && E[a].l.length && E[z].l.length) { const x = d(a), y = d(z), i = Math.floor(al() * x.l.length), j = Math.floor(al() * y.l.length); [x.l[i], y.l[j]] = [y.l[j], x.l[i]]; }
      else if (q < 0.68 && a !== z) { const x = d(a), y = d(z); [x.l, y.l] = [y.l, x.l]; }
      else if (q < 0.78) d(a).sens ^= 1;
      else if (q < 0.84) d(a).l.sort((i, j) => lots[j].aire / lots[j].n - lots[i].aire / lots[i].n);
      else if (E[a].l.length > 1) { const x = d(a), i = Math.floor(al() * x.l.length), [v] = x.l.splice(i, 1); x.l.splice(Math.floor(al() * (x.l.length + 1)), 0, v); }
      else continue;
      let dS = 0; for (const [b, x] of X) { Object.assign(x, juger(b, x.l, x.sens)); dS += x.s - E[b].s; }
      if (dS <= 0 || al() < Math.exp(-dS / T)) { for (const [b, x] of X) E[b] = x; S += dS; if (S < mS - 1e-9) { mS = S; M = E.map((e) => ({ ...e })); } }
    }
    return { planches: M.map((e) => e.cases), manque: M.flatMap((e) => e.manque), score: mS };
  }
  const aire = (L, p) => { const f = forme(CULTURE[L.id], p); return CULTURE[L.id].place || !L.unites ? L.n * f[0] * f[1] : L.unites.reduce((a, u) => a + u[0] * u[1], 0); };
  return {
    lotsDe, remplir, forme,
    // Plan de l'année suivante : les mêmes légumes, ailleurs. Le fraisier ne bouge pas.
    rotation(liste, graine) {
      const planches = liste.map(({ p, passe }) => ({ p, passe: [p.cases, ...passe], fixes: Object.fromEntries(Object.entries(p.cases).filter(([, id]) => CULTURE[id]?.idb === "fraisier")) }));
      const lots = liste.flatMap(({ p }, i) => lotsDe(p).filter((L) => CULTURE[L.id].idb !== "fraisier").map((L) => ({ ...L, de: i, aire: aire(L, p) })));
      return chercher(planches, lots, graine);
    },
    composer: (liste, lots, graine) => chercher(liste, lots.map((L) => ({ ...L, aire: aire(L, liste[0].p) })), graine),
  };
}
