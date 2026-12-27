"use strict";
/* Les sons du film (page de simulation) : un vrai jardin qu'on entend, rien d'autre. De vrais enregistrements libres de droits (simulation/sons/, docs/SOURCES.md, recette docs/film-sons.py).
   Demande de l'utilisateur (2026-12-27) : du réalisme, pas de guirlande de petits bruits. Donc ni clic, ni note, ni caisse : une ambiance continue qui suit la saison et la météo,
   et peu de gestes, longs et à leur vraie vitesse (bêcher, arroser, cueillir, marcher dans les feuilles).
   partition(j) dit quoi jouer et quand, en secondes du film ; poser(...) le programme dans un AudioContext (écoute, vidéo gardée) ou un OfflineAudioContext (essais). */
const SONS = (() => {
  const GESTES = ["merle1", "merle2", "merle3", "beche1", "beche2", "creuse", "arrose", "feuillage", "cueille", "panier1", "panier2", "abeille", "neige", "feuilles", "rateau", "crayon", "poule"], FONDS = ["jardin", "ete", "rafale", "pluie"], B = {}; let charge = null;
  const base = (document.currentScript?.src || "simulation/son.js").replace(/son\.js.*/, "sons/"), borne = (x) => Math.max(0, Math.min(1, x)), cloche = (t, m, l) => Math.exp(-Math.pow((t - m) / l, 2));
  const charger = (ctx) => (charge ||= Promise.all([...GESTES, ...FONDS].map(async (n) => { try { const r = await fetch(`${base}${n}.mp3`); if (r.ok) { const o = await r.arrayBuffer(); B[n] = await new Promise((f, g) => ctx.decodeAudioData(o, f, g)); } } catch { /* un son manque : le film continue */ } })).then(() => { if (!Object.keys(B).length) charge = null; }));
  function partition(j) {
    const S = j.plan, L = [], D = {}, a = (k, u) => S[k][0] + (S[k][1] - S[k][0]) * u, s = (t) => a("saisons", t / 12), fond = (n, t, v) => (D[n] ||= []).push([t, v]);
    const geste = (t, n, v, { p = 0, vers = p, d = 0 } = {}) => L.push({ t, n, v, p, vers, d }); // p : à gauche ou à droite ; vers : où il finit ; d : coupé en fondu après d secondes
    // l'ouverture : un merle, un coup de vent quand la photo se soulève, la bêche quand la terre sort, le feuillage qui s'étire
    fond("jardin", 0, 0.2); fond("jardin", 0.2, 0.75); fond("rafale", 0, 0.1); fond("rafale", 0.45, 0.5); fond("rafale", 1.3, 0.08); geste(0.05, "merle1", 0.3, { p: -0.35 }); geste(0.85, "beche2", 1.2); geste(1.35, "feuillage", 0.75, { p: -0.25, vers: 0.25, d: a("accroche", 1) - 1.3 });
    // l'adresse : on entend le jardin de l'intérieur, comme derrière une vitre ; puis le vent d'altitude, et on redescend dans le village
    fond("jardin", a("accroche", 0.97), 0.75); fond("jardin", a("adresse", 0.15), 1.5); fond("rafale", a("adresse", 0.7), 0.05); fond("rafale", a("zoom", 0.3), 0.75); fond("rafale", a("zoom", 1), 0.06); fond("jardin", a("adresse", 0.95), 1.4); fond("jardin", a("zoom", 0.2), 0); fond("jardin", a("zoom", 0.55), 0.1); fond("jardin", a("vois", 0), 1.5); fond("jardin", a("vois", 0.4), 0.9);
    const filtre = [[0, 18000], [a("accroche", 0.99), 18000], [a("adresse", 0.12), 1300], [a("adresse", 0.92), 1300], [a("zoom", 0.15), 18000]];
    // ce que l'appli reconnaît : le crayon suit le contour ; la création : on retourne la terre
    geste(a("vois", 0.05), "crayon", 0.4, { p: -0.2, vers: 0.2 }); geste(a("vois", 0.5), "merle2", 0.26, { p: 0.4 }); geste(a("creation", 0.02), "beche1", 1, { p: -0.15 }); geste(a("creation", 0.36), "creuse", 0.7, { p: 0.1, d: a("bascule", 0.35) - a("creation", 0.36) }); if (j.poules) geste(a("creation", 0.7), "poule", 0.25, { p: 0.4 });
    // l'année : le fond suit le mois et le temps qu'il fait, moyenné sur deux mois pour que rien ne saute
    const ciel = (x, t) => { let v = 0; for (let q = -4; q <= 4; q++) { const [A, C, k] = j.tempsA(Math.max(0, Math.min(12, t + q * 0.25))); v += ((A.signe === x ? 1 - k : 0) + (C.signe === x ? k : 0)) / 9; } return v; };
    fond("jardin", a("bascule", 0), 0.7); fond("rafale", a("bascule", 0.05), 0.06); fond("ete", a("bascule", 0.9), 0); fond("pluie", a("bascule", 0.9), 0);
    for (let t = 0; t <= 12.001; t += 0.25) { const T = s(t) + (t ? 0 : 0.01), froid = borne(1 - t / 2.4) + borne((t - 10.2) / 1.6), eau = ciel("rain", t); fond("jardin", T, 0.06 + 0.72 * cloche(t, 4.2, 2.1) + 0.2 * cloche(t, 8.6, 1.4)); fond("ete", T, 1.15 * cloche(t, 7, 1.7)); fond("rafale", T, 0.07 + 0.5 * froid); fond("pluie", T, 0.42 * eau * (1 - 0.6 * cloche(t, 6.8, 1.8))); }
    if (ciel("snow", 0.5) > 0.2) geste(s(0.1), "neige", 0.34, { p: -0.2, vers: 0.2, d: 1.5 }); geste(s(2), "beche1", 0.8, { p: 0.2 }); geste(s(3.3), "merle3", 0.24, { p: -0.4 }); geste(s(4.1), "arrose", 0.75, { p: 0.2, vers: -0.1, d: 1.9 }); geste(s(6), "abeille", 0.2, { p: -0.8, vers: 0.8, d: 1.7 }); if (j.poules) geste(s(7.6), "poule", 0.2, { p: 0.5 });
    const pris = []; [...j.film.cueilles].filter((e) => e.t > 6.9 && e.t < 9.3).sort((x, y) => y.kg - x.kg).forEach((e) => { if (pris.length < 3 && pris.every((x) => Math.abs(x - e.t) > 0.75)) pris.push(e.t); }); // les plus grosses récoltes : on coupe, on pose dans le panier
    pris.sort((x, y) => x - y).forEach((t, k) => { geste(s(t) - 0.12, "cueille", 1.1, { p: k % 2 ? 0.25 : -0.25 }); geste(s(t) + 0.3, k % 2 ? "panier2" : "panier1", 0.42, { p: k % 2 ? 0.1 : -0.1 }); });
    geste(s(9.55), "feuilles", 0.4, { p: -0.3, vers: 0.1, d: 1.5 }); geste(s(10.9), "rateau", 0.45, { p: 0.25, d: 1.3 });
    // la fin : le panier se remplit pendant que le compte monte, puis le jardin, et le merle
    [0.03, 0.14, 0.27].forEach((u, k) => geste(a("fin", u), k % 2 ? "panier2" : "panier1", 0.5 - k * 0.06, { p: 0.15 - k * 0.15 })); geste(a("fin", 0.42), "merle3", 0.32, { p: -0.3 }); fond("rafale", a("fin", 0.22), 0.05); fond("pluie", a("fin", 0.15), 0); fond("ete", a("fin", 0.2), 0); fond("jardin", a("fin", 0.25), 0.8); fond("jardin", a("fin", 0.86), 0.7);
    for (const n of FONDS) fond(n, S.total, 0); for (const n in D) D[n].sort((x, y) => x[0] - y[0]); return { L: L.sort((x, y) => x.t - y.t), D, filtre };
  }
  // Programme tout à partir de l'heure t0 du contexte. Rend de quoi couper.
  function poser(ctx, sortie, j, t0) {
    const { L, D, filtre } = partition(j), g = ctx.createGain(), c = ctx.createDynamicsCompressor(), vitre = ctx.createBiquadFilter(), N = []; c.threshold.value = -15; c.ratio.value = 3; c.attack.value = 0.008; c.release.value = 0.25; g.gain.value = 2; vitre.type = "lowpass"; vitre.Q.value = 0.4; vitre.connect(g); g.connect(c); c.connect(sortie);
    filtre.forEach(([t, f], i) => (i ? vitre.frequency.exponentialRampToValueAtTime(f, t0 + t) : vitre.frequency.setValueAtTime(f, t0)));
    for (const e of L) { if (!B[e.n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(), t = t0 + Math.max(0, e.t), l = e.d || B[e.n].duration; let x = v; s.buffer = B[e.n]; v.gain.setValueAtTime(e.v, t); if (e.d && e.d < B[e.n].duration) { v.gain.setValueAtTime(e.v, t + e.d - Math.min(0.5, e.d / 2)); v.gain.linearRampToValueAtTime(0, t + e.d); }
      if (ctx.createStereoPanner) { x = ctx.createStereoPanner(); x.pan.setValueAtTime(e.p, t); if (e.vers !== e.p) x.pan.linearRampToValueAtTime(e.vers, t + l); v.connect(x); } s.connect(v); x.connect(g); s.start(t); if (e.d) s.stop(t + e.d + 0.02); N.push(s); }
    for (const n in D) { if (!B[n]) continue; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = 0.03; s.loopEnd = Math.min(B[n].duration, 20.02); v.gain.setValueAtTime(0, t0); for (const [t, x] of D[n]) v.gain.linearRampToValueAtTime(x, t0 + Math.max(0.03, t)); s.connect(v); v.connect(vitre); s.start(t0, 0.03); s.stop(t0 + j.plan.total + 0.1); N.push(s); }
    return () => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => N.forEach((s) => { try { s.stop(); } catch { /* déjà fini */ } }), 300); };
  }
  async function rendre(j) { const C = window.OfflineAudioContext, f = 44100, x = new C(2, Math.ceil((j.plan.total + 0.2) * f), f); await charger(x); poser(x, x.destination, j, 0); return x.startRendering(); }
  return { charger, partition, poser, rendre, prets: () => Object.keys(B).length };
})();
